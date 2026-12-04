import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { MfaPolicy, RoleScope, RoleStatus, UserStatus } from '@prisma/client';
import cookieParser from 'cookie-parser';
import { Server } from 'http';
import { generateSync } from 'otplib';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { VerificationService } from '../src/auth/verification.service';
import { CryptoService } from '../src/common/services/crypto.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { RedisService } from '../src/redis/redis.service';

export interface TestContext {
  app: INestApplication;
  server: Server;
  prisma: PrismaService;
  redis: RedisService;
  crypto: CryptoService;
}

export interface AuthClient {
  cookie: string;
  csrfToken: string;
}

export interface ResponseLike {
  headers: Record<string, string | string[] | undefined>;
  body: Record<string, unknown>;
}

const permissions = [
  ['profile.read', 'profile', 'read'],
  ['profile.update', 'profile', 'update'],
  ['session.manage', 'session', 'manage'],
  ['vendor.profile.read', 'vendor', 'read'],
  ['vendor.users.manage', 'vendor', 'manage'],
  ['admin.users.read', 'admin', 'read'],
  ['admin.users.manage', 'admin', 'manage'],
  ['admin.roles.manage', 'admin', 'manage'],
  ['admin.sessions.revoke', 'admin', 'manage'],
  ['admin.audit.read', 'admin', 'read'],
  ['admin.vendors.approve', 'admin', 'approve'],
  ['operations.warehouse.manage', 'operations', 'manage'],
  ['operations.delivery.manage', 'operations', 'manage'],
  ['finance.manage', 'finance', 'manage']
] as const;

const roles = [
  {
    code: 'CUSTOMER',
    name: 'Customer',
    scope: RoleScope.GLOBAL,
    mfaPolicy: MfaPolicy.OPTIONAL,
    permissions: ['profile.read', 'profile.update', 'session.manage']
  },
  {
    code: 'VENDOR_OWNER',
    name: 'Vendor Owner',
    scope: RoleScope.VENDOR,
    mfaPolicy: MfaPolicy.REQUIRED,
    permissions: ['profile.read', 'profile.update', 'session.manage', 'vendor.profile.read', 'vendor.users.manage']
  },
  {
    code: 'MARKETPLACE_ADMIN',
    name: 'Marketplace Administrator',
    scope: RoleScope.GLOBAL,
    mfaPolicy: MfaPolicy.REQUIRED,
    permissions: [
      'profile.read',
      'profile.update',
      'session.manage',
      'admin.users.read',
      'admin.users.manage',
      'admin.roles.manage',
      'admin.sessions.revoke',
      'admin.audit.read',
      'admin.vendors.approve'
    ]
  },
  {
    code: 'SUPER_ADMIN',
    name: 'Super Administrator',
    scope: RoleScope.GLOBAL,
    mfaPolicy: MfaPolicy.REQUIRED,
    permissions: permissions.map(([code]) => code)
  }
];

/**
 * Creates an initialized Nest application and returns commonly used test services.
 *
 * Important input:
 * - None. Uses AppModule and environment configured by test/setup-env.ts.
 *
 * Step by step:
 * 1. Build a Nest testing module from AppModule.
 * 2. Create and configure the Nest app with the same global prefix/pipes used by tests.
 * 3. Initialize the app so DI, guards, Prisma, and Redis connections are ready.
 * 4. Resolve Prisma, Redis, and Crypto services from the initialized app.
 *
 * Expected output:
 * - A TestContext with app/server/prisma/redis/crypto for integration tests.
 *
 * Errors/limitations/side effects:
 * - Connects to configured DB/Redis; throws if configuration or connectivity is invalid.
 * - Caller must close the app to release resources.
 */
export async function createTestContext(): Promise<TestContext> {
  // Build the full application module so tests exercise real wiring.
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();
  // Match production-like API prefix and validation behavior.
  app.setGlobalPrefix('api/v1');
  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      forbidUnknownValues: true,
      transform: true,
      transformOptions: { enableImplicitConversion: false }
    })
  );
  // Initialize connections and lifecycle hooks before returning context.
  await app.init();

  return {
    app,
    server: app.getHttpServer() as Server,
    prisma: app.get(PrismaService),
    redis: app.get(RedisService),
    crypto: app.get(CryptoService)
  };
}

/**
 * Verifies the configured PostgreSQL database is the expected isolated test database.
 *
 * Important input:
 * - context: TestContext with an initialized Prisma client.
 * - expectedDatabase: Database name that must be selected (defaults to tradeorbit_test).
 *
 * Step by step:
 * 1. Query PostgreSQL for the current database name.
 * 2. Compare it to the expected isolated test database name.
 * 3. Throw if the names do not match.
 *
 * Expected output:
 * - Resolves with the current database name when safe.
 *
 * Errors/limitations/side effects:
 * - Throws Error when connected to an unexpected database to prevent destructive resets.
 * - Read-only query; no schema/data changes.
 */
export async function assertIsolatedTestDatabase(
  context: TestContext,
  expectedDatabase = 'tradeorbit_test'
): Promise<string> {
  // Read the actual DB selected by Prisma connection, not just the configured URL string.
  const rows = await context.prisma.$queryRawUnsafe<Array<{ current_database: string }>>(
    'SELECT current_database() AS current_database'
  );
  const currentDatabase = rows[0]?.current_database;
  // Fail closed before any destructive test reset if DB is unexpected.
  if (currentDatabase !== expectedDatabase) {
    throw new Error(`Refusing test reset: expected database "${expectedDatabase}" but connected to "${String(currentDatabase)}".`);
  }
  return currentDatabase;
}

/**
 * Verifies Redis is using an isolated non-development logical database index.
 *
 * Important input:
 * - context: TestContext with initialized Redis client.
 * - disallowedDbIndexes: DB indexes that must never be flushed by tests (defaults to [0]).
 *
 * Step by step:
 * 1. Read the Redis client's selected DB index from connection options.
 * 2. Reject disallowed indexes, especially dev DB 0.
 * 3. Execute a Redis PING as a non-destructive connectivity check.
 *
 * Expected output:
 * - Resolves with the selected Redis DB index when safe.
 *
 * Errors/limitations/side effects:
 * - Throws Error when Redis points at a disallowed DB index.
 * - Performs a PING command; does not modify Redis data.
 */
export async function assertIsolatedRedisDatabase(context: TestContext, disallowedDbIndexes = [0]): Promise<number> {
  // Use the client's actual selected DB index to avoid trusting only the configured URL.
  const dbIndex = Number((context.redis.client.options as { db?: number }).db ?? 0);
  // Fail closed if tests would target development Redis DB.
  if (disallowedDbIndexes.includes(dbIndex)) {
    throw new Error(`Refusing test reset: Redis DB index ${dbIndex} is not allowed for integration tests.`);
  }
  // Confirm connectivity before test setup/reset.
  const pong = await context.redis.client.ping();
  if (pong !== 'PONG') {
    throw new Error(`Refusing test reset: Redis PING failed for DB index ${dbIndex}.`);
  }
  return dbIndex;
}

/**
 * Resets database and Redis state for integration tests after safety checks pass.
 *
 * Important input:
 * - context: TestContext connected to test infrastructure.
 *
 * Step by step:
 * 1. Verify Prisma is connected to the isolated test database.
 * 2. Verify Redis is connected to an allowed isolated Redis DB index.
 * 3. Truncate test tables in the verified test database.
 * 4. Flush only the verified Redis DB index.
 *
 * Expected output:
 * - Resolves when test state has been reset.
 *
 * Errors/limitations/side effects:
 * - Destructive to the verified test DB/Redis DB only; throws before reset if isolation checks fail.
 * - Never intended for dev/prod databases.
 */
export async function resetState(context: TestContext): Promise<void> {
  // Guard against accidental destructive operations on the wrong database.
  await assertIsolatedTestDatabase(context);
  // Guard against flushing development Redis DB 0.
  await assertIsolatedRedisDatabase(context);
  // Reset only verified test database tables used by integration tests.
  await context.prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "UserRole", "Session", "AuditLog", "LoginHistory", "Device", "VerificationToken", "ConsentRecord", "MfaRecoveryCode", "MfaEnrollment", "VendorApplication", "Vendor", "User" RESTART IDENTITY CASCADE'
  );
  // Flush only the verified Redis logical DB selected by the client.
  await context.redis.client.flushdb();
}

export async function seedRoles(context: TestContext): Promise<void> {
  for (const [code, resource, action] of permissions) {
    await context.prisma.permission.upsert({
      where: { code },
      create: { code, resource, action },
      update: { resource, action }
    });
  }

  for (const role of roles) {
    const record = await context.prisma.role.upsert({
      where: { code: role.code },
      create: {
        code: role.code,
        name: role.name,
        scope: role.scope,
        mfaPolicy: role.mfaPolicy,
        status: RoleStatus.ACTIVE
      },
      update: {
        name: role.name,
        scope: role.scope,
        mfaPolicy: role.mfaPolicy,
        status: RoleStatus.ACTIVE
      }
    });
    await context.prisma.rolePermission.deleteMany({ where: { roleId: record.id } });
    const permissionRecords = await context.prisma.permission.findMany({
      where: { code: { in: [...role.permissions] } },
      select: { id: true }
    });
    await context.prisma.rolePermission.createMany({
      data: permissionRecords.map((permission) => ({ roleId: record.id, permissionId: permission.id })),
      skipDuplicates: true
    });
  }
}

export async function createUser(
  context: TestContext,
  options: {
    email: string;
    password: string;
    roleCodes?: string[];
    status?: UserStatus;
    verified?: boolean;
    phone?: string;
  }
): Promise<{ id: string; email: string }> {
  const roleCodes = options.roleCodes ?? ['CUSTOMER'];
  const roleRecords = await context.prisma.role.findMany({ where: { code: { in: roleCodes } } });
  const user = await context.prisma.user.create({
    data: {
      email: options.email,
      emailNormalized: options.email.toLowerCase(),
      phone: options.phone,
      firstName: 'Test',
      lastName: 'User',
      passwordHash: await context.crypto.hashPassword(options.password),
      status: options.status ?? UserStatus.ACTIVE,
      emailVerifiedAt: options.verified === false ? null : new Date(),
      userRoles: {
        create: roleRecords.map((role) => ({ roleId: role.id, status: 'ACTIVE', scopeKey: 'GLOBAL' }))
      }
    }
  });
  return { id: user.id, email: user.email };
}

export async function login(
  context: TestContext,
  identifier: string,
  password: string,
  expectedStatus = 200
): Promise<{ client: AuthClient; body: Record<string, any>; response: ResponseLike }> {
  const response = await request(context.server)
    .post('/api/v1/auth/login')
    .send({ identifier, password })
    .expect(expectedStatus);
  return {
    client: extractClient(response as unknown as ResponseLike),
    body: response.body,
    response: response as unknown as ResponseLike
  };
}

export function extractClient(response: ResponseLike): AuthClient {
  return {
    cookie: extractCookie(response),
    csrfToken: String((response.body.data as Record<string, unknown> | undefined)?.csrfToken ?? '')
  };
}

export function extractCookie(response: ResponseLike): string {
  const raw = response.headers['set-cookie'];
  const values = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return values.map((value) => value.split(';')[0] ?? '').join('; ');
}

export async function refreshCsrf(context: TestContext, client: AuthClient): Promise<void> {
  const response = await request(context.server).get('/api/v1/auth/csrf').set('Cookie', client.cookie).expect(200);
  client.csrfToken = data(response).csrfToken;
}

export function applyClient<T extends { set: (name: string, value: string) => T }>(call: T, client: AuthClient): T {
  return call.set('Cookie', client.cookie).set('x-csrf-token', client.csrfToken);
}

export function data(response: { body: { data?: unknown } }): any {
  return response.body.data;
}

export function error(response: { body: Record<string, any> }): string | undefined {
  return response.body.error?.code;
}

export async function issueEmailVerification(context: TestContext, userId: string, email: string): Promise<string> {
  return context.app.get(VerificationService).issueEmailVerification(userId, email);
}

export function totpCode(secret: string, epoch = Date.now()): string {
  return generateSync({ secret, digits: 6, period: 30, epoch: Math.floor(epoch / 1000) });
}

export interface EnrolledAdmin {
  user: { id: string; email: string };
  secret: string;
  recoveryCodes: string[];
  client: AuthClient;
}

export async function enrollAdmin(context: TestContext, email = 'mfa-admin@example.com'): Promise<EnrolledAdmin> {
  const user = await createUser(context, {
    email,
    password: 'admin-password-123',
    roleCodes: ['MARKETPLACE_ADMIN']
  });
  const signedIn = await login(context, user.email, 'admin-password-123');
  expect(signedIn.body.data.status).toBe('MFA_ENROLLMENT_REQUIRED');

  const enrollment = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment'), signedIn.client).expect(201);
  const secret = data(enrollment).secret as string;
  expect(data(enrollment).otpauthUri).toContain('otpauth://totp/');

  const confirmed = await applyClient(
    request(context.server).post('/api/v1/auth/mfa/enrollment/confirm').send({ code: totpCode(secret) }),
    signedIn.client
  ).expect(201);
  const client = { ...signedIn.client, cookie: extractCookie(confirmed as unknown as ResponseLike) };
  await refreshCsrf(context, client);

  return { user, secret, recoveryCodes: data(confirmed).recoveryCodes as string[], client };
}
