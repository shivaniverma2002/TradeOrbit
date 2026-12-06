import { AuthService } from '../src/auth/auth.service';

function makeDeps() {
  const configValues = { auth: { verificationTokenTtlMs: 3600000, maxFailedLogins: 5, loginLockoutMs: 900000,
    registrationRateLimit: { ipBurst: { limit: 10, windowMs: 600000 }, ipDaily: { limit: 100, windowMs: 86400000 } },
    vendorApplicationRateLimit: { emailPerHour: { limit: 2, windowMs: 3600000 }, emailPerDay: { limit: 5, windowMs: 86400000 }, ipBurst: { limit: 5, windowMs: 600000 }, ipDaily: { limit: 20, windowMs: 86400000 } } } };
  const calls: any = { rate: [], db: [] };
  const deps: any = {
    prisma: { role: { findUnique: async () => { calls.db.push('role'); return { id: 'role-1' }; } }, user: { create: async () => { calls.db.push('db'); return { id: 'u1' }; } } },
    config: { get: (key: string) => (configValues as any)[key] },
    crypto: { hashPassword: async () => 'pw', randomToken: () => 'tok' },
    tokenHash: { hash: () => 'hashed' },
    audit: { record: async () => { calls.db.push('db'); } },
    notification: { sendVerificationEmail: async () => ({ delivered: false, providerConfigured: false }) },
    rateLimit: { assertAllowed: async (...args: any[]) => { calls.rate.push(args[0]); } },
    requestContext: { get: () => ({ ipHash: 'iphash-1' }) },
    identities: {}, sessions: {}, verification: { sendInitialVerification: async () => ({ delivered: true, providerConfigured: true }) }, mfa: {}
  };
  const service = new AuthService(deps.prisma, deps.config, deps.crypto, deps.tokenHash, deps.audit, deps.notification, deps.rateLimit, deps.requestContext, deps.identities, deps.sessions, deps.verification, deps.mfa);
  (service as any).logger = { warn: () => undefined };
  return { service, calls, deps };
}

describe('A1 enforcement order', () => {
  it('rejects malformed email before limiter and DB', async () => {
    const { service, calls } = makeDeps();
    await expect(service.register({ email: 'not-an-email', consentAccepted: true } as any)).rejects.toMatchObject({ status: 400 });
    expect(calls.rate.length).toBe(0);
    expect(calls.db.length).toBe(0);
  });

  it('valid email + invalid consent does not consume rate limit and no DB side effects', async () => {
    const { service, calls } = makeDeps();
    await expect(service.register({ email: 'User@Example.com', consentAccepted: false } as any)).rejects.toMatchObject({ status: 400, response: { code: 'VALIDATION_FAILED' } });
    expect(calls.rate.length).toBe(0);
    expect(calls.db.length).toBe(0);
  });
});
