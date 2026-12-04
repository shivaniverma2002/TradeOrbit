process.env.APP_ENV = 'test';
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  'postgresql://tradeorbit:local-dev-password@127.0.0.1:5433/tradeorbit_test?schema=public';
// Default test Redis uses logical DB 15 to reduce accidental collision with development DB 0.
// TEST_REDIS_URL can override this when an isolated Redis instance/database is explicitly provided.
process.env.REDIS_URL = process.env.TEST_REDIS_URL ?? 'redis://:local-dev-password@localhost:6379/15';
process.env.SESSION_COOKIE_NAME = 'tradeorbit_session';
process.env.SESSION_COOKIE_SECURE = 'false';
process.env.ALLOW_INSECURE_LOCAL_COOKIES = 'true';
process.env.SESSION_COOKIE_SAME_SITE = 'lax';
process.env.TOKEN_HASH_PEPPER = 'test-only-token-hash-pepper-0123456789';
process.env.MFA_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString('base64');
process.env.MFA_ENCRYPTION_KEY_ID = 'test-key-1';
process.env.AUTH_PASSWORD_HASH_MEMORY_KIB = '8192';
process.env.AUTH_PASSWORD_HASH_ITERATIONS = '1';
process.env.AUTH_PASSWORD_HASH_PARALLELISM = '1';
process.env.EMAIL_PROVIDER = '';
process.env.SMS_PROVIDER = '';
