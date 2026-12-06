import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TokenPurpose, UserStatus } from '@prisma/client';
import { AppConfiguration } from '../config/configuration';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';
import { CryptoService } from '../common/services/crypto.service';
import { NotificationService, type NotificationResult } from '../common/services/notification.service';
import { RateLimitService } from '../common/services/rate-limit.service';
import { TokenHashService } from '../common/services/token-hash.service';
import { SessionService } from '../auth/session.service';
import { AppException } from '../common/errors/app.exception';
import { ErrorCode } from '../common/errors/error-codes';
import { normalizeEmail } from '../common/utils/normalization';
import { RequestContextService } from '../common/services/request-context.service';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

@Injectable()
export class VerificationService {
  private readonly verificationTokenTtlMs: number;
  private readonly passwordResetTokenTtlMs: number;
  private readonly phoneOtpTtlMs: number;
  private readonly phoneOtpMaxAttempts: number;
  private readonly resendPerHour: number;
  private readonly resendPerDay: number;
  private readonly verificationEmailSend: { cooldownMs: number; perAccountPerHour: number; perAccountPerDay: number; perIpPerHour: number; perIpPerDay: number };

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService<AppConfiguration, true>,
    private readonly crypto: CryptoService,
    private readonly tokenHash: TokenHashService,
    private readonly notification: NotificationService,
    private readonly audit: AuditService,
    private readonly rateLimit: RateLimitService,
    private readonly sessions: SessionService,
    private readonly requestContext: RequestContextService
  ) {
    const auth = config.get('auth', { infer: true });
    this.verificationTokenTtlMs = auth.verificationTokenTtlMs;
    this.passwordResetTokenTtlMs = auth.passwordResetTokenTtlMs;
    this.phoneOtpTtlMs = auth.phoneOtpTtlMs;
    this.phoneOtpMaxAttempts = auth.phoneOtpMaxAttempts;
    this.resendPerHour = auth.verificationResendPerHour;
    this.resendPerDay = auth.verificationResendPerDay;
    this.verificationEmailSend = auth.verificationEmailSend;
  }

  async issueEmailVerification(userId: string, email: string): Promise<string> {
    return this.issueToken(userId, TokenPurpose.EMAIL_VERIFICATION, email, this.verificationTokenTtlMs);
  }

  async issuePasswordReset(userId: string, email: string): Promise<string> {
    return this.issueToken(userId, TokenPurpose.PASSWORD_RESET, email, this.passwordResetTokenTtlMs);
  }

  async resendEmailVerification(email: string): Promise<void> {
    const normalized = normalizeEmail(email);
    const user = await this.prisma.user.findFirst({ where: { emailNormalized: normalized, deletedAt: null } });
    // Anti-enumeration: return silently when account is missing/verified/not pending.
    if (!user || user.emailVerifiedAt || user.status !== UserStatus.PENDING_VERIFICATION) return;
    await this.sendVerificationEmailWithLimits(user.id, user.email, 'resend');
  }

  /**
   * Sends initial verification email for a newly created account.
   * Token is passed in (already created with account) so duplicate-email safe-resend can issue a new token.
   */
  async sendInitialVerification(userId: string, email: string, rawToken: string): Promise<NotificationResult> {
    await this.assertVerificationEmailSendAllowed(userId);
    return this.notification.sendVerificationEmail(userId, email, rawToken);
  }

  /**
   * Resends verification for a known pending account (used by registration duplicate-email flow).
   * Issues a fresh token and applies cooldown/per-account/per-IP limits.
   */
  async resendVerificationForKnownUser(userId: string, email: string): Promise<NotificationResult> {
    return this.sendVerificationEmailWithLimits(userId, email, 'registration-resend');
  }

  private async sendVerificationEmailWithLimits(userId: string, email: string, source: 'resend' | 'registration-resend'): Promise<NotificationResult> {
    await this.assertVerificationEmailSendAllowed(userId);
    const token = await this.issueEmailVerification(userId, email);
    const result = await this.notification.sendVerificationEmail(userId, email, token);
    await this.audit.record({
      actorUserId: userId,
      action: 'AUTH_VERIFICATION_EMAIL_RESENT',
      targetType: 'USER',
      targetId: userId,
      outcome: 'SUCCESS',
      metadata: { delivered: result.delivered, providerConfigured: result.providerConfigured, source }
    });
    return result;
  }

  /**
   * Verification-email send limits (separate from account creation): cooldown + per-account + per-IP.
   * Keys use hashed IDs only; fail-closed via RateLimitService.
   */
  private async assertVerificationEmailSendAllowed(userId: string): Promise<void> {
    const accountHash = this.tokenHash.hash(userId, 'verify-email-account');
    await this.rateLimit.assertCooldown(`verify-email:cooldown:${accountHash}`, this.verificationEmailSend.cooldownMs);
    await this.rateLimit.assertAllowed(`verify-email:account:hour:${accountHash}`, this.verificationEmailSend.perAccountPerHour, HOUR);
    await this.rateLimit.assertAllowed(`verify-email:account:day:${accountHash}`, this.verificationEmailSend.perAccountPerDay, DAY);
    const ipHash = this.requestContext.get()?.ipHash;
    if (!ipHash) return; // no shared unknown bucket
    await this.rateLimit.assertAllowed(`verify-email:ip:hour:${ipHash}`, this.verificationEmailSend.perIpPerHour, HOUR);
    await this.rateLimit.assertAllowed(`verify-email:ip:day:${ipHash}`, this.verificationEmailSend.perIpPerDay, DAY);
  }

  async verifyEmail(token: string): Promise<void> {
    const record = await this.consumeToken(token, TokenPurpose.EMAIL_VERIFICATION);
    const user = await this.prisma.user.findUnique({ where: { id: record.userId } });
    if (!user) throw new AppException(400, ErrorCode.AUTH_TOKEN_INVALID, 'Verification link is invalid.');

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: user.id },
        data: {
          emailVerifiedAt: new Date(),
          status: user.status === UserStatus.PENDING_VERIFICATION ? UserStatus.ACTIVE : user.status
        }
      }),
      this.prisma.verificationToken.update({
        where: { id: record.id },
        data: { consumedAt: new Date() }
      })
    ]);

    await this.audit.record({
      actorUserId: user.id,
      action: 'AUTH_EMAIL_VERIFIED',
      targetType: 'USER',
      targetId: user.id,
      outcome: 'SUCCESS'
    });
  }

  async requestPhoneOtp(userId: string, phone: string): Promise<void> {
    const user = await this.prisma.user.findFirst({ where: { id: userId, deletedAt: null } });
    if (!user) throw new AppException(401, ErrorCode.AUTH_SESSION_INVALID, 'Session is invalid.');
    await this.assertResendAllowed(`phone-otp:${this.tokenHash.hash(userId, 'resend')}`);

    const code = this.crypto.randomNumericCode(6);
    const tokenHash = this.tokenHash.hash(code, TokenPurpose.PHONE_VERIFICATION);
    await this.prisma.$transaction([
      this.prisma.verificationToken.updateMany({
        where: { userId, purpose: TokenPurpose.PHONE_VERIFICATION, consumedAt: null, revokedAt: null },
        data: { revokedAt: new Date() }
      }),
      this.prisma.verificationToken.create({
        data: {
          userId,
          purpose: TokenPurpose.PHONE_VERIFICATION,
          tokenHash,
          expiresAt: new Date(Date.now() + this.phoneOtpTtlMs)
        }
      }),
      this.prisma.user.update({ where: { id: userId }, data: { phone } })
    ]);

    const result = await this.notification.sendPhoneOtp(userId, phone, code);
    await this.audit.record({
      actorUserId: userId,
      action: 'AUTH_PHONE_OTP_REQUESTED',
      targetType: 'USER',
      targetId: userId,
      outcome: 'SUCCESS',
      metadata: { delivered: result.delivered, providerConfigured: result.providerConfigured }
    });
  }

  async verifyPhoneOtp(userId: string, code: string): Promise<void> {
    const record = await this.prisma.verificationToken.findFirst({
      where: {
        userId,
        purpose: TokenPurpose.PHONE_VERIFICATION,
        consumedAt: null,
        revokedAt: null,
        expiresAt: { gt: new Date() }
      },
      orderBy: { createdAt: 'desc' }
    });
    if (!record) throw new AppException(400, ErrorCode.AUTH_CODE_INVALID, 'Verification code is invalid.');
    if (record.attempts >= this.phoneOtpMaxAttempts) {
      throw new AppException(429, ErrorCode.AUTH_CODE_MAX_ATTEMPTS, 'Too many attempts. Request a new code.');
    }
    if (!this.tokenHash.compare(code, record.tokenHash, TokenPurpose.PHONE_VERIFICATION)) {
      await this.prisma.verificationToken.update({ where: { id: record.id }, data: { attempts: { increment: 1 } } });
      await this.audit.record({
        actorUserId: userId,
        action: 'AUTH_PHONE_OTP_FAILED',
        targetType: 'USER',
        targetId: userId,
        outcome: 'FAILURE',
        reasonCode: ErrorCode.AUTH_CODE_INVALID
      });
      throw new AppException(400, ErrorCode.AUTH_CODE_INVALID, 'Verification code is invalid.');
    }

    await this.prisma.$transaction([
      this.prisma.verificationToken.update({ where: { id: record.id }, data: { consumedAt: new Date() } }),
      this.prisma.user.update({ where: { id: userId }, data: { phoneVerifiedAt: new Date() } })
    ]);
    await this.audit.record({
      actorUserId: userId,
      action: 'AUTH_PHONE_VERIFIED',
      targetType: 'USER',
      targetId: userId,
      outcome: 'SUCCESS'
    });
  }

  async requestPasswordReset(identifier: string): Promise<void> {
    // Password reset lookup by email only (phone is not a unique/verified auth identifier).
    const normalized = normalizeEmail(identifier);
    if (!normalized) return;
    const user = await this.prisma.user.findFirst({ where: { deletedAt: null, emailNormalized: normalized } });
    if (!user) return;

    await this.assertResendAllowed(`password-reset:${this.tokenHash.hash(user.id, 'resend')}`);
    const token = await this.issuePasswordReset(user.id, user.email);
    const result = await this.notification.sendPasswordResetEmail(user.id, user.email, token);
    await this.audit.record({
      actorUserId: user.id,
      action: 'AUTH_PASSWORD_RESET_REQUESTED',
      targetType: 'USER',
      targetId: user.id,
      outcome: 'SUCCESS',
      metadata: { delivered: result.delivered, providerConfigured: result.providerConfigured }
    });
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const record = await this.consumeToken(token, TokenPurpose.PASSWORD_RESET);
    const passwordHash = await this.crypto.hashPassword(newPassword);
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: record.userId },
        data: {
          passwordHash,
          failedLoginCount: 0,
          lockedUntil: null,
          mustChangePassword: false
        }
      }),
      this.prisma.verificationToken.update({
        where: { id: record.id },
        data: { consumedAt: new Date() }
      })
    ]);
    await this.sessions.revokeAllForUser(record.userId);
    await this.audit.record({
      actorUserId: record.userId,
      action: 'AUTH_PASSWORD_RESET_COMPLETED',
      targetType: 'USER',
      targetId: record.userId,
      outcome: 'SUCCESS'
    });
  }

  private async issueToken(
    userId: string,
    purpose: TokenPurpose,
    destination: string,
    ttlMs: number
  ): Promise<string> {
    const token = this.crypto.randomToken(32);
    const tokenHash = this.tokenHash.hash(token, purpose);
    await this.prisma.$transaction([
      this.prisma.verificationToken.updateMany({
        where: { userId, purpose, consumedAt: null, revokedAt: null },
        data: { revokedAt: new Date() }
      }),
      this.prisma.verificationToken.create({
        data: {
          userId,
          purpose,
          tokenHash,
          expiresAt: new Date(Date.now() + ttlMs),
          metadata: { destinationHash: this.tokenHash.hash(destination, `destination:${purpose}`) }
        }
      })
    ]);
    return token;
  }

  private async consumeToken(
    token: string,
    purpose: TokenPurpose
  ): Promise<{ id: string; userId: string }> {
    const tokenHash = this.tokenHash.hash(token, purpose);
    const record = await this.prisma.verificationToken.findUnique({ where: { tokenHash } });
    if (!record || record.consumedAt || record.revokedAt) {
      throw new AppException(400, ErrorCode.AUTH_TOKEN_INVALID, 'Token is invalid.');
    }
    if (record.expiresAt.getTime() <= Date.now()) {
      throw new AppException(400, ErrorCode.AUTH_TOKEN_EXPIRED, 'Token has expired.');
    }
    return { id: record.id, userId: record.userId };
  }

  private async assertResendAllowed(key: string): Promise<void> {
    await this.rateLimit.assertAllowed(`${key}:hour`, this.resendPerHour, HOUR);
    await this.rateLimit.assertAllowed(`${key}:day`, this.resendPerDay, DAY);
  }
}
