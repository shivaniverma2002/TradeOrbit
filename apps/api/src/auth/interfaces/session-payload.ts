import type { Response } from 'express';

export interface SessionPayload {
  sessionId: string;
  familyId: string;
  tokenHash: string;
  userId: string;
  deviceId?: string;
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED';
  restricted: boolean;
  mfaSatisfied: boolean;
  mfaRequired: boolean;
  roleVersion: number;
  csrfTokenHash: string;
  ipHash?: string;
  userAgentHash?: string;
  lastSeenAt: string;
  idleExpiresAt: string;
  expiresAt: string;
  absoluteExpiresAt: string;
  idleMs: number;
  stepUpUntil?: string;
}

export interface CreateSessionInput {
  userId: string;
  roleVersion: number;
  restricted: boolean;
  mfaSatisfied: boolean;
  mfaRequired: boolean;
  privileged: boolean;
  familyId?: string;
  deviceId?: string;
  ipHash?: string;
  userAgentHash?: string;
  stepUpUntil?: Date;
  absoluteExpiresAt?: Date;
}

export interface MfaChallenge {
  sessionTokenHash: string;
  attempts: number;
  expiresAt: string;
}

export const MFA_CHALLENGE_TTL_MS = 10 * 60 * 1000;

export interface SetSessionCookieOptions {
  response: Response;
  token: string;
}
