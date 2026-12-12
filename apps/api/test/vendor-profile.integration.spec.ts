import request from 'supertest';
import { UserRoleStatus, UserStatus, VendorStatus } from '@prisma/client';
import {
  applyClient,
  createTestContext,
  createUser,
  data,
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
    permissions: ['profile.read', 'profile.update', 'session.manage', 'vendor.profile.read', 'vendor.profile.manage', 'vendor.users.manage']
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

async function enrollVendorStaffReadOnly(context: TestContext, ownerVendorId: string, email: string, password = 'password-12345') {
  await ensureRole(context, { code: 'VENDOR_STAFF', name: 'Vendor Staff', scope: 'VENDOR', mfaPolicy: 'REQUIRED', permissions: ['profile.read', 'profile.update', 'session.manage', 'vendor.profile.read'] }); // no vendor.profile.manage
  const role = await context.prisma.role.findUniqueOrThrow({ where: { code: 'VENDOR_STAFF' } });
  const user = await createUser(context, { email, password, roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
  await context.prisma.userRole.create({ data: { userId: user.id, roleId: role.id, vendorId: ownerVendorId, scopeKey: `VENDOR:${ownerVendorId}`, status: UserRoleStatus.ACTIVE } });
  const signedIn = await login(context, email, password);
  const enrollment = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment'), signedIn.client).expect(201);
  const secret = data(enrollment).secret as string;
  const confirmed = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment/confirm').send({ code: totpCode(secret) }), signedIn.client).expect(201);
  const client = { ...signedIn.client, cookie: extractCookie(confirmed as unknown as ResponseLike) };
  await refreshCsrf(context, client);
  const mfaClient = await loginMfa(context, email, password, secret);
  return { user, client: mfaClient };
}

describe('vendor profile integration', () => {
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

  it('allows approved vendor to read own profile', async () => {
    const { vendor, client } = await enrollVendorOwner(context, 'profile-owner@example.com');
    const res = await request(context.server).get('/api/v1/vendor/profile').set('Cookie', client.cookie).expect(200);
    const body = data(res);
    expect(body.vendorId).toBe(vendor.id);
    expect(body.businessName).toBe('profile-owner@example.com-biz');
    expect(body.status).toBe('APPROVED');
    expect(body.isOwner).toBe(true);
    expect(body).not.toHaveProperty('passwordHash');
  });

  it('returns schema-backed completion without inventing KYC fields', async () => {
    const { client } = await enrollVendorOwner(context, 'profile-complete@example.com');
    const res = await request(context.server).get('/api/v1/vendor/profile/completion').set('Cookie', client.cookie).expect(200);
    const body = data(res);
    expect(body.completionPercent).toBe(100);
    expect(body.complete).toBe(true);
    expect(body.items.find((i: any) => i.key === 'businessName').status).toBe('COMPLETE');
    expect(body.items.find((i: any) => i.key === 'kycDocuments').status).toBe('NOT_IMPLEMENTED');
  });

  it('allows authorized vendor to update allowed fields and records audit', async () => {
    const { vendor, user, client } = await enrollVendorOwner(context, 'profile-update@example.com');
    const res = await applyClient(request(context.server).patch('/api/v1/vendor/profile').send({ businessName: 'Updated Biz Name' }), client).expect(200);
    const body = data(res);
    expect(body.vendorId).toBe(vendor.id);
    expect(body.businessName).toBe('Updated Biz Name');

    const stored = await context.prisma.vendor.findUniqueOrThrow({ where: { id: vendor.id } });
    expect(stored.businessName).toBe('Updated Biz Name');
    expect(stored.status).toBe(VendorStatus.APPROVED); // admin-controlled field unchanged
    expect(stored.ownerUserId).toBe(user.id);

    const audit = await context.prisma.auditLog.findFirst({ where: { action: 'VENDOR_PROFILE_UPDATED', targetId: vendor.id } });
    expect(audit?.outcome).toBe('SUCCESS');
    expect(audit?.actorUserId).toBe(user.id);
    expect(audit?.targetType).toBe('VENDOR');
  });

  it('rejects invalid DTO and unauthorized/admin-controlled fields', async () => {
    const { vendor, client } = await enrollVendorOwner(context, 'profile-invalid@example.com');

    const invalid = await applyClient(request(context.server).patch('/api/v1/vendor/profile').send({ businessName: '' }), client).expect(400);
    expect(error(invalid)).toBe('VALIDATION_FAILED');

    const unknownField = await applyClient(request(context.server).patch('/api/v1/vendor/profile').send({ businessName: 'Ok Name', status: 'APPROVED' }), client).expect(400);
    expect(error(unknownField)).toBe('VALIDATION_FAILED');

    const adminControlled = await applyClient(request(context.server).patch('/api/v1/vendor/profile').send({ businessName: 'Ok Name', ownerUserId: '11111111-1111-1111-1111-111111111111', approvedAt: new Date().toISOString() }), client).expect(400);
    expect(error(adminControlled)).toBe('VALIDATION_FAILED');

    const kycFields = await applyClient(request(context.server).patch('/api/v1/vendor/profile').send({ businessName: 'Ok Name', panVerificationStatus: 'VERIFIED', kycStatus: 'APPROVED', kycDocumentApproval: true, adminReviewDecision: 'APPROVED' }), client).expect(400);
    expect(error(kycFields)).toBe('VALIDATION_FAILED');

    const after = await context.prisma.vendor.findUniqueOrThrow({ where: { id: vendor.id } });
    expect(after.businessName).toBe('profile-invalid@example.com-biz');
    expect(after.status).toBe(VendorStatus.APPROVED);
  });

  it('denies unauthenticated, customer, and pending/rejected vendor access', async () => {
    const unauth = await request(context.server).get('/api/v1/vendor/profile').expect(401);
    expect(error(unauth)).toBe('AUTH_SESSION_INVALID');

    const customer = await createUser(context, { email: 'plain-customer2@example.com', password: 'password-12345', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE });
    const signedIn = await login(context, customer.email, 'password-12345');
    const cust = await request(context.server).get('/api/v1/vendor/profile').set('Cookie', signedIn.client.cookie).expect(403);
    expect(error(cust)).toBe('AUTHZ_FORBIDDEN');

    await ensureRole(context, { code: 'VENDOR_OWNER', name: 'Vendor Owner', scope: 'VENDOR', mfaPolicy: 'REQUIRED', permissions: ['profile.read', 'profile.update', 'session.manage', 'vendor.profile.read', 'vendor.profile.manage', 'vendor.users.manage'] });
    const owner = await createUser(context, { email: 'pending-profile@example.com', password: 'vendor-owner-12345', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    const vendor = await context.prisma.vendor.create({ data: { ownerUserId: owner.id, businessName: 'Pending', status: VendorStatus.SUBMITTED } });
    const ownerRole = await context.prisma.role.findUniqueOrThrow({ where: { code: 'VENDOR_OWNER' } });
    await context.prisma.userRole.create({ data: { userId: owner.id, roleId: ownerRole.id, vendorId: vendor.id, scopeKey: `VENDOR:${vendor.id}`, status: UserRoleStatus.ACTIVE } });
    const pendingLogin = await login(context, owner.email, 'vendor-owner-12345');
    const pending = await request(context.server).get('/api/v1/vendor/profile').set('Cookie', pendingLogin.client.cookie).expect(403);
    expect(error(pending)).toBe('AUTHZ_FORBIDDEN');
  });

  it('denies missing vendor.profile.manage and cross-vendor update access', async () => {
    const a = await enrollVendorOwner(context, 'vendor-a-profile@example.com');
    const staff = await enrollVendorStaffReadOnly(context, a.vendor.id, 'staff-profile@example.com');

    // read allowed (has vendor.profile.read)
    await request(context.server).get('/api/v1/vendor/profile').set('Cookie', staff.client.cookie).expect(200);
    // update denied (missing vendor.profile.manage)
    const denied = await applyClient(request(context.server).patch('/api/v1/vendor/profile').send({ businessName: 'Hacked' }), staff.client).expect(403);
    expect(error(denied)).toBe('AUTHZ_FORBIDDEN');

    const bOwner = await createUser(context, { email: 'vendor-b-owner2@example.com', password: 'password-12345', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    const vendorB = await context.prisma.vendor.create({ data: { ownerUserId: bOwner.id, businessName: 'Vendor B', status: VendorStatus.APPROVED, approvedAt: new Date() } });
    const cross = await applyClient(request(context.server).patch(`/api/v1/vendor/profile?vendorId=${vendorB.id}`).send({ businessName: 'Cross' }), a.client).expect(403);
    expect(error(cross)).toBe('AUTHZ_FORBIDDEN');

    const unchanged = await context.prisma.vendor.findUniqueOrThrow({ where: { id: a.vendor.id } });
    expect(unchanged.businessName).toBe('vendor-a-profile@example.com-biz');
  });

  it('denies vendor without required read permission', async () => {
    await ensureRole(context, { code: 'VENDOR_STAFF', name: 'Vendor Staff', scope: 'VENDOR', mfaPolicy: 'REQUIRED', permissions: ['profile.read', 'profile.update', 'session.manage'] }); // no vendor.profile.read
    const owner = await createUser(context, { email: 'owner-noperm@example.com', password: 'password-12345', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    const vendor = await context.prisma.vendor.create({ data: { ownerUserId: owner.id, businessName: 'NoPerm Biz', status: VendorStatus.APPROVED, approvedAt: new Date() } });
    const role = await context.prisma.role.findUniqueOrThrow({ where: { code: 'VENDOR_STAFF' } });
    const user = await createUser(context, { email: 'staff-noperm@example.com', password: 'password-12345', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    await context.prisma.userRole.create({ data: { userId: user.id, roleId: role.id, vendorId: vendor.id, scopeKey: `VENDOR:${vendor.id}`, status: UserRoleStatus.ACTIVE } });
    const signedIn = await login(context, user.email, 'password-12345');
    const enrollment = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment'), signedIn.client).expect(201);
    const secret = data(enrollment).secret as string;
    const confirmed = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment/confirm').send({ code: totpCode(secret) }), signedIn.client).expect(201);
    const client = { ...signedIn.client, cookie: extractCookie(confirmed as unknown as ResponseLike) };
    await refreshCsrf(context, client);
    const mfaClient = await loginMfa(context, user.email, 'password-12345', secret);
    const res = await request(context.server).get('/api/v1/vendor/profile').set('Cookie', mfaClient.cookie).expect(403);
    expect(error(res)).toBe('AUTHZ_FORBIDDEN');
  });
});
