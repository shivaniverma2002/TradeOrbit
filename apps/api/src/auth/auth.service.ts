import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuditOutcome, LoginOutcome, Prisma, UserStatus } from '@prisma/client';
import type { Response } from 'express';
import { AppConfiguration } from '../config/configuration';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';
import { CryptoService } from '../common/services/crypto.service';
import { NotificationService } from '../common/services/notification.service';
import { RateLimitService } from '../common/services/rate-limit.service';
import { RequestContextService } from '../common/services/request-context.service';
import { TokenHashService } from '../common/services/token-hash.service';
import { AppException } from '../common/errors/app.exception';
import { ErrorCode } from '../common/errors/error-codes';
import { IdentityService } from '../identity/identity.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { VendorApplicationDto } from './dto/vendor-application.dto';
import { MfaService } from './mfa.service';
import { SessionService } from './session.service';
import { VerificationService } from './verification.service';

export type LoginStatus = 'AUTHENTICATED' | 'VERIFICATION_REQUIRED' | 'MFA_REQUIRED' | 'MFA_ENROLLMENT_REQUIRED';

export interface RegisterResult {
  userId: string;
  email: string;
  status: 'PENDING_VERIFICATION';
}

export interface VendorApplicationResult {
  applicationId: string;
  userId: string;
  status: 'SUBMITTED';
}

export interface LoginResult {
  status: LoginStatus;
  csrfToken: string;
  challengeToken?: string;
  user?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    status: UserStatus;
  };
  roleCodes?: string[];
  permissions?: string[];
}

const STEP_UP_DURATION_MS = 10 * 60 * 1000;

@Injectable()
export class AuthService implements OnModuleInit {
  private dummyPasswordHash = '';
  private readonly verificationTokenTtlMs: number;
  private readonly maxFailedLogins: number;
  private readonly loginLockoutMs: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService<AppConfiguration, true>,
    private readonly crypto: CryptoService,
    private readonly tokenHash: TokenHashService,
    private readonly audit: AuditService,
    private readonly notification: NotificationService,
    private readonly rateLimit: RateLimitService,
    private readonly requestContext: RequestContextService,
    private readonly identities: IdentityService,
    private readonly sessions: SessionService,
    private readonly verification: VerificationService,
    private readonly mfa: MfaService
  ) {
    const auth = config.get('auth', { infer: true });
    this.verificationTokenTtlMs = auth.verificationTokenTtlMs;
    this.maxFailedLogins = auth.maxFailedLogins;
    this.loginLockoutMs = auth.loginLockoutMs;
  }

  async onModuleInit(): Promise<void> {
    this.dummyPasswordHash = await this.crypto.hashPassword(this.crypto.randomToken(32));
  }

  async register(dto: RegisterDto): Promise<RegisterResult> {
    if (dto.consentAccepted !== true) {
      throw new AppException(400, ErrorCode.VALIDATION_FAILED, 'Consent must be accepted.');
    }
    const customerRole = await this.prisma.role.findUnique({ where: { code: 'CUSTOMER' } });
    if (!customerRole) throw new Error('CUSTOMER role is missing');

    const rawToken = this.crypto.randomToken(32);
    const tokenHash = this.tokenHash.hash(rawToken, 'EMAIL_VERIFICATION');
    let userId = '';

    try {
      const user = await this.prisma.user.create({
        data: {
          email: dto.email,
          emailNormalized: dto.email.trim().toLowerCase(),
          phone: dto.phone,
          firstName: dto.firstName,
          lastName: dto.lastName,
          passwordHash: await this.crypto.hashPassword(dto.password),
          status: UserStatus.PENDING_VERIFICATION,
          userRoles: { create: { roleId: customerRole.id, status: 'ACTIVE' } },
          consentRecords: {
            create: {
              purpose: 'MARKETPLACE_ACCOUNT',
              channel: 'EMAIL',
              status: 'GRANTED',
              source: 'REGISTRATION_FORM'
            }
          },
          verificationTokens: {
            create: {
              purpose: 'EMAIL_VERIFICATION',
              tokenHash,
              expiresAt: new Date(Date.now() + this.verificationTokenTtlMs)
            }
          }
        }
      });
      userId = user.id;
    } catch (error) {
      this.throwRegistrationConflict(error);
    }

    const emailResult = await this.notification.sendVerificationEmail(userId, dto.email, rawToken);
    await this.audit.record({
      actorUserId: userId,
      action: 'AUTH_REGISTRATION_COMPLETED',
      targetType: 'USER',
      targetId: userId,
      outcome: 'SUCCESS',
      metadata: { delivered: emailResult.delivered, providerConfigured: emailResult.providerConfigured }
    });
    return { userId, email: dto.email, status: 'PENDING_VERIFICATION' };
  }

  async registerVendorApplication(dto: VendorApplicationDto): Promise<VendorApplicationResult> {
    if (dto.consentAccepted !== true) {
      throw new AppException(400, ErrorCode.VALIDATION_FAILED, 'Consent must be accepted.');
    }
    const customerRole = await this.prisma.role.findUnique({ where: { code: 'CUSTOMER' } });
    const ownerRole = await this.prisma.role.findUnique({ where: { code: 'VENDOR_OWNER' } });
    if (!customerRole || !ownerRole) throw new Error('Vendor roles are missing');

    const rawToken = this.crypto.randomToken(32);
    const tokenHash = this.tokenHash.hash(rawToken, 'EMAIL_VERIFICATION');
    let userId = '';
    let applicationId = '';

    try {
      await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            email: dto.email,
            emailNormalized: dto.email.trim().toLowerCase(),
            phone: dto.phone,
            firstName: dto.firstName,
            lastName: dto.lastName,
            passwordHash: await this.crypto.hashPassword(dto.password),
            status: UserStatus.PENDING_VERIFICATION,
            userRoles: {
              create: [
                { roleId: customerRole.id, status: 'ACTIVE' },
                { roleId: ownerRole.id, status: 'PENDING', scopeKey: 'PENDING_VENDOR_OWNER' }
              ]
            },
            consentRecords: {
              create: {
                purpose: 'MARKETPLACE_ACCOUNT',
                channel: 'EMAIL',
                status: 'GRANTED',
                source: 'VENDOR_APPLICATION_FORM'
              }
            },
            verificationTokens: {
              create: {
                purpose: 'EMAIL_VERIFICATION',
                tokenHash,
                expiresAt: new Date(Date.now() + this.verificationTokenTtlMs)
              }
            }
          }
        });
        userId = user.id;

        const vendor = await tx.vendor.create({
          data: {
            ownerUserId: user.id,
            businessName: dto.businessName,
            status: 'DRAFT'
          }
        });
        const application = await tx.vendorApplication.create({
          data: {
            applicantUserId: user.id,
            businessName: dto.businessName,
            status: 'SUBMITTED'
          }
        });
        applicationId = application.id;
        await tx.userRole.updateMany({
          where: { userId: user.id, roleId: ownerRole.id },
          data: { vendorId: vendor.id, scopeKey: `VENDOR:${vendor.id}` }
        });
      });
    } catch (error) {
      this.throwRegistrationConflict(error);
    }

    const emailResult = await this.notification.sendVerificationEmail(userId, dto.email, rawToken);
    await this.audit.record({
      actorUserId: userId,
      action: 'VENDOR_APPLICATION_SUBMITTED',
      targetType: 'VENDOR_APPLICATION',
      targetId: applicationId,
      outcome: 'SUCCESS',
      metadata: { delivered: emailResult.delivered, providerConfigured: emailResult.providerConfigured }
    });
    return { applicationId, userId, status: 'SUBMITTED' };
  }

  async login(dto: LoginDto, response: Response): Promise<LoginResult> {
    const context = this.requestContext.get();
    const identifierHash = this.tokenHash.hash(dto.identifier, 'login-identifier');
    await this.rateLimit.assertAllowed(
      `login:${identifierHash}:${context?.ipHash?.slice(0, 24) ?? 'unknown'}`,
      this.maxFailedLogins * 3,
      this.loginLockoutMs
    );

    const user = await this.identities.findByEmailOrPhone(dto.identifier);
    const passwordHash = user?.passwordHash ?? this.dummyPasswordHash;
    const passwordValid = await this.crypto.verifyPassword(passwordHash, dto.password);

    if (!user || !passwordValid) {
      if (user) await this.registerFailedLogin(user.id);
      await this.recordLoginHistory(user?.id, identifierHash, LoginOutcome.FAILURE, ErrorCode.AUTH_INVALID_CREDENTIALS, response);
      await this.audit.record({
        actorUserId: user?.id,
        action: 'AUTH_LOGIN_FAILED',
        targetType: 'USER',
        targetId: user?.id,
        outcome: 'FAILURE',
        reasonCode: ErrorCode.AUTH_INVALID_CREDENTIALS
      });
      throw new AppException(401, ErrorCode.AUTH_INVALID_CREDENTIALS, 'Identifier or password is incorrect.');
    }

    if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
      await this.recordLoginHistory(user.id, identifierHash, LoginOutcome.LOCKED, ErrorCode.AUTH_ACCOUNT_LOCKED, response);
      throw new AppException(423, ErrorCode.AUTH_ACCOUNT_LOCKED, 'Account is temporarily locked.');
    }
    if (user.status !== UserStatus.ACTIVE && user.status !== UserStatus.PENDING_VERIFICATION) {
      await this.recordLoginHistory(user.id, identifierHash, LoginOutcome.FAILURE, ErrorCode.AUTH_ACCOUNT_SUSPENDED, response);
      throw new AppException(403, ErrorCode.AUTH_ACCOUNT_SUSPENDED, 'Account is not active.');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginCount: 0,
        lockedUntil: null,
        lastLoginAt: new Date()
      }
    });

    const identity = await this.identities.getEffectiveIdentity(user.id);
    const deviceId = await this.ensureDevice(user.id);
    const privileged = identity.privileged && user.status === UserStatus.ACTIVE;

    if (!user.emailVerifiedAt || user.status === UserStatus.PENDING_VERIFICATION) {
      const session = await this.sessions.create({
        userId: user.id,
        roleVersion: user.roleVersion,
        restricted: true,
        mfaSatisfied: false,
        mfaRequired: false,
        privileged: false,
        deviceId,
        ipHash: context?.ipHash,
        userAgentHash: context?.userAgentHash
      });
      this.sessions.setCookie(response, session.token);
      await this.recordLoginHistory(user.id, identifierHash, LoginOutcome.SUCCESS, ErrorCode.AUTH_ACCOUNT_NOT_VERIFIED, response, session.payload.sessionId);
      await this.audit.record({
        actorUserId: user.id,
        action: 'AUTH_LOGIN_RESTRICTED',
        targetType: 'USER',
        targetId: user.id,
        outcome: 'SUCCESS',
        reasonCode: ErrorCode.AUTH_ACCOUNT_NOT_VERIFIED
      });
      return { status: 'VERIFICATION_REQUIRED', csrfToken: session.csrfToken };
    }

    const mfaActive = await this.mfa.hasActiveEnrollment(user.id);
    const session = await this.sessions.create({
      userId: user.id,
      roleVersion: user.roleVersion,
      restricted: false,
      mfaSatisfied: !identity.mfaRequired,
      mfaRequired: identity.mfaRequired,
      privileged,
      deviceId,
      ipHash: context?.ipHash,
      userAgentHash: context?.userAgentHash
    });
    this.sessions.setCookie(response, session.token);

    if (identity.mfaRequired && mfaActive) {
      const challengeToken = await this.sessions.createMfaChallenge(session.payload.tokenHash);
      await this.recordLoginHistory(user.id, identifierHash, LoginOutcome.MFA_CHALLENGE, undefined, response, session.payload.sessionId);
      await this.audit.record({
        actorUserId: user.id,
        action: 'AUTH_MFA_CHALLENGE_ISSUED',
        targetType: 'USER',
        targetId: user.id,
        outcome: 'SUCCESS'
      });
      return { status: 'MFA_REQUIRED', csrfToken: session.csrfToken, challengeToken };
    }

    if (identity.mfaRequired) {
      await this.recordLoginHistory(user.id, identifierHash, LoginOutcome.SUCCESS, undefined, response, session.payload.sessionId);
      await this.audit.record({
        actorUserId: user.id,
        action: 'AUTH_MFA_ENROLLMENT_REQUIRED',
        targetType: 'USER',
        targetId: user.id,
        outcome: 'SUCCESS'
      });
      return { status: 'MFA_ENROLLMENT_REQUIRED', csrfToken: session.csrfToken };
    }

    await this.recordLoginHistory(user.id, identifierHash, LoginOutcome.SUCCESS, undefined, response, session.payload.sessionId);
    await this.audit.record({
      actorUserId: user.id,
      action: 'AUTH_LOGIN_SUCCEEDED',
      targetType: 'USER',
      targetId: user.id,
      outcome: 'SUCCESS'
    });
    return {
      status: 'AUTHENTICATED',
      csrfToken: session.csrfToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        status: user.status
      },
      roleCodes: identity.roleCodes,
      permissions: identity.permissions
    };
  }

  async getMe(userId: string) {
    const identity = await this.identities.getEffectiveIdentity(userId);
    return {
      id: identity.user.id,
      email: identity.user.email,
      phone: identity.user.phone,
      firstName: identity.user.firstName,
      lastName: identity.user.lastName,
      status: identity.user.status,
      emailVerifiedAt: identity.user.emailVerifiedAt,
      phoneVerifiedAt: identity.user.phoneVerifiedAt,
      roleCodes: identity.roleCodes,
      permissions: identity.permissions,
      vendorIds: identity.vendorIds
    };
  }

  async getCsrfToken(sessionTokenHash: string): Promise<string> {
    const token = await this.sessions.getCsrfToken(sessionTokenHash);
    if (!token) throw new AppException(401, ErrorCode.AUTH_SESSION_INVALID, 'Session is invalid.');
    return token;
  }

  async logout(sessionTokenHash: string, response: Response): Promise<void> {
    await this.sessions.revokeHash(sessionTokenHash);
    this.sessions.clearCookie(response);
    await this.audit.record({
      actorUserId: this.requestContext.get()?.actorUserId,
      action: 'AUTH_LOGOUT',
      targetType: 'SESSION',
      targetId: sessionTokenHash,
      outcome: 'SUCCESS'
    });
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !(await this.crypto.verifyPassword(user.passwordHash, currentPassword))) {
      await this.audit.record({
        actorUserId: userId,
        action: 'AUTH_PASSWORD_CHANGE_FAILED',
        targetType: 'USER',
        targetId: userId,
        outcome: 'FAILURE',
        reasonCode: ErrorCode.AUTH_INVALID_CREDENTIALS
      });
      throw new AppException(400, ErrorCode.AUTH_INVALID_CREDENTIALS, 'Current password is incorrect.');
    }
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: await this.crypto.hashPassword(newPassword) }
    });
    await this.sessions.revokeAllForUser(userId);
    await this.audit.record({
      actorUserId: userId,
      action: 'AUTH_PASSWORD_CHANGED',
      targetType: 'USER',
      targetId: userId,
      outcome: 'SUCCESS'
    });
  }

  async stepUp(
    userId: string,
    sessionTokenHash: string,
    password: string,
    code: string | undefined
  ): Promise<{ stepUpUntil: Date }> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !(await this.crypto.verifyPassword(user.passwordHash, password))) {
      await this.audit.record({
        actorUserId: userId,
        action: 'AUTH_STEP_UP_FAILED',
        targetType: 'USER',
        targetId: userId,
        outcome: 'FAILURE',
        reasonCode: ErrorCode.AUTH_INVALID_CREDENTIALS
      });
      throw new AppException(400, ErrorCode.AUTH_INVALID_CREDENTIALS, 'Password is incorrect.');
    }

    const identity = await this.identities.getEffectiveIdentity(userId);
    if (identity.mfaRequired) {
      if (!(await this.mfa.hasActiveEnrollment(userId))) {
        throw new AppException(400, ErrorCode.AUTH_MFA_ENROLLMENT_REQUIRED, 'MFA enrollment is required.');
      }
      if (!code) throw new AppException(400, ErrorCode.AUTH_MFA_REQUIRED, 'MFA code is required.');
      await this.mfa.verifyCodeForUser(userId, code);
    }

    const stepUpUntil = new Date(Date.now() + STEP_UP_DURATION_MS);
    await this.sessions.markStepUp(sessionTokenHash, STEP_UP_DURATION_MS);
    await this.audit.record({
      actorUserId: userId,
      action: 'AUTH_STEP_UP_COMPLETED',
      targetType: 'SESSION',
      targetId: sessionTokenHash,
      outcome: 'SUCCESS'
    });
    return { stepUpUntil };
  }

  listSessions(userId: string) {
    return this.sessions.listForUser(userId);
  }

  async revokeSession(userId: string, sessionId: string): Promise<void> {
    const session = await this.prisma.session.findFirst({ where: { id: sessionId, userId, status: 'ACTIVE' } });
    if (!session) throw new AppException(404, ErrorCode.NOT_FOUND, 'Session not found.');
    await this.sessions.revokeHash(session.sessionTokenHash);
    await this.audit.record({
      actorUserId: userId,
      action: 'AUTH_SESSION_REVOKED',
      targetType: 'SESSION',
      targetId: sessionId,
      outcome: 'SUCCESS'
    });
  }

  async revokeAllSessions(userId: string): Promise<void> {
    await this.sessions.revokeAllForUser(userId);
    await this.audit.record({
      actorUserId: userId,
      action: 'AUTH_ALL_SESSIONS_REVOKED',
      targetType: 'USER',
      targetId: userId,
      outcome: 'SUCCESS'
    });
  }

  private async registerFailedLogin(userId: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) return;
    const nextCount = user.failedLoginCount + 1;
    const shouldLock = nextCount >= this.maxFailedLogins;
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        failedLoginCount: nextCount,
        lockedUntil: shouldLock ? new Date(Date.now() + this.loginLockoutMs) : user.lockedUntil
      }
    });
  }

  private async ensureDevice(userId: string): Promise<string | undefined> {
    const context = this.requestContext.get();
    const fingerprint = context?.userAgentHash ?? context?.ipHash;
    if (!fingerprint) return undefined;
    const label = `device-${fingerprint.slice(0, 16)}`;
    const device = await this.prisma.device.upsert({
      where: { userId_label: { userId, label } },
      create: {
        userId,
        label,
        userAgentHash: context?.userAgentHash,
        ipHash: context?.ipHash
      },
      update: { lastSeenAt: new Date() }
    });
    return device.id;
  }

  private async recordLoginHistory(
    userId: string | undefined,
    identifierHash: string,
    outcome: LoginOutcome,
    reasonCode?: string,
    response?: Response,
    sessionId?: string
  ): Promise<void> {
    const context = this.requestContext.get();
    await this.prisma.loginHistory.create({
      data: {
        userId,
        emailHash: identifierHash,
        outcome,
        reasonCode,
        sessionId,
        ipHash: context?.ipHash,
        userAgentHash: context?.userAgentHash
      }
    });
    void response;
  }

  private throwRegistrationConflict(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const target = Array.isArray(error.meta?.target) ? (error.meta?.target as string[]) : [];
      if (target.some((field) => field.includes('phone'))) {
        throw new AppException(409, ErrorCode.AUTH_DUPLICATE_PHONE, 'Phone number is already registered.');
      }
      throw new AppException(409, ErrorCode.AUTH_DUPLICATE_EMAIL, 'Email address is already registered.');
    }
    throw error;
  }
}
