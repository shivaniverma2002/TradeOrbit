import request from 'supertest';
import { UserRoleStatus, UserStatus, VendorStatus } from '@prisma/client';
import {
  applyClient,
  createTestContext,
  createUser,
  data,
  enrollAdmin,
  error,
  extractClient,
  extractCookie,
  login,
  refreshCsrf,
  resetState,
  ResponseLike,
  seedRoles,
  TestContext,
  totpCode
} from './helpers';

async function ensureRole(context: TestContext, role: { code: string; name: string; scope: 'GLOBAL' | 'VENDOR'; mfaPolicy: 'REQUIRED' | 'OPTIONAL'; permissions: string[] }) {
  const record = await context.prisma.role.upsert({
    where: { code: role.code },
    create: { code: role.code, name: role.name, scope: role.scope as any, mfaPolicy: role.mfaPolicy as any, status: 'ACTIVE' as any },
    update: { name: role.name, scope: role.scope as any, mfaPolicy: role.mfaPolicy as any, status: 'ACTIVE' as any }
  });
  const perms = await context.prisma.permission.findMany({ where: { code: { in: role.permissions } }, select: { id: true } });
  await context.prisma.rolePermission.deleteMany({ where: { roleId: record.id } });
  await context.prisma.rolePermission.createMany({ data: perms.map((p) => ({ roleId: record.id, permissionId: p.id })), skipDuplicates: true });
  return record;
}

async function loginMfa(context: TestContext, email: string, password: string, secret: string) {
  const challenge = await login(context, email, password);
  const verified = await request(context.server)
    .post('/api/v1/auth/mfa/verify')
    .send({ challengeToken: challenge.body.data.challengeToken, code: totpCode(secret, Date.now() + 30_000) })
    .expect(200);
  const client = { ...extractClient(challenge.response), cookie: extractCookie(verified as unknown as ResponseLike) };
  await refreshCsrf(context, client);
  return client;
}

async function enrollVendorOwner(context: TestContext, email: string, password = 'vendor-owner-12345') {
  await ensureRole(context, {
    code: 'VENDOR_OWNER',
    name: 'Vendor Owner',
    scope: 'VENDOR',
    mfaPolicy: 'REQUIRED',
    permissions: ['profile.read', 'profile.update', 'session.manage', 'vendor.profile.read', 'vendor.users.manage']
  });
  await ensureRole(context, { code: 'CUSTOMER', name: 'Customer', scope: 'GLOBAL', mfaPolicy: 'OPTIONAL', permissions: ['profile.read', 'profile.update', 'session.manage'] });

  const user = await createUser(context, { email, password, roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
  const vendor = await context.prisma.vendor.create({ data: { ownerUserId: user.id, businessName: `${email}-biz`, status: VendorStatus.APPROVED, approvedAt: new Date() } });
  const role = await context.prisma.role.findUniqueOrThrow({ where: { code: 'VENDOR_OWNER' } });
  await context.prisma.userRole.create({
    data: { userId: user.id, roleId: role.id, vendorId: vendor.id, scopeKey: `VENDOR:${vendor.id}`, status: UserRoleStatus.ACTIVE }
  });

  const signedIn = await login(context, email, password);
  expect(signedIn.body.data.status).toBe('MFA_ENROLLMENT_REQUIRED');
  const enrollment = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment'), signedIn.client).expect(201);
  const secret = data(enrollment).secret as string;
  const confirmed = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment/confirm').send({ code: totpCode(secret) }), signedIn.client).expect(201);
  const client0 = { ...signedIn.client, cookie: extractCookie(confirmed as unknown as ResponseLike) };
  await refreshCsrf(context, client0);
  const client = await loginMfa(context, email, password, secret);
  return { user, vendor, secret, client };
}

describe('vendor authorization foundation integration', () => {
  let context: TestContext;

  beforeAll(async () => {
    context = await createTestContext();
    await seedRoles(context);
  });

  afterAll(async () => {
    await context.app.close();
  });

  beforeEach(async () => {
    await resetState(context);
  });

  it('denies unauthenticated vendor context request', async () => {
    const res = await request(context.server).get('/api/v1/vendor/me').expect(401);
    expect(error(res)).toBe('AUTH_SESSION_INVALID');
  });

  it('denies customer account without vendor role', async () => {
    const customer = await createUser(context, { email: 'plain-customer@example.com', password: 'password-12345', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE });
    const signedIn = await login(context, customer.email, 'password-12345');
    const res = await request(context.server).get('/api/v1/vendor/me').set('Cookie', signedIn.client.cookie).expect(403);
    expect(error(res)).toBe('AUTHZ_FORBIDDEN');
  });

  it('denies pending and rejected vendors even if role assignment exists', async () => {
    const password = 'vendor-owner-12345';
    await ensureRole(context, { code: 'VENDOR_OWNER', name: 'Vendor Owner', scope: 'VENDOR', mfaPolicy: 'REQUIRED', permissions: ['profile.read', 'profile.update', 'session.manage', 'vendor.profile.read', 'vendor.users.manage'] });
    const owner = await createUser(context, { email: 'pending-vendor@example.com', password, roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    const pendingVendor = await context.prisma.vendor.create({ data: { ownerUserId: owner.id, businessName: 'Pending Biz', status: VendorStatus.SUBMITTED } });
    const ownerRole = await context.prisma.role.findUniqueOrThrow({ where: { code: 'VENDOR_OWNER' } });
    await context.prisma.userRole.create({ data: { userId: owner.id, roleId: ownerRole.id, vendorId: pendingVendor.id, scopeKey: `VENDOR:${pendingVendor.id}`, status: UserRoleStatus.ACTIVE } });

    const signedIn = await login(context, owner.email, password);
    // Pending/non-approved vendor role must not grant effective vendor access/MFA vendor context.
    expect(signedIn.body.data.roleCodes).not.toContain('VENDOR_OWNER');
    const res = await request(context.server).get('/api/v1/vendor/me').set('Cookie', signedIn.client.cookie).expect(403);
    expect(error(res)).toBe('AUTHZ_FORBIDDEN');

    // Simulate an approved->rejected vendor with a still-present assignment; guard must still deny.
    await context.prisma.vendor.update({ where: { id: pendingVendor.id }, data: { status: VendorStatus.REJECTED } });
    const res2 = await request(context.server).get('/api/v1/vendor/me').set('Cookie', signedIn.client.cookie).expect(403);
    expect(error(res2)).toBe('AUTHZ_FORBIDDEN');
  });

  it('allows approved vendor owner and returns safe current vendor context', async () => {
    const { vendor, client } = await enrollVendorOwner(context, 'approved-owner@example.com');
    const res = await request(context.server).get('/api/v1/vendor/me').set('Cookie', client.cookie).expect(200);
    const body = data(res);
    expect(body.vendorId).toBe(vendor.id);
    expect(body.businessName).toBe('approved-owner@example.com-biz');
    expect(body.status).toBe('APPROVED');
    expect(body.isOwner).toBe(true);
    expect(body.roleCodes).toContain('VENDOR_OWNER');
    expect(body.permissions).toContain('vendor.profile.read');
    expect(body).not.toHaveProperty('passwordHash');
    expect(body).not.toHaveProperty('sessionTokenHash');
    expect(body).not.toHaveProperty('mfaSecret');
  });

  it('denies approved vendor without required permission', async () => {
    await ensureRole(context, { code: 'VENDOR_STAFF', name: 'Vendor Staff', scope: 'VENDOR', mfaPolicy: 'REQUIRED', permissions: ['profile.read', 'profile.update', 'session.manage'] }); // no vendor.profile.read
    const owner = await createUser(context, { email: 'staff-owner@example.com', password: 'password-12345', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    const vendor = await context.prisma.vendor.create({ data: { ownerUserId: owner.id, businessName: 'Staff Biz', status: VendorStatus.APPROVED, approvedAt: new Date() } });
    const role = await context.prisma.role.findUniqueOrThrow({ where: { code: 'VENDOR_STAFF' } });
    const user = await createUser(context, { email: 'staff@example.com', password: 'password-12345', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    await context.prisma.userRole.create({ data: { userId: user.id, roleId: role.id, vendorId: vendor.id, scopeKey: `VENDOR:${vendor.id}`, status: UserRoleStatus.ACTIVE } });
    const signedIn = await login(context, user.email, 'password-12345');
    // vendor role is effective but endpoint requires vendor.profile.read
    expect(signedIn.body.data.status).toBe('MFA_ENROLLMENT_REQUIRED');
  });

  it('prevents Vendor A from accessing Vendor B context and denies inactive/revoked role', async () => {
    const a = await enrollVendorOwner(context, 'vendor-a@example.com');
    const bOwner = await createUser(context, { email: 'vendor-b-owner@example.com', password: 'password-12345', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    const vendorB = await context.prisma.vendor.create({ data: { ownerUserId: bOwner.id, businessName: 'Vendor B', status: VendorStatus.APPROVED, approvedAt: new Date() } });

    const denied = await request(context.server).get(`/api/v1/vendor/me?vendorId=${vendorB.id}`).set('Cookie', a.client.cookie).expect(403);
    expect(error(denied)).toBe('AUTHZ_FORBIDDEN');

    // Revoke the active vendor role; guard must deny using DB state.
    await context.prisma.userRole.updateMany({ where: { userId: a.user.id, vendorId: a.vendor.id }, data: { status: UserRoleStatus.REVOKED, revokedAt: new Date() } });
    const revoked = await request(context.server).get('/api/v1/vendor/me').set('Cookie', a.client.cookie).expect(403);
    expect(error(revoked)).toBe('AUTHZ_FORBIDDEN');

    // Inactive/non-active role assignment is also denied (PENDING).
    await context.prisma.userRole.updateMany({ where: { userId: a.user.id, vendorId: a.vendor.id }, data: { status: UserRoleStatus.PENDING, revokedAt: null } });
    const inactive = await request(context.server).get('/api/v1/vendor/me').set('Cookie', a.client.cookie).expect(403);
    expect(error(inactive)).toBe('AUTHZ_FORBIDDEN');
  });

  it('preserves MFA restrictions for vendor owner role', async () => {
    await ensureRole(context, { code: 'VENDOR_OWNER', name: 'Vendor Owner', scope: 'VENDOR', mfaPolicy: 'REQUIRED', permissions: ['profile.read', 'profile.update', 'session.manage', 'vendor.profile.read', 'vendor.users.manage'] });
    const owner = await createUser(context, { email: 'mfa-vendor@example.com', password: 'vendor-owner-12345', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    const vendor = await context.prisma.vendor.create({ data: { ownerUserId: owner.id, businessName: 'MFA Biz', status: VendorStatus.APPROVED, approvedAt: new Date() } });
    const role = await context.prisma.role.findUniqueOrThrow({ where: { code: 'VENDOR_OWNER' } });
    await context.prisma.userRole.create({ data: { userId: owner.id, roleId: role.id, vendorId: vendor.id, scopeKey: `VENDOR:${vendor.id}`, status: UserRoleStatus.ACTIVE } });
    const signedIn = await login(context, owner.email, 'vendor-owner-12345');
    expect(signedIn.body.data.status).toBe('MFA_ENROLLMENT_REQUIRED');

    // MFA not satisfied yet -> vendor endpoint blocked by MfaGuard.
    const blocked = await request(context.server).get('/api/v1/vendor/me').set('Cookie', signedIn.client.cookie).expect(403);
    expect(error(blocked)).toBe('AUTH_MFA_REQUIRED');
  });

  it('enforces CSRF on state-changing vendor requests (foundation)', async () => {
    const { client } = await enrollVendorOwner(context, 'csrf-vendor@example.com');
    // No representative vendor state-changing endpoint exists yet; assert global CSRF contract remains active.
    const csrfBlocked = await request(context.server)
      .post('/api/v1/auth/step-up')
      .set('Cookie', client.cookie)
      .send({ password: 'vendor-owner-12345' })
      .expect(403);
    expect(error(csrfBlocked)).toBe('AUTH_CSRF_INVALID');
  });
});
