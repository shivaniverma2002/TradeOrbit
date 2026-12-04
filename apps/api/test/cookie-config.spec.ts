import { loadConfiguration } from '../src/config/configuration';

describe('cookie secure configuration', () => {
  const keys = ['APP_ENV', 'NODE_ENV', 'SESSION_COOKIE_SECURE', 'ALLOW_INSECURE_LOCAL_COOKIES'] as const;
  const original: Record<(typeof keys)[number], string | undefined> = {
    APP_ENV: undefined,
    NODE_ENV: undefined,
    SESSION_COOKIE_SECURE: undefined,
    ALLOW_INSECURE_LOCAL_COOKIES: undefined
  };

  beforeEach(() => {
    for (const key of keys) original[key] = process.env[key];
  });

  afterEach(() => {
    for (const key of keys) {
      if (original[key] === undefined) delete process.env[key];
      else process.env[key] = original[key];
    }
  });

  it('enforces secure cookies in production-like environments', () => {
    process.env.APP_ENV = 'production';
    process.env.NODE_ENV = 'production';
    process.env.SESSION_COOKIE_SECURE = 'false';
    process.env.ALLOW_INSECURE_LOCAL_COOKIES = 'true';

    expect(() => loadConfiguration()).toThrow(
      'SESSION_COOKIE_SECURE=false requires a non-production environment and ALLOW_INSECURE_LOCAL_COOKIES=true'
    );
  });

  it('enforces secure cookies in staging environments', () => {
    process.env.APP_ENV = 'staging';
    process.env.NODE_ENV = 'production';
    process.env.SESSION_COOKIE_SECURE = 'false';
    process.env.ALLOW_INSECURE_LOCAL_COOKIES = 'true';

    expect(() => loadConfiguration()).toThrow(
      'SESSION_COOKIE_SECURE=false requires a non-production environment and ALLOW_INSECURE_LOCAL_COOKIES=true'
    );
  });

  it('requires an explicit override for local HTTP cookies', () => {
    process.env.APP_ENV = 'local';
    process.env.NODE_ENV = 'development';
    process.env.SESSION_COOKIE_SECURE = 'false';
    process.env.ALLOW_INSECURE_LOCAL_COOKIES = 'false';

    expect(() => loadConfiguration()).toThrow(
      'SESSION_COOKIE_SECURE=false requires a non-production environment and ALLOW_INSECURE_LOCAL_COOKIES=true'
    );
  });

  it('allows the explicit local HTTP override', async () => {
    process.env.APP_ENV = 'local';
    process.env.NODE_ENV = 'development';
    process.env.SESSION_COOKIE_SECURE = 'false';
    process.env.ALLOW_INSECURE_LOCAL_COOKIES = 'true';

    const config = await loadConfiguration();
    expect(config.session.cookieSecure).toBe(false);
  });

  it('defaults to secure cookies when not configured', async () => {
    process.env.APP_ENV = 'local';
    process.env.NODE_ENV = 'development';
    delete process.env.SESSION_COOKIE_SECURE;
    process.env.ALLOW_INSECURE_LOCAL_COOKIES = 'false';

    const config = await loadConfiguration();
    expect(config.session.cookieSecure).toBe(true);
  });
});
