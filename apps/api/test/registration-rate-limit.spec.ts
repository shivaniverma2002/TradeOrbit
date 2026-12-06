import { AuthService } from '../src/auth/auth.service';
import { AppException } from '../src/common/errors/app.exception';

function makeDeps(overrides: Record<string, any> = {}) {
  const configValues = {
    auth: {
      verificationTokenTtlMs: 3600000,
      maxFailedLogins: 5,
      loginLockoutMs: 900000,
      registrationRateLimit: { ipBurst: { limit: 10, windowMs: 600000 }, ipDaily: { limit: 100, windowMs: 86400000 } },
      vendorApplicationRateLimit: { emailPerHour: { limit: 2, windowMs: 3600000 }, emailPerDay: { limit: 5, windowMs: 86400000 }, ipBurst: { limit: 5, windowMs: 600000 }, ipDaily: { limit: 20, windowMs: 86400000 } }
    }
  };
  const calls = { rate: [] as any[], hash: [] as any[], warn: [] as any[], send: 0 };
  const deps = {
    prisma: { role: { findUnique: async () => ({ id: 'role-1' }) }, user: { create: async () => ({ id: 'u1' }), findFirst: async () => null } },
    config: { get: (key: string) => (configValues as any)[key] },
    crypto: { hashPassword: async () => 'pw', randomToken: () => 'tok' },
    tokenHash: { hash: (value: string, purpose: string) => { calls.hash.push([value, purpose]); return `hashed_${purpose}`; } },
    audit: { record: async () => undefined },
    notification: { sendVerificationEmail: async () => { calls.send++; return { delivered: false, providerConfigured: false }; } },
    rateLimit: { assertAllowed: async (...args: any[]) => { calls.rate.push(args); } },
    requestContext: { get: () => ({ ipHash: 'iphash-1' }) },
    identities: {}, sessions: {}, verification: { sendInitialVerification: async () => ({ delivered: true, providerConfigured: true }), resendVerificationForKnownUser: async () => ({ delivered: true, providerConfigured: true }) }, mfa: {},
    ...overrides
  };
  const service = new AuthService(deps.prisma as any, deps.config as any, deps.crypto as any, deps.tokenHash as any, deps.audit as any,
    deps.notification as any, deps.rateLimit as any, deps.requestContext as any, deps.identities as any, deps.sessions as any, deps.verification as any, deps.mfa as any);
  (service as any).logger = { warn: (...args: any[]) => calls.warn.push(args) };
  return { service, calls, deps };
}

const regDto = { email: 'User@Example.com', phone: '+15550001111', firstName: 'A', lastName: 'B', password: 'correct-horse-battery', confirmPassword: 'correct-horse-battery', consentAccepted: true };

describe('registration rate limiting (redesign)', () => {
  it('uses IP-only limits for registration (no email-based account-creation limiter)', async () => {
    const { service, calls } = makeDeps();
    await service.register(regDto as any);
    const keys = calls.rate.map((c: any[]) => c[0]);
    expect(keys).toEqual(['register:ip:burst:iphash-1', 'register:ip:day:iphash-1']);
    expect(keys.some((k: string) => k.includes('email'))).toBe(false);
  });

  it('skips IP limits when IP missing (no unknown shared key)', async () => {
    const { service, calls } = makeDeps({ requestContext: { get: () => ({}) } });
    await service.register(regDto as any);
    expect(calls.rate.length).toBe(0);
    expect(calls.warn.length).toBe(1);
  });

  it('returns standardized 429 when limiter rejects', async () => {
    const err = new AppException(429, 'AUTH_RATE_LIMITED', 'Too many attempts. Please try again later.');
    const { service } = makeDeps({ rateLimit: { assertAllowed: async () => { throw err; } } });
    await expect(service.register(regDto as any)).rejects.toMatchObject({ status: 429, response: { code: 'AUTH_RATE_LIMITED' } });
  });

  it('does not put raw email or IP into Redis keys', async () => {
    const { service, calls } = makeDeps();
    await service.register(regDto as any);
    const joined = calls.rate.map((c: any[]) => String(c[0])).join('|');
    expect(joined).not.toContain('User@Example.com');
    expect(joined).not.toContain('user@example.com');
    expect(joined).not.toContain('198.51.100.10');
  });
});
