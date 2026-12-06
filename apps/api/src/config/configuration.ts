import { ConfigFactory } from '@nestjs/config';

export type SameSite = 'lax' | 'strict' | 'none';
export type MfaPolicySetting = 'OPTIONAL' | 'REQUIRED' | 'CONFIGURABLE' | 'DISABLED';

/** Positive-integer rate limit window. */
export interface RateLimitWindowConfig { limit: number; windowMs: number; }
/** Registration account-creation IP abuse limits (no email-based account-creation limiter). */
export interface RegistrationRateLimitConfig { ipBurst: RateLimitWindowConfig; ipDaily: RateLimitWindowConfig; }
/** Vendor application rate-limit config (approved D4). */
export interface VendorApplicationRateLimitConfig { emailPerHour: RateLimitWindowConfig; emailPerDay: RateLimitWindowConfig; ipBurst: RateLimitWindowConfig; ipDaily: RateLimitWindowConfig; }

export interface AppConfiguration {
  app: {
    env: string;
    nodeEnv: string;
    apiBaseUrl: string;
    webBaseUrl: string;
    adminBaseUrl: string;
  };
  database: {
    url: string;
  };
  redis: {
    url: string;
  };
  session: {
    cookieName: string;
    cookiePath: string;
    cookieSameSite: SameSite;
    cookieSecure: boolean;
    cookieDomain?: string;
    customerIdleMs: number;
    customerAbsoluteMs: number;
    privilegedIdleMs: number;
    privilegedAbsoluteMs: number;
  };
  auth: {
    passwordHashMemoryKib: number;
    passwordHashIterations: number;
    passwordHashParallelism: number;
    verificationTokenTtlMs: number;
    passwordResetTokenTtlMs: number;
    maxFailedLogins: number;
    loginLockoutMs: number;
    maxFailedMfaAttempts: number;
    recoveryCodeCount: number;
    totpDigits: number;
    totpPeriodSeconds: number;
    totpDriftSteps: number;
    verificationResendPerHour: number;
    verificationResendPerDay: number;
    loginHistoryRetentionDays: number;
    auditRetentionDays: number;
    revokedSessionRetentionDays: number;
    phoneOtpTtlMs: number;
    phoneOtpMaxAttempts: number;
    deliveryMfaPolicy: MfaPolicySetting;
    /** Customer registration IP-only abuse limits (configurable, validated). */
    registrationRateLimit: RegistrationRateLimitConfig;
    /** Approved D4 limits for POST /api/v1/vendor/applications. */
    vendorApplicationRateLimit: VendorApplicationRateLimitConfig;
    /** Verification-email send limits (per account/email + IP + resend cooldown). */
    verificationEmailSend: { cooldownMs: number; perAccountPerHour: number; perAccountPerDay: number; perIpPerHour: number; perIpPerDay: number; };
  };
  token: {
    hashPepper: string;
    mfaEncryptionKey: Buffer;
    mfaEncryptionKeyId: string;
    mfaEncryptionKeyVersion: number;
  };
  notification: {
    emailProvider: string;
    smsProvider: string;
    emailFromAddress: string;
    emailFromName: string;
  };
}

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const MINUTE = 60 * 1000;

function required(name: string): string {
  const value = process.env[name];
  if (!value || value.trim().length === 0) {
    throw new Error(`${name} is required`);
  }
  return value;
}

function optional(name: string, fallback: string): string {
  return process.env[name] ?? fallback;
}

function integer(name: string, fallback: number, minimum: number): number {
  const raw = optional(name, String(fallback));
  const value = Number(raw);
  if (!Number.isInteger(value) || value < minimum) {
    throw new Error(`${name} must be an integer greater than or equal to ${minimum}`);
  }
  return value;
}

function boolean(name: string, fallback: boolean): boolean {
  const raw = optional(name, String(fallback)).toLowerCase();
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  throw new Error(`${name} must be true or false`);
}

function cookieSecure(): boolean {
  const productionEnvironments = new Set(['production', 'prod', 'staging', 'stage']);
  const appEnv = optional('APP_ENV', 'local').toLowerCase();
  const nodeEnv = optional('NODE_ENV', 'development').toLowerCase();
  const productionLike = productionEnvironments.has(appEnv) || productionEnvironments.has(nodeEnv);
  const configured = process.env.SESSION_COOKIE_SECURE;
  const allowInsecureLocal = boolean('ALLOW_INSECURE_LOCAL_COOKIES', false);

  if (configured === undefined) return true;

  const value = configured.toLowerCase();
  if (value === 'true') return true;
  if (value === 'false') {
    if (productionLike || !allowInsecureLocal) {
      throw new Error(
        'SESSION_COOKIE_SECURE=false requires a non-production environment and ALLOW_INSECURE_LOCAL_COOKIES=true'
      );
    }
    return false;
  }
  throw new Error('SESSION_COOKIE_SECURE must be true or false');
}

function sameSite(name: string, fallback: SameSite): SameSite {
  const value = optional(name, fallback).toLowerCase();
  if (value === 'lax' || value === 'strict' || value === 'none') return value;
  throw new Error(`${name} must be lax, strict, or none`);
}

function mfaPolicy(name: string, fallback: MfaPolicySetting): MfaPolicySetting {
  const value = optional(name, fallback).toUpperCase();
  if (value === 'OPTIONAL' || value === 'REQUIRED' || value === 'CONFIGURABLE' || value === 'DISABLED') {
    return value;
  }
  throw new Error(`${name} must be OPTIONAL, REQUIRED, CONFIGURABLE, or DISABLED`);
}

export const loadConfiguration: ConfigFactory<AppConfiguration> = () => {
  const hashPepper = required('TOKEN_HASH_PEPPER');
  if (hashPepper.length < 32) {
    throw new Error('TOKEN_HASH_PEPPER must be at least 32 characters');
  }

  const mfaEncryptionKeyBase64 = required('MFA_ENCRYPTION_KEY');
  const mfaEncryptionKey = Buffer.from(mfaEncryptionKeyBase64, 'base64');
  if (mfaEncryptionKey.length !== 32) {
    throw new Error('MFA_ENCRYPTION_KEY must be base64-encoded 32 bytes');
  }

  return {
    app: {
      env: optional('APP_ENV', 'local'),
      nodeEnv: optional('NODE_ENV', 'development'),
      apiBaseUrl: optional('API_BASE_URL', 'http://localhost:3000'),
      webBaseUrl: optional('WEB_BASE_URL', 'http://localhost:3000'),
      adminBaseUrl: optional('ADMIN_BASE_URL', 'http://localhost:3001')
    },
    database: {
      url: required('DATABASE_URL')
    },
    redis: {
      url: required('REDIS_URL')
    },
    session: {
      cookieName: optional('SESSION_COOKIE_NAME', 'tradeorbit_session'),
      cookiePath: optional('SESSION_COOKIE_PATH', '/'),
      cookieSameSite: sameSite('SESSION_COOKIE_SAME_SITE', 'lax'),
      cookieSecure: cookieSecure(),
      cookieDomain: process.env.SESSION_COOKIE_DOMAIN || undefined,
      customerIdleMs: integer('AUTH_CUSTOMER_SESSION_IDLE_TTL_HOURS', 12, 1) * HOUR,
      customerAbsoluteMs: integer('AUTH_CUSTOMER_SESSION_ABSOLUTE_TTL_DAYS', 30, 1) * DAY,
      privilegedIdleMs: integer('AUTH_PRIVILEGED_SESSION_IDLE_TTL_MINUTES', 30, 1) * MINUTE,
      privilegedAbsoluteMs: integer('AUTH_PRIVILEGED_SESSION_ABSOLUTE_TTL_HOURS', 8, 1) * HOUR
    },
    auth: {
      passwordHashMemoryKib: integer('AUTH_PASSWORD_HASH_MEMORY_KIB', 19456, 8192),
      passwordHashIterations: integer('AUTH_PASSWORD_HASH_ITERATIONS', 2, 1),
      passwordHashParallelism: integer('AUTH_PASSWORD_HASH_PARALLELISM', 1, 1),
      verificationTokenTtlMs: integer('AUTH_VERIFICATION_TOKEN_TTL_HOURS', 24, 1) * HOUR,
      passwordResetTokenTtlMs: integer('AUTH_PASSWORD_RESET_TOKEN_TTL_HOURS', 1, 1) * HOUR,
      maxFailedLogins: integer('AUTH_MAX_FAILED_LOGINS', 5, 1),
      loginLockoutMs: integer('AUTH_LOGIN_LOCKOUT_MINUTES', 15, 1) * MINUTE,
      maxFailedMfaAttempts: integer('AUTH_MAX_FAILED_MFA_ATTEMPTS', 5, 1),
      recoveryCodeCount: integer('AUTH_RECOVERY_CODE_COUNT', 10, 1),
      totpDigits: integer('AUTH_TOTP_DIGITS', 6, 6),
      totpPeriodSeconds: integer('AUTH_TOTP_PERIOD_SECONDS', 30, 30),
      totpDriftSteps: integer('AUTH_TOTP_DRIFT_STEPS', 1, 0),
      verificationResendPerHour: integer('AUTH_VERIFICATION_RESEND_PER_HOUR', 1, 1),
      verificationResendPerDay: integer('AUTH_VERIFICATION_RESEND_PER_DAY', 3, 1),
      loginHistoryRetentionDays: integer('AUTH_LOGIN_HISTORY_RETENTION_DAYS', 90, 1),
      auditRetentionDays: integer('AUTH_AUDIT_EVENT_RETENTION_DAYS', 365, 1),
      revokedSessionRetentionDays: integer('AUTH_REVOKED_SESSION_RETENTION_DAYS', 90, 1),
      phoneOtpTtlMs: integer('AUTH_PHONE_OTP_TTL_MINUTES', 10, 1) * MINUTE,
      phoneOtpMaxAttempts: integer('AUTH_PHONE_OTP_MAX_ATTEMPTS', 5, 1),
      deliveryMfaPolicy: mfaPolicy('AUTH_DELIVERY_MFA_POLICY', 'OPTIONAL'),
      // Customer registration: IP-only abuse limits (no email-based account-creation limiter). Redis fails closed.
      registrationRateLimit: {
        ipBurst: { limit: integer('AUTH_REGISTRATION_IP_BURST_LIMIT', 10, 1), windowMs: integer('AUTH_REGISTRATION_IP_BURST_WINDOW_MS', 10 * MINUTE, 1000) },
        ipDaily: { limit: integer('AUTH_REGISTRATION_IP_DAILY_LIMIT', 100, 1), windowMs: integer('AUTH_REGISTRATION_IP_DAILY_WINDOW_MS', DAY, 1000) }
      },
      vendorApplicationRateLimit: {
        emailPerHour: { limit: integer('AUTH_VENDOR_APPLICATION_EMAIL_LIMIT_PER_HOUR', 2, 1), windowMs: integer('AUTH_VENDOR_APPLICATION_EMAIL_WINDOW_HOUR_MS', HOUR, 1000) },
        emailPerDay: { limit: integer('AUTH_VENDOR_APPLICATION_EMAIL_LIMIT_PER_DAY', 5, 1), windowMs: integer('AUTH_VENDOR_APPLICATION_EMAIL_WINDOW_DAY_MS', DAY, 1000) },
        ipBurst: { limit: integer('AUTH_VENDOR_APPLICATION_IP_BURST_LIMIT', 5, 1), windowMs: integer('AUTH_VENDOR_APPLICATION_IP_BURST_WINDOW_MS', 10 * MINUTE, 1000) },
        ipDaily: { limit: integer('AUTH_VENDOR_APPLICATION_IP_DAILY_LIMIT', 20, 1), windowMs: integer('AUTH_VENDOR_APPLICATION_IP_DAILY_WINDOW_MS', DAY, 1000) }
      },
      verificationEmailSend: {
        cooldownMs: integer('AUTH_VERIFICATION_EMAIL_COOLDOWN_MS', 60 * 1000, 1000),
        perAccountPerHour: integer('AUTH_VERIFICATION_EMAIL_ACCOUNT_LIMIT_PER_HOUR', 2, 1),
        perAccountPerDay: integer('AUTH_VERIFICATION_EMAIL_ACCOUNT_LIMIT_PER_DAY', 5, 1),
        perIpPerHour: integer('AUTH_VERIFICATION_EMAIL_IP_LIMIT_PER_HOUR', 10, 1),
        perIpPerDay: integer('AUTH_VERIFICATION_EMAIL_IP_LIMIT_PER_DAY', 30, 1)
      }
    },
    token: {
      hashPepper,
      mfaEncryptionKey,
      mfaEncryptionKeyId: required('MFA_ENCRYPTION_KEY_ID'),
      mfaEncryptionKeyVersion: 1
    },
    notification: {
      emailProvider: optional('EMAIL_PROVIDER', ''),
      smsProvider: optional('SMS_PROVIDER', ''),
      emailFromAddress: optional('EMAIL_FROM_ADDRESS', ''),
      emailFromName: optional('EMAIL_FROM_NAME', 'TradeOrbit')
    }
  };
};
