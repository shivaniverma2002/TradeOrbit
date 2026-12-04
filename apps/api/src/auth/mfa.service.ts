import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MfaStatus } from '@prisma/client';
import type { Response } from 'express';
import { generateSecret, generateURI, verifySync } from 'otplib';
import { AppConfiguration } from '../config/configuration';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';
import { CryptoService } from '../common/services/crypto.service';
import { SessionService } from './session.service';
import { IdentityService } from '../identity/identity.service';
import { AppException } from '../common/errors/app.exception';
import { ErrorCode } from '../common/errors/error-codes';
import { RateLimitService } from '../common/services/rate-limit.service';
import { RequestContextService } from '../common/services/request-context.service';
import { MFA_CHALLENGE_TTL_MS } from './interfaces/session-payload';

export interface MfaEnrollmentResponse {
  secret: string;
  otpauthUri: string;
}

export interface MfaConfirmResponse {
  recoveryCodes: string[];
}

export interface MfaChallengeResponse {
  requiresMfa: true;
}

@Injectable()
export class MfaService {
  private readonly digits: number;
  private readonly periodSeconds: number;
  private readonly driftSteps: number;
  private readonly maxFailedAttempts: number;
  private readonly recoveryCodeCount: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService<AppConfiguration, true>,
    private readonly crypto: CryptoService,
    private readonly sessions: SessionService,
    private readonly identities: IdentityService,
    private readonly audit: AuditService,
    private readonly rateLimit: RateLimitService,
    private readonly requestContext: RequestContextService
  ) {
    const auth = config.get('auth', { infer: true });
    this.digits = auth.totpDigits;
    this.periodSeconds = auth.totpPeriodSeconds;
    this.driftSteps = auth.totpDriftSteps;
    this.maxFailedAttempts = auth.maxFailedMfaAttempts;
    this.recoveryCodeCount = auth.recoveryCodeCount;
  }

  async hasActiveEnrollment(userId: string): Promise<boolean> {
    const enrollment = await this.prisma.mfaEnrollment.findUnique({ where: { userId } });
    return enrollment?.status === MfaStatus.ACTIVE;
  }

  private async assertChallengeAttemptsAvailable(
    hash: string,
    sessionTokenHash: string
  ): Promise<void> {
    const attempts = await this.sessions.getMfaChallengeAttempts(hash);
    if (attempts >= this.maxFailedAttempts) {
      await this.sessions.revokeHash(sessionTokenHash);
      throw new AppException(429, ErrorCode.AUTH_MFA_INVALID, 'Too many attempts. Sign in again.');
    }
  }

  private async assertChallengeRateLimit(action: 'mfa-otp' | 'mfa-recovery', enrollmentId: string): Promise<void> {
    const ipHash = this.requestContext.get()?.ipHash ?? 'unknown';
    await this.rateLimit.assertAllowed(
      `${action}:${enrollmentId}:${ipHash}`,
      this.maxFailedAttempts,
      MFA_CHALLENGE_TTL_MS
    );
  }

  private async claimTotpStep(
    enrollmentId: string,
    userId: string,
    expectedStep: number | null,
    nextStep: number
  ): Promise<boolean> {
    const claimed = await this.prisma.mfaEnrollment.updateMany({
      where: {
        id: enrollmentId,
        userId,
        status: MfaStatus.ACTIVE,
        lastUsedTotpStep: { equals: expectedStep }
      },
      data: { lastUsedTotpStep: nextStep }
    });
    return claimed.count === 1;
  }

  async startEnrollment(userId: string): Promise<MfaEnrollmentResponse> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new AppException(401, ErrorCode.AUTH_SESSION_INVALID, 'Session is invalid.');
    const email = user.email;
    const secret = generateSecret({ length: 20 });
    const encryptedSecret = this.crypto.encrypt(secret);
    const keyId = this.config.get('token.mfaEncryptionKeyId', { infer: true });

    await this.prisma.$transaction([
      this.prisma.mfaRecoveryCode.deleteMany({ where: { userId } }),
      this.prisma.mfaEnrollment.upsert({
        where: { userId },
        create: {
          userId,
          status: MfaStatus.PENDING,
          encryptedSecret,
          encryptionKeyId: keyId,
          encryptionKeyVersion: this.config.get('token.mfaEncryptionKeyVersion', { infer: true }),
          digits: this.digits,
          periodSeconds: this.periodSeconds
        },
        update: {
          status: MfaStatus.PENDING,
          encryptedSecret,
          encryptionKeyId: keyId,
          encryptionKeyVersion: this.config.get('token.mfaEncryptionKeyVersion', { infer: true }),
          digits: this.digits,
          periodSeconds: this.periodSeconds,
          lastUsedTotpStep: null
        }
      })
    ]);

    await this.audit.record({
      actorUserId: userId,
      action: 'AUTH_MFA_ENROLLMENT_STARTED',
      targetType: 'USER',
      targetId: userId,
      outcome: 'SUCCESS'
    });

    return {
      secret,
      otpauthUri: generateURI({
        issuer: 'TradeOrbit',
        label: email,
        secret,
        digits: this.digits as 6 | 8,
        period: this.periodSeconds
      })
    };
  }

  async confirmEnrollment(
    userId: string,
    code: string,
    sessionTokenHash?: string,
    response?: Response
  ): Promise<MfaConfirmResponse> {
    const enrollment = await this.prisma.mfaEnrollment.findUnique({ where: { userId } });
    if (!enrollment || enrollment.status !== MfaStatus.PENDING) {
      throw new AppException(400, ErrorCode.AUTH_MFA_INVALID, 'No pending enrollment found.');
    }

    const secret = this.crypto.decrypt(enrollment.encryptedSecret);
    const verification = this.verifyTotp(secret, code, enrollment.lastUsedTotpStep);
    if (!verification.valid) {
      await this.audit.record({
        actorUserId: userId,
        action: 'AUTH_MFA_ENROLLMENT_FAILED',
        targetType: 'USER',
        targetId: userId,
        outcome: 'FAILURE',
        reasonCode: ErrorCode.AUTH_MFA_INVALID
      });
      throw new AppException(400, ErrorCode.AUTH_MFA_INVALID, 'Authentication code is invalid.');
    }

    const recoveryCodes = Array.from({ length: this.recoveryCodeCount }, () => this.crypto.randomRecoveryCode());
    const codeHashes = await Promise.all(recoveryCodes.map((value) => this.crypto.hashPassword(value)));
    const activated = await this.prisma.$transaction(async (tx) => {
      const claimed = await tx.mfaEnrollment.updateMany({
        where: {
          id: enrollment.id,
          userId,
          status: MfaStatus.PENDING,
          lastUsedTotpStep: { equals: enrollment.lastUsedTotpStep }
        },
        data: {
          status: MfaStatus.ACTIVE,
          enabledAt: new Date(),
          lastUsedTotpStep: verification.step
        }
      });
      if (claimed.count !== 1) return false;
      await tx.mfaRecoveryCode.deleteMany({ where: { userId } });
      await tx.mfaRecoveryCode.createMany({
        data: recoveryCodes.map((value, index) => ({
          userId,
          enrollmentId: enrollment.id,
          codeHash: codeHashes[index] as string,
          maskedHint: `${value.slice(0, 4)}-****`
        }))
      });
      return true;
    });
    if (!activated) {
      await this.audit.record({
        actorUserId: userId,
        action: 'AUTH_MFA_ENROLLMENT_FAILED',
        targetType: 'USER',
        targetId: userId,
        outcome: 'FAILURE',
        reasonCode: ErrorCode.AUTH_MFA_INVALID
      });
      throw new AppException(400, ErrorCode.AUTH_MFA_INVALID, 'Authentication code is invalid.');
    }

    if (sessionTokenHash && response) {
      await this.finalizeSession(userId, sessionTokenHash, response);
    }
    await this.audit.record({
      actorUserId: userId,
      action: 'AUTH_MFA_ENROLLMENT_CONFIRMED',
      targetType: 'USER',
      targetId: userId,
      outcome: 'SUCCESS'
    });
    return { recoveryCodes };
  }

  async verifyChallenge(
    challengeToken: string,
    code: string,
    response: Response
  ): Promise<MfaChallengeResponse> {
    const challenge = await this.sessions.getMfaChallenge(challengeToken);
    if (!challenge || challenge.challenge.expiresAt <= new Date().toISOString()) {
      throw new AppException(400, ErrorCode.AUTH_TOKEN_INVALID, 'MFA challenge is invalid or expired.');
    }
    await this.assertChallengeAttemptsAvailable(challenge.hash, challenge.challenge.sessionTokenHash);

    const payload = await this.sessions.getPayloadByHash(challenge.challenge.sessionTokenHash);
    if (!payload) throw new AppException(400, ErrorCode.AUTH_TOKEN_INVALID, 'MFA challenge is invalid.');

    const enrollment = await this.prisma.mfaEnrollment.findUnique({ where: { userId: payload.userId } });
    if (!enrollment || enrollment.status !== MfaStatus.ACTIVE) {
      throw new AppException(400, ErrorCode.AUTH_MFA_ENROLLMENT_REQUIRED, 'MFA enrollment is required.');
    }
    await this.assertChallengeRateLimit('mfa-otp', enrollment.id);

    const verification = this.verifyTotp(
      this.crypto.decrypt(enrollment.encryptedSecret),
      code,
      enrollment.lastUsedTotpStep
    );
    if (!verification.valid) {
      await this.sessions.incrementMfaChallengeAttempts(challenge.hash, challenge.challenge.expiresAt);
      await this.audit.record({
        actorUserId: payload.userId,
        action: 'AUTH_MFA_VERIFY_FAILED',
        targetType: 'USER',
        targetId: payload.userId,
        outcome: 'FAILURE',
        reasonCode: ErrorCode.AUTH_MFA_INVALID
      });
      throw new AppException(400, ErrorCode.AUTH_MFA_INVALID, 'Authentication code is invalid.');
    }

    const stepClaimed = await this.claimTotpStep(
      enrollment.id,
      payload.userId,
      enrollment.lastUsedTotpStep,
      verification.step
    );
    if (!stepClaimed) {
      await this.audit.record({
        actorUserId: payload.userId,
        action: 'AUTH_MFA_VERIFY_FAILED',
        targetType: 'USER',
        targetId: payload.userId,
        outcome: 'FAILURE',
        reasonCode: ErrorCode.AUTH_MFA_INVALID
      });
      throw new AppException(400, ErrorCode.AUTH_MFA_INVALID, 'Authentication code is invalid.');
    }

    const consumedChallenge = await this.sessions.consumeMfaChallenge(challenge.hash);
    if (!consumedChallenge || consumedChallenge.expiresAt <= new Date().toISOString()) {
      await this.audit.record({
        actorUserId: payload.userId,
        action: 'AUTH_MFA_VERIFY_FAILED',
        targetType: 'USER',
        targetId: payload.userId,
        outcome: 'FAILURE',
        reasonCode: ErrorCode.AUTH_TOKEN_INVALID
      });
      throw new AppException(400, ErrorCode.AUTH_TOKEN_INVALID, 'MFA challenge is invalid or expired.');
    }

    await this.finalizeSession(payload.userId, payload.tokenHash, response);
    await this.audit.record({
      actorUserId: payload.userId,
      action: 'AUTH_MFA_VERIFIED',
      targetType: 'USER',
      targetId: payload.userId,
      outcome: 'SUCCESS'
    });
    return { requiresMfa: true };
  }

  async recoverChallenge(
    challengeToken: string,
    recoveryCode: string,
    response: Response
  ): Promise<MfaChallengeResponse> {
    const challenge = await this.sessions.getMfaChallenge(challengeToken);
    if (!challenge || challenge.challenge.expiresAt <= new Date().toISOString()) {
      throw new AppException(400, ErrorCode.AUTH_TOKEN_INVALID, 'MFA challenge is invalid or expired.');
    }
    await this.assertChallengeAttemptsAvailable(challenge.hash, challenge.challenge.sessionTokenHash);

    const payload = await this.sessions.getPayloadByHash(challenge.challenge.sessionTokenHash);
    if (!payload) throw new AppException(400, ErrorCode.AUTH_TOKEN_INVALID, 'MFA challenge is invalid.');

    const enrollment = await this.prisma.mfaEnrollment.findUnique({ where: { userId: payload.userId } });
    if (!enrollment || enrollment.status !== MfaStatus.ACTIVE) {
      throw new AppException(400, ErrorCode.AUTH_MFA_ENROLLMENT_REQUIRED, 'MFA enrollment is required.');
    }
    await this.assertChallengeRateLimit('mfa-recovery', enrollment.id);

    const codes = await this.prisma.mfaRecoveryCode.findMany({
      where: { userId: payload.userId, usedAt: null }
    });
    let matchedId: string | undefined;
    for (const code of codes) {
      if (await this.crypto.verifyPassword(code.codeHash, recoveryCode)) {
        matchedId = code.id;
      }
    }
    if (!matchedId) {
      await this.sessions.incrementMfaChallengeAttempts(challenge.hash, challenge.challenge.expiresAt);
      await this.audit.record({
        actorUserId: payload.userId,
        action: 'AUTH_MFA_RECOVERY_FAILED',
        targetType: 'USER',
        targetId: payload.userId,
        outcome: 'FAILURE',
        reasonCode: ErrorCode.AUTH_MFA_RECOVERY_INVALID
      });
      throw new AppException(400, ErrorCode.AUTH_MFA_RECOVERY_INVALID, 'Recovery code is invalid.');
    }

    const consumedChallenge = await this.sessions.consumeMfaChallenge(challenge.hash);
    if (!consumedChallenge || consumedChallenge.expiresAt <= new Date().toISOString()) {
      await this.audit.record({
        actorUserId: payload.userId,
        action: 'AUTH_MFA_RECOVERY_FAILED',
        targetType: 'USER',
        targetId: payload.userId,
        outcome: 'FAILURE',
        reasonCode: ErrorCode.AUTH_TOKEN_INVALID
      });
      throw new AppException(400, ErrorCode.AUTH_TOKEN_INVALID, 'MFA challenge is invalid or expired.');
    }

    const claimed = await this.prisma.mfaRecoveryCode.updateMany({
      where: { id: matchedId, usedAt: null },
      data: { usedAt: new Date() }
    });
    if (claimed.count !== 1) {
      await this.audit.record({
        actorUserId: payload.userId,
        action: 'AUTH_MFA_RECOVERY_FAILED',
        targetType: 'USER',
        targetId: payload.userId,
        outcome: 'FAILURE',
        reasonCode: ErrorCode.AUTH_MFA_RECOVERY_INVALID
      });
      throw new AppException(400, ErrorCode.AUTH_MFA_RECOVERY_INVALID, 'Recovery code is invalid.');
    }

    await this.finalizeSession(payload.userId, payload.tokenHash, response);
    await this.audit.record({
      actorUserId: payload.userId,
      action: 'AUTH_MFA_RECOVERY_USED',
      targetType: 'USER',
      targetId: payload.userId,
      outcome: 'SUCCESS',
      metadata: { recoveryCodeId: matchedId }
    });
    return { requiresMfa: true };
  }

  async verifyCodeForUser(userId: string, code: string): Promise<void> {
    const enrollment = await this.prisma.mfaEnrollment.findUnique({ where: { userId } });
    if (!enrollment || enrollment.status !== MfaStatus.ACTIVE) {
      throw new AppException(400, ErrorCode.AUTH_MFA_ENROLLMENT_REQUIRED, 'MFA enrollment is required.');
    }
    const verification = this.verifyTotp(
      this.crypto.decrypt(enrollment.encryptedSecret),
      code,
      enrollment.lastUsedTotpStep
    );
    if (!verification.valid) {
      await this.audit.record({
        actorUserId: userId,
        action: 'AUTH_MFA_STEP_UP_FAILED',
        targetType: 'USER',
        targetId: userId,
        outcome: 'FAILURE',
        reasonCode: ErrorCode.AUTH_MFA_INVALID
      });
      throw new AppException(400, ErrorCode.AUTH_MFA_INVALID, 'Authentication code is invalid.');
    }
    const claimed = await this.claimTotpStep(enrollment.id, userId, enrollment.lastUsedTotpStep, verification.step);
    if (!claimed) {
      await this.audit.record({
        actorUserId: userId,
        action: 'AUTH_MFA_STEP_UP_FAILED',
        targetType: 'USER',
        targetId: userId,
        outcome: 'FAILURE',
        reasonCode: ErrorCode.AUTH_MFA_INVALID
      });
      throw new AppException(400, ErrorCode.AUTH_MFA_INVALID, 'Authentication code is invalid.');
    }
  }

  async disable(userId: string): Promise<void> {
    const identity = await this.identities.getEffectiveIdentity(userId);
    if (identity.mfaRequired) {
      throw new AppException(403, ErrorCode.AUTH_MFA_REQUIRED, 'MFA is mandatory for this account.');
    }
    await this.prisma.$transaction([
      this.prisma.mfaRecoveryCode.deleteMany({ where: { userId } }),
      this.prisma.mfaEnrollment.deleteMany({ where: { userId } })
    ]);
    await this.audit.record({
      actorUserId: userId,
      action: 'AUTH_MFA_DISABLED',
      targetType: 'USER',
      targetId: userId,
      outcome: 'SUCCESS'
    });
  }

  private async finalizeSession(userId: string, sessionTokenHash: string, response: Response): Promise<void> {
    const identity = await this.identities.getEffectiveIdentity(userId);
    const rotated = await this.sessions.rotate(sessionTokenHash, {
      mfaSatisfied: true,
      mfaRequired: identity.mfaRequired,
      privileged: identity.privileged
    });
    if (rotated) this.sessions.setCookie(response, rotated.token);
  }

  private verifyTotp(
    secret: string,
    token: string,
    lastUsedStep: number | null
  ): { valid: boolean; step: number } {
    const currentStep = Math.floor(Date.now() / 1000 / this.periodSeconds);
    const result = verifySync({
      secret,
      token,
      digits: this.digits as 6 | 8,
      period: this.periodSeconds,
      epochTolerance: this.driftSteps * this.periodSeconds,
      ...(lastUsedStep === null ? {} : { afterTimeStep: lastUsedStep })
    });
    const delta = typeof (result as { delta?: unknown }).delta === 'number' ? (result as { delta: number }).delta : 0;
    return { valid: result.valid, step: currentStep + delta };
  }
}
