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
  await context.prisma.userRole.create({ data: { userId: user.id, roleId: role.id, vendorId: vendor.id, scopeKey: `VENDOR:${vendor.id}`, status: UserRoleStatus.ACTIVE } });
  const signedIn = await login(context, email, password);
  const enrollment = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment'), signedIn.client).expect(201);
  const secret = data(enrollment).secret as string;
  const confirmed = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment/confirm').send({ code: totpCode(secret) }), signedIn.client).expect(201);
  const client0 = { ...signedIn.client, cookie: extractCookie(confirmed as unknown as ResponseLike) };
  await refreshCsrf(context, client0);
  const client = await loginMfa(context, email, password, secret);
  return { user, vendor, client };
}

describe('vendor dashboard integration', () => {
  let context: TestContext;
  beforeAll(async () => { context = await createTestContext(); await seedRoles(context); });
  afterAll(async () => { await context.app.close(); });
  beforeEach(async () => { await resetState(context); });

  it('denies unauthenticated and customer access', async () => {
    const unauth = await request(context.server).get('/api/v1/vendor/dashboard/overview').expect(401);
    expect(error(unauth)).toBe('AUTH_SESSION_INVALID');
    const customer = await createUser(context, { email: 'cust-dash@example.com', password: 'password-12345', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE });
    const signedIn = await login(context, customer.email, 'password-12345');
    const denied = await request(context.server).get('/api/v1/vendor/dashboard/overview').set('Cookie', signedIn.client.cookie).expect(403);
    expect(error(denied)).toBe('AUTHZ_FORBIDDEN');
  });

  it('denies pending/rejected vendor context', async () => {
    await ensureRole(context, { code: 'VENDOR_OWNER', name: 'Vendor Owner', scope: 'VENDOR', mfaPolicy: 'REQUIRED', permissions: ['profile.read', 'profile.update', 'session.manage', 'vendor.profile.read', 'vendor.profile.manage', 'vendor.users.manage'] });
    const owner = await createUser(context, { email: 'pending-dash@example.com', password: 'vendor-owner-12345', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    const vendor = await context.prisma.vendor.create({ data: { ownerUserId: owner.id, businessName: 'Pending Dash', status: VendorStatus.SUBMITTED } });
    const role = await context.prisma.role.findUniqueOrThrow({ where: { code: 'VENDOR_OWNER' } });
    await context.prisma.userRole.create({ data: { userId: owner.id, roleId: role.id, vendorId: vendor.id, scopeKey: `VENDOR:${vendor.id}`, status: UserRoleStatus.ACTIVE } });
    const signedIn = await login(context, owner.email, 'vendor-owner-12345');
    const res = await request(context.server).get('/api/v1/vendor/dashboard/overview').set('Cookie', signedIn.client.cookie).expect(403);
    expect(error(res)).toBe('AUTHZ_FORBIDDEN');
  });

  it('returns vendor-scoped overview/products/orders/activity with real available metrics when tables exist', async () => {
    const a = await enrollVendorOwner(context, 'vendor-a-dash@example.com');
    const b = await enrollVendorOwner(context, 'vendor-b-dash@example.com');

    const overview = await request(context.server).get('/api/v1/vendor/dashboard/overview').set('Cookie', a.client.cookie).expect(200);
    const ov = data(overview) as any;
    expect(ov.vendorId).toBe(a.vendor.id);
    expect(ov.vendorId).not.toBe(b.vendor.id);
    // After approved migrations, Product/Order tables exist. With no seeded rows, metrics are available zeros (not fake unavailable).
    const productMetric = ov.metrics.find((m: any) => m.key === 'totalProducts');
    const orderMetric = ov.metrics.find((m: any) => m.key === 'totalOrders');
    expect(productMetric.available).toBe(true);
    expect(productMetric.value).toBe(0);
    expect(orderMetric.available).toBe(true);
    expect(orderMetric.value).toBe(0);
    expect(ov.metrics.find((m: any) => m.key === 'revenue').available).toBe(false);

    const products = await request(context.server).get('/api/v1/vendor/dashboard/products').set('Cookie', a.client.cookie).expect(200);
    const p = data(products) as any;
    expect(p.vendorId).toBe(a.vendor.id);
    expect(p.available).toBe(true);
    expect(p.totalProducts).toBe(0);

    const orders = await request(context.server).get('/api/v1/vendor/dashboard/orders').set('Cookie', a.client.cookie).expect(200);
    const o = data(orders) as any;
    expect(o.vendorId).toBe(a.vendor.id);
    expect(o.available).toBe(true);
    expect(o.totalOrders).toBe(0);

    const activity = await request(context.server).get('/api/v1/vendor/dashboard/activity?page=1&pageSize=10').set('Cookie', a.client.cookie).expect(200);
    const act = data(activity) as any;
    expect(act.vendorId).toBe(a.vendor.id);
    expect(act.available).toBe(true);
    expect(act.items).toEqual([]);
    expect(act.total).toBe(0);
  });

  it('returns unavailable dashboard metrics/activity when product/order tables are missing (P2021)', async () => {
    const a = await enrollVendorOwner(context, 'vendor-a-dash-p2021@example.com');
    const origTx = context.prisma.$transaction.bind(context.prisma);
    context.prisma.$transaction = (async () => { const err: any = new Error('missing relation'); err.code = 'P2021'; throw err; }) as any;
    try {
      const overview = await request(context.server).get('/api/v1/vendor/dashboard/overview').set('Cookie', a.client.cookie).expect(200);
      const ov = data(overview) as any;
      const productMetric = ov.metrics.find((m: any) => m.key === 'totalProducts');
      const orderMetric = ov.metrics.find((m: any) => m.key === 'totalOrders');
      expect(productMetric.available).toBe(false);
      expect(productMetric.value).toBeNull();
      expect(orderMetric.available).toBe(false);
      expect(orderMetric.value).toBeNull();

      const products = await request(context.server).get('/api/v1/vendor/dashboard/products').set('Cookie', a.client.cookie).expect(200);
      expect((data(products) as any).available).toBe(false);

      const orders = await request(context.server).get('/api/v1/vendor/dashboard/orders').set('Cookie', a.client.cookie).expect(200);
      expect((data(orders) as any).available).toBe(false);

      const activity = await request(context.server).get('/api/v1/vendor/dashboard/activity?page=1&pageSize=10').set('Cookie', a.client.cookie).expect(200);
      const act = data(activity) as any;
      expect(act.available).toBe(false);
      expect(act.items).toEqual([]);
      expect(act.total).toBe(0);
    } finally {
      context.prisma.$transaction = origTx;
    }
  });

  it('prevents cross-vendor selector access and enforces permission', async () => {
    const a = await enrollVendorOwner(context, 'vendor-a-dash2@example.com');
    const b = await enrollVendorOwner(context, 'vendor-b-dash2@example.com');

    const denied = await request(context.server).get(`/api/v1/vendor/dashboard/overview?vendorId=${b.vendor.id}`).set('Cookie', a.client.cookie).expect(403);
    expect(error(denied)).toBe('AUTHZ_FORBIDDEN');

    // missing permission
    await ensureRole(context, { code: 'VENDOR_STAFF', name: 'Vendor Staff', scope: 'VENDOR', mfaPolicy: 'REQUIRED', permissions: ['profile.read', 'profile.update', 'session.manage'] });
    const owner = await createUser(context, { email: 'owner-noperm-dash@example.com', password: 'password-12345', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    const vendor = await context.prisma.vendor.create({ data: { ownerUserId: owner.id, businessName: 'NoPerm Dash', status: VendorStatus.APPROVED, approvedAt: new Date() } });
    const role = await context.prisma.role.findUniqueOrThrow({ where: { code: 'VENDOR_STAFF' } });
    const user = await createUser(context, { email: 'staff-noperm-dash@example.com', password: 'password-12345', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    await context.prisma.userRole.create({ data: { userId: user.id, roleId: role.id, vendorId: vendor.id, scopeKey: `VENDOR:${vendor.id}`, status: UserRoleStatus.ACTIVE } });
    const signedIn = await login(context, user.email, 'password-12345');
    const enrollment = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment'), signedIn.client).expect(201);
    const secret = data(enrollment).secret as string;
    const confirmed = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment/confirm').send({ code: totpCode(secret) }), signedIn.client).expect(201);
    const client = { ...signedIn.client, cookie: extractCookie(confirmed as unknown as ResponseLike) };
    await refreshCsrf(context, client);
    const mfaClient = await loginMfa(context, user.email, 'password-12345', secret);
    const noPerm = await request(context.server).get('/api/v1/vendor/dashboard/overview').set('Cookie', mfaClient.cookie).expect(403);
    expect(error(noPerm)).toBe('AUTHZ_FORBIDDEN');
  });
});
