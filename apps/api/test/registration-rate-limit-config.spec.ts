import { loadConfiguration } from '../src/config/configuration';

describe('registration/vendor rate-limit configuration', () => {
  const keys = [
    'APP_ENV','NODE_ENV','CORS_ALLOWED_ORIGINS','TOKEN_HASH_PEPPER','MFA_ENCRYPTION_KEY','MFA_ENCRYPTION_KEY_ID',
    'AUTH_REGISTRATION_IP_BURST_LIMIT','AUTH_REGISTRATION_IP_BURST_WINDOW_MS','AUTH_REGISTRATION_IP_DAILY_LIMIT','AUTH_REGISTRATION_IP_DAILY_WINDOW_MS',
    'AUTH_VENDOR_APPLICATION_EMAIL_LIMIT_PER_HOUR','AUTH_VENDOR_APPLICATION_EMAIL_WINDOW_HOUR_MS','AUTH_VENDOR_APPLICATION_EMAIL_LIMIT_PER_DAY','AUTH_VENDOR_APPLICATION_EMAIL_WINDOW_DAY_MS',
    'AUTH_VENDOR_APPLICATION_IP_BURST_LIMIT','AUTH_VENDOR_APPLICATION_IP_BURST_WINDOW_MS','AUTH_VENDOR_APPLICATION_IP_DAILY_LIMIT','AUTH_VENDOR_APPLICATION_IP_DAILY_WINDOW_MS',
    'AUTH_VERIFICATION_EMAIL_COOLDOWN_MS','AUTH_VERIFICATION_EMAIL_ACCOUNT_LIMIT_PER_HOUR','AUTH_VERIFICATION_EMAIL_ACCOUNT_LIMIT_PER_DAY','AUTH_VERIFICATION_EMAIL_IP_LIMIT_PER_HOUR','AUTH_VERIFICATION_EMAIL_IP_LIMIT_PER_DAY'
  ] as const;
  const original: Partial<Record<(typeof keys)[number], string | undefined>> = {};
  beforeEach(() => {
    for (const key of keys) original[key] = process.env[key];
    process.env.APP_ENV='local'; process.env.NODE_ENV='development'; delete process.env.CORS_ALLOWED_ORIGINS;
    process.env.TOKEN_HASH_PEPPER='test-only-token-hash-pepper-0123456789';
    process.env.MFA_ENCRYPTION_KEY=Buffer.alloc(32,7).toString('base64');
    process.env.MFA_ENCRYPTION_KEY_ID='test-key-1';
    for (const key of keys) { if (key.startsWith('AUTH_REGISTRATION_') || key.startsWith('AUTH_VENDOR_APPLICATION_') || key.startsWith('AUTH_VERIFICATION_EMAIL_')) delete process.env[key]; }
  });
  afterEach(() => { for (const key of keys) { const v = original[key]; if (v===undefined) delete process.env[key]; else process.env[key]=v; } });

  it('uses approved defaults when env vars are absent', async () => {
    const config = await loadConfiguration();
    expect(config.auth.registrationRateLimit).toEqual({
      ipBurst: { limit: 10, windowMs: 600000 },
      ipDaily: { limit: 100, windowMs: 86400000 }
    });
    expect(config.auth.vendorApplicationRateLimit).toEqual({
      emailPerHour: { limit: 2, windowMs: 3600000 },
      emailPerDay: { limit: 5, windowMs: 86400000 },
      ipBurst: { limit: 5, windowMs: 600000 },
      ipDaily: { limit: 20, windowMs: 86400000 }
    });
    expect(config.auth.verificationEmailSend).toEqual({
      cooldownMs: 60000, perAccountPerHour: 2, perAccountPerDay: 5, perIpPerHour: 10, perIpPerDay: 30
    });
  });

  it('accepts validated registration IP overrides', async () => {
    process.env.AUTH_REGISTRATION_IP_BURST_LIMIT = '15';
    process.env.AUTH_REGISTRATION_IP_DAILY_LIMIT = '120';
    const config = await loadConfiguration();
    expect(config.auth.registrationRateLimit.ipBurst.limit).toBe(15);
    expect(config.auth.registrationRateLimit.ipDaily.limit).toBe(120);
  });

  it('rejects invalid registration limit values', () => {
    process.env.AUTH_REGISTRATION_IP_BURST_LIMIT = '0';
    expect(() => loadConfiguration()).toThrow('AUTH_REGISTRATION_IP_BURST_LIMIT must be an integer greater than or equal to 1');
  });
});
