import { AuthService } from '../src/auth/auth.service';
import { AppException } from '../src/common/errors/app.exception';

function makeDeps(overrides: Record<string, any> = {}) {
  const configValues = {
    auth: {
      verificationTokenTtlMs: 3600000,
      maxFailedLogins: 5,
      loginLockoutMs: 900000,
      registrationRateLimit: {
        emailPerHour: { limit: 3, windowMs: 3600000 },
        emailPerDay: { limit: 10, windowMs: 86400000 },
        ipBurst: { limit: 10, windowMs: 600000 },
        ipDaily: { limit: 50, windowMs: 86400000 }
      },
      vendorApplicationRateLimit: {
        emailPerHour: { limit: 2, windowMs: 3600000 },
        emailPerDay: { limit: 5, windowMs: 86400000 },
        ipBurst: { limit: 5, windowMs: 600000 },
        ipDaily: { limit: 20, windowMs: 86400000 }
      }
    }
  };

  const calls = { rate: [] as any[], hash: [] as any[], warn: [] as any[] };
  const deps = {
    prisma: {
      role: { findUnique: async () => ({ id: 'role-1' }) },
      $transaction: async (fn: any) => fn({
        user: { create: async () => ({ id: 'u1' }) },
        vendor: { create: async () => ({ id: 'v1' }) },
        vendorApplication: { create: async () => ({ id: 'a1' }) },
        userRole: { updateMany: async () => ({ count: 1 }) }
      })
    },
    config: { get: (key: string) => (configValues as any)[key] },
    crypto: { hashPassword: async () => 'pw', randomToken: () => 'tok' },
    // Mock hash returns deterministic non-reversible token (no raw value) like real HMAC-SHA256 hex.
    tokenHash: { hash: (value: string, purpose: string) => { calls.hash.push([value, purpose]); return `hashed_${purpose}`; } },
    audit: { record: async () => undefined },
    notification: { sendVerificationEmail: async () => ({ delivered: false, providerConfigured: false }) },
    rateLimit: { assertAllowed: async (...args: any[]) => { calls.rate.push(args); } },
    requestContext: { get: () => ({ ipHash: 'iphash-2' }) },
    identities: {},
    sessions: {},
    verification: {},
    mfa: {},
    ...overrides
  };
  const service = new AuthService(
    deps.prisma as any, deps.config as any, deps.crypto as any, deps.tokenHash as any, deps.audit as any,
    deps.notification as any, deps.rateLimit as any, deps.requestContext as any, deps.identities as any,
    deps.sessions as any, deps.verification as any, deps.mfa as any
  );
  (service as any).logger = { warn: (...args: any[]) => calls.warn.push(args) };
  return { service, calls };
}

const vendorDto = { email: 'Vendor@Example.com', phone: '+15550001111', firstName: 'A', lastName: 'B', password: 'correct-horse-battery', confirmPassword: 'correct-horse-battery', consentAccepted: true, businessName: 'Biz' };

describe('vendor application rate limiting (D4)', () => {
  it('enforces email hourly then daily (normalized hash) then IP burst/daily', async () => {
    const { service, calls } = makeDeps();
    await service.registerVendorApplication(vendorDto as any);
    // Email is normalized before hashing (trim+lowercase) and only hash is used in keys.
    expect(calls.hash).toContainEqual(['vendor@example.com', 'vendor-application:email']);
    expect(calls.rate[0]).toEqual(['vendor-application:email:hour:hashed_vendor-application:email', 2, 3600000]);
    expect(calls.rate[1]).toEqual(['vendor-application:email:day:hashed_vendor-application:email', 5, 86400000]);
    // IP keys use pre-hashed request-context ipHash only when available.
    expect(calls.rate[2]).toEqual(['vendor-application:ip:burst:iphash-2', 5, 600000]);
    expect(calls.rate[3]).toEqual(['vendor-application:ip:day:iphash-2', 20, 86400000]);
  });

  it('skips IP limits when IP missing but still enforces email limits (no unknown key)', async () => {
    const { service, calls } = makeDeps({ requestContext: { get: () => ({}) } });
    await service.registerVendorApplication(vendorDto as any);
    const keys = calls.rate.map((c: any[]) => c[0]);
    expect(keys).toEqual(['vendor-application:email:hour:hashed_vendor-application:email', 'vendor-application:email:day:hashed_vendor-application:email']);
    expect(keys.some((k: string) => k.includes('unknown'))).toBe(false);
    expect(calls.warn.length).toBe(1);
  });

  it('returns standardized 429 when limiter rejects', async () => {
    const err = new AppException(429, 'AUTH_RATE_LIMITED', 'Too many attempts. Please try again later.');
    const { service } = makeDeps({ rateLimit: { assertAllowed: async () => { throw err; } } });
    await expect(service.registerVendorApplication(vendorDto as any)).rejects.toMatchObject({ status: 429, response: { code: 'AUTH_RATE_LIMITED' } });
  });

  it('does not put raw email or IP into Redis keys', async () => {
    const { service, calls } = makeDeps();
    await service.registerVendorApplication(vendorDto as any);
    const joined = calls.rate.map((c: any[]) => String(c[0])).join('|');
    // Keys must not contain raw email/PII; they should contain hashed identifiers.
    expect(joined).not.toContain('Vendor@Example.com');
    expect(joined).not.toContain('vendor@example.com');
    expect(joined).toContain('hashed_vendor-application:email');
  });
});
