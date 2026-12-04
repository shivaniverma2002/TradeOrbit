import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SessionStatus } from '@prisma/client';
import type { Response } from 'express';
import { randomUUID } from 'crypto';
import { AppConfiguration } from '../config/configuration';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { CsrfService } from '../common/services/csrf.service';
import { CryptoService } from '../common/services/crypto.service';
import { TokenHashService } from '../common/services/token-hash.service';
import {
  CreateSessionInput,
  MFA_CHALLENGE_TTL_MS,
  MfaChallenge,
  SessionPayload
} from './interfaces/session-payload';

export interface CreatedSession {
  token: string;
  csrfToken: string;
  payload: SessionPayload;
}

const CONSUME_MFA_CHALLENGE_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return nil end
redis.call('DEL', KEYS[1], KEYS[2])
return raw
`;

@Injectable()
export class SessionService {
  private readonly cookieName: string;
  private readonly cookiePath: string;
  private readonly cookieSameSite: 'lax' | 'strict' | 'none';
  private readonly cookieSecure: boolean;
  private readonly cookieDomain?: string;
  private readonly customerIdleMs: number;
  private readonly customerAbsoluteMs: number;
  private readonly privilegedIdleMs: number;
  private readonly privilegedAbsoluteMs: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly config: ConfigService<AppConfiguration, true>,
    private readonly crypto: CryptoService,
    private readonly tokenHash: TokenHashService,
    private readonly csrf: CsrfService
  ) {
    const session = config.get('session', { infer: true });
    this.cookieName = session.cookieName;
    this.cookiePath = session.cookiePath;
    this.cookieSameSite = session.cookieSameSite;
    this.cookieSecure = session.cookieSecure;
    this.cookieDomain = session.cookieDomain;
    this.customerIdleMs = session.customerIdleMs;
    this.customerAbsoluteMs = session.customerAbsoluteMs;
    this.privilegedIdleMs = session.privilegedIdleMs;
    this.privilegedAbsoluteMs = session.privilegedAbsoluteMs;
  }

  async create(input: CreateSessionInput): Promise<CreatedSession> {
    const now = new Date();
    const idleMs = input.privileged ? this.privilegedIdleMs : this.customerIdleMs;
    const absoluteExpiresAt =
      input.absoluteExpiresAt ??
      new Date(now.getTime() + (input.privileged ? this.privilegedAbsoluteMs : this.customerAbsoluteMs));
    const token = this.crypto.randomToken(48);
    const tokenHash = this.tokenHash.hash(token, 'session');
    const csrfToken = this.csrf.generate();
    const csrfTokenHash = this.csrf.hash(csrfToken);
    const familyId = input.familyId ?? randomUUID();
    const payload: SessionPayload = {
      sessionId: randomUUID(),
      familyId,
      tokenHash,
      userId: input.userId,
      deviceId: input.deviceId,
      status: 'ACTIVE',
      restricted: input.restricted,
      mfaSatisfied: input.mfaSatisfied,
      mfaRequired: input.mfaRequired,
      roleVersion: input.roleVersion,
      csrfTokenHash,
      ipHash: input.ipHash,
      userAgentHash: input.userAgentHash,
      lastSeenAt: now.toISOString(),
      idleExpiresAt: new Date(now.getTime() + idleMs).toISOString(),
      expiresAt: new Date(now.getTime() + idleMs).toISOString(),
      absoluteExpiresAt: absoluteExpiresAt.toISOString(),
      idleMs,
      stepUpUntil: input.stepUpUntil?.toISOString()
    };

    await this.prisma.session.create({
      data: {
        id: payload.sessionId,
        sessionTokenHash: tokenHash,
        familyId,
        userId: input.userId,
        deviceId: input.deviceId,
        status: SessionStatus.ACTIVE,
        restricted: input.restricted,
        mfaSatisfied: input.mfaSatisfied,
        roleVersion: input.roleVersion,
        csrfTokenHash,
        ipHash: input.ipHash,
        userAgentHash: input.userAgentHash,
        expiresAt: new Date(payload.expiresAt),
        absoluteExpiresAt,
        stepUpUntil: input.stepUpUntil
      }
    });

    await this.savePayload(payload, absoluteExpiresAt, csrfToken);
    return { token, csrfToken, payload };
  }

  async resolve(token: string): Promise<SessionPayload> {
    const tokenHash = this.tokenHash.hash(token, 'session');
    const raw = await this.redis.client.get(this.sessionKey(tokenHash));
    if (!raw) throw new Error('AUTH_SESSION_INVALID');

    let payload: SessionPayload;
    try {
      payload = JSON.parse(raw) as SessionPayload;
    } catch {
      throw new Error('AUTH_SESSION_INVALID');
    }

    const now = Date.now();
    if (payload.status !== 'ACTIVE') throw new Error('AUTH_SESSION_REVOKED');
    if (now > new Date(payload.absoluteExpiresAt).getTime()) {
      await this.revokeHash(tokenHash, 'EXPIRED');
      throw new Error('AUTH_SESSION_EXPIRED');
    }
    if (now > new Date(payload.idleExpiresAt).getTime()) {
      await this.revokeHash(tokenHash, 'EXPIRED');
      throw new Error('AUTH_SESSION_EXPIRED');
    }

    const refreshed: SessionPayload = {
      ...payload,
      lastSeenAt: new Date(now).toISOString(),
      idleExpiresAt: new Date(now + payload.idleMs).toISOString(),
      expiresAt: new Date(now + payload.idleMs).toISOString()
    };
    await this.savePayload(refreshed, new Date(payload.absoluteExpiresAt));
    await this.prisma.session.updateMany({
      where: { sessionTokenHash: tokenHash, status: SessionStatus.ACTIVE },
      data: {
        lastSeenAt: new Date(now),
        expiresAt: new Date(refreshed.expiresAt)
      }
    });
    return refreshed;
  }

  async getPayloadByHash(tokenHash: string): Promise<SessionPayload | null> {
    const raw = await this.redis.client.get(this.sessionKey(tokenHash));
    if (!raw) return null;
    try {
      return JSON.parse(raw) as SessionPayload;
    } catch {
      return null;
    }
  }

  async getCsrfToken(tokenHash: string): Promise<string | null> {
    return this.redis.client.get(this.csrfKey(tokenHash));
  }

  async markStepUp(tokenHash: string, durationMs: number): Promise<void> {
    const payload = await this.getPayloadByHash(tokenHash);
    if (!payload) return;
    const updated: SessionPayload = {
      ...payload,
      stepUpUntil: new Date(Date.now() + durationMs).toISOString()
    };
    await this.savePayload(updated, new Date(payload.absoluteExpiresAt));
    await this.prisma.session.updateMany({
      where: { sessionTokenHash: tokenHash },
      data: { stepUpUntil: new Date(updated.stepUpUntil as string) }
    });
  }

  async rotate(tokenHash: string, patch: Partial<CreateSessionInput>): Promise<CreatedSession | null> {
    const payload = await this.getPayloadByHash(tokenHash);
    if (!payload) return null;
    await this.revokeHash(tokenHash, 'ROTATED');
    return this.create({
      userId: payload.userId,
      roleVersion: payload.roleVersion,
      restricted: payload.restricted,
      mfaSatisfied: patch.mfaSatisfied ?? payload.mfaSatisfied,
      mfaRequired: patch.mfaRequired ?? payload.mfaRequired,
      privileged: patch.privileged ?? false,
      familyId: payload.familyId,
      deviceId: payload.deviceId,
      ipHash: payload.ipHash,
      userAgentHash: payload.userAgentHash,
      stepUpUntil: patch.stepUpUntil,
      absoluteExpiresAt: new Date(payload.absoluteExpiresAt)
    });
  }

  async revokeHash(tokenHash: string, status: 'REVOKED' | 'EXPIRED' | 'ROTATED' = 'REVOKED'): Promise<void> {
    await this.prisma.session.updateMany({
      where: { sessionTokenHash: tokenHash, status: SessionStatus.ACTIVE },
      data: { status: status === 'ROTATED' ? SessionStatus.REVOKED : (status as SessionStatus), revokedAt: new Date() }
    });
    const payload = await this.getPayloadByHash(tokenHash);
    const pipeline = this.redis.client.pipeline();
    pipeline.del(this.sessionKey(tokenHash));
    pipeline.del(this.csrfKey(tokenHash));
    await pipeline.exec();
    if (payload) {
      await this.redis.client.srem(this.userIndexKey(payload.userId), tokenHash);
      await this.redis.client.srem(this.familyIndexKey(payload.familyId), tokenHash);
    }
  }

  async revokeAllForUser(userId: string): Promise<void> {
    const hashes = await this.redis.client.smembers(this.userIndexKey(userId));
    for (const hash of hashes) {
      await this.revokeHash(hash);
    }
    await this.prisma.session.updateMany({
      where: { userId, status: SessionStatus.ACTIVE },
      data: { status: SessionStatus.REVOKED, revokedAt: new Date() }
    });
    await this.redis.client.del(this.userIndexKey(userId));
  }

  async revokeFamily(familyId: string): Promise<void> {
    const hashes = await this.redis.client.smembers(this.familyIndexKey(familyId));
    for (const hash of hashes) {
      await this.revokeHash(hash);
    }
    await this.redis.client.del(this.familyIndexKey(familyId));
  }

  async listForUser(userId: string): Promise<Array<{ id: string; lastSeenAt: Date; expiresAt: Date; deviceId: string | null }>> {
    const sessions = await this.prisma.session.findMany({
      where: { userId, status: SessionStatus.ACTIVE },
      select: { id: true, lastSeenAt: true, expiresAt: true, deviceId: true },
      orderBy: { lastSeenAt: 'desc' }
    });
    return sessions;
  }

  async createMfaChallenge(sessionTokenHash: string): Promise<string> {
    const token = this.crypto.randomToken(32);
    const hash = this.tokenHash.hash(token, 'mfa-challenge');
    const challenge: MfaChallenge = {
      sessionTokenHash,
      attempts: 0,
      expiresAt: new Date(Date.now() + MFA_CHALLENGE_TTL_MS).toISOString()
    };
    await this.redis.client.set(this.mfaChallengeKey(hash), JSON.stringify(challenge), 'PX', MFA_CHALLENGE_TTL_MS);
    return token;
  }

  async getMfaChallenge(token: string): Promise<{ hash: string; challenge: MfaChallenge } | null> {
    const hash = this.tokenHash.hash(token, 'mfa-challenge');
    const raw = await this.redis.client.get(this.mfaChallengeKey(hash));
    if (!raw) return null;
    try {
      return { hash, challenge: JSON.parse(raw) as MfaChallenge };
    } catch {
      return null;
    }
  }

  async getMfaChallengeAttempts(hash: string): Promise<number> {
    const raw = await this.redis.client.get(this.mfaChallengeAttemptKey(hash));
    const attempts = Number(raw ?? 0);
    return Number.isFinite(attempts) ? attempts : 0;
  }

  async incrementMfaChallengeAttempts(hash: string, expiresAt: string): Promise<number> {
    const key = this.mfaChallengeAttemptKey(hash);
    const attempts = await this.redis.client.incr(key);
    if (attempts === 1) {
      const ttl = Math.max(1, new Date(expiresAt).getTime() - Date.now());
      await this.redis.client.pexpire(key, ttl);
    }
    return attempts;
  }

  async deleteMfaChallenge(hash: string): Promise<void> {
    const pipeline = this.redis.client.pipeline();
    pipeline.del(this.mfaChallengeKey(hash));
    pipeline.del(this.mfaChallengeAttemptKey(hash));
    await pipeline.exec();
  }

  async consumeMfaChallenge(hash: string): Promise<MfaChallenge | null> {
    const raw = await this.redis.client.eval(
      CONSUME_MFA_CHALLENGE_SCRIPT,
      2,
      this.mfaChallengeKey(hash),
      this.mfaChallengeAttemptKey(hash)
    );
    if (typeof raw !== 'string') return null;
    try {
      return JSON.parse(raw) as MfaChallenge;
    } catch {
      return null;
    }
  }

  setCookie(response: Response, token: string): void {
    response.cookie(this.cookieName, token, {
      httpOnly: true,
      secure: this.cookieSecure,
      sameSite: this.cookieSameSite,
      path: this.cookiePath,
      domain: this.cookieDomain,
      maxAge: Math.max(this.customerAbsoluteMs, this.privilegedAbsoluteMs)
    });
  }

  clearCookie(response: Response): void {
    response.clearCookie(this.cookieName, {
      httpOnly: true,
      secure: this.cookieSecure,
      sameSite: this.cookieSameSite,
      path: this.cookiePath,
      domain: this.cookieDomain
    });
  }

  private async savePayload(
    payload: SessionPayload,
    absoluteExpiresAt: Date,
    csrfToken?: string
  ): Promise<void> {
    const ttl = Math.max(1, absoluteExpiresAt.getTime() - Date.now());
    await this.redis.client.set(this.sessionKey(payload.tokenHash), JSON.stringify(payload), 'PX', ttl);
    if (csrfToken) {
      await this.redis.client.set(this.csrfKey(payload.tokenHash), csrfToken, 'PX', ttl);
    }
    await this.redis.client.sadd(this.userIndexKey(payload.userId), payload.tokenHash);
    await this.redis.client.sadd(this.familyIndexKey(payload.familyId), payload.tokenHash);
    await this.redis.client.pexpire(this.userIndexKey(payload.userId), ttl);
    await this.redis.client.pexpire(this.familyIndexKey(payload.familyId), ttl);
  }

  private sessionKey(hash: string): string {
    return `tradeorbit:session:${hash}`;
  }

  private csrfKey(hash: string): string {
    return `tradeorbit:csrf:${hash}`;
  }

  private userIndexKey(userId: string): string {
    return `tradeorbit:session-user:${userId}`;
  }

  private familyIndexKey(familyId: string): string {
    return `tradeorbit:session-family:${familyId}`;
  }

  private mfaChallengeKey(hash: string): string {
    return `tradeorbit:mfa-challenge:${hash}`;
  }

  private mfaChallengeAttemptKey(hash: string): string {
    return `tradeorbit:mfa-challenge-attempts:${hash}`;
  }
}
