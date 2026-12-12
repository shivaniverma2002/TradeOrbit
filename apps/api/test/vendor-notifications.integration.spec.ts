import request from 'supertest';
import { UserRoleStatus, UserStatus, VendorStatus } from '@prisma/client';
import {
  applyClient,
  createTestContext,
  createUser,
  data,
  enrollAdmin,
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

describe('vendor notifications integration', () => {
  let context: TestContext;

  beforeAll(async () => {
    context = await createTestContext();
  });
  beforeEach(async () => {
    await resetState(context);
  });
  afterAll(async () => {
    await context?.app.close();
  });

  it('creates owner approval notification with stable dedupe and marks read', async () => {
    await seedRoles(context);
    await ensureRole(context, { code: 'VENDOR_OWNER', name: 'Vendor Owner', scope: 'VENDOR', mfaPolicy: 'REQUIRED', permissions: ['profile.read', 'profile.update', 'session.manage', 'vendor.profile.read', 'vendor.profile.manage', 'vendor.users.manage', 'vendor.notifications.read'] });

    const admin = await enrollAdmin(context, 'admin-notify@example.com');
    const owner = await createUser(context, { email: 'owner-notify@example.com', password: 'owner-password-123', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    const vendor = await context.prisma.vendor.create({ data: { ownerUserId: owner.id, businessName: 'Notify Store', status: VendorStatus.SUBMITTED } });
    await context.prisma.vendorApplication.create({ data: { applicantUserId: owner.id, businessName: 'Notify Store', status: VendorStatus.SUBMITTED } });
    const ownerRole = await context.prisma.role.findUniqueOrThrow({ where: { code: 'VENDOR_OWNER' } });
    await context.prisma.userRole.create({ data: { userId: owner.id, roleId: ownerRole.id, vendorId: vendor.id, scopeKey: `VENDOR:${vendor.id}`, status: UserRoleStatus.PENDING, grantedByUserId: admin.user.id } });

    const adminRow = await context.prisma.user.findFirstOrThrow({ where: { id: admin.user.id } });
    await context.prisma.mfaEnrollment.update({ where: { userId: adminRow.id }, data: { lastUsedTotpStep: null } });
    const stepUp = await applyClient(request(context.server).post('/api/v1/auth/step-up'), admin.client)
      .send({ password: 'admin-password-123', code: totpCode(admin.secret) })
      .expect(200);
    const steppedCookie = extractCookie(stepUp as unknown as ResponseLike);
    if (steppedCookie) admin.client.cookie = steppedCookie;

    await applyClient(request(context.server).post(`/api/v1/admin/vendors/${vendor.id}/approve`), admin.client)
      .send({ reason: 'Approved for onboarding' })
      .expect(200);

    const notes = await context.prisma.notification.findMany({ where: { vendorId: vendor.id, type: 'VENDOR_APPLICATION_APPROVED' as any } });
    expect(notes).toHaveLength(1);
    const approvalNote = notes[0]!;
    expect(approvalNote.recipientUserId).toBe(owner.id);
    expect(approvalNote.dedupeKey).toContain(`vendor-approval:${vendor.id}:`);

    // Owner session was revoked by approval; fresh login works (owner now has active vendor role + MFA enrollment required by role).
    const ownerLogin = await login(context, 'owner-notify@example.com', 'owner-password-123');
    const ownerClient = extractClient(ownerLogin.response);
    // MFA enrollment required for VENDOR_OWNER - complete enrollment to access vendor APIs.
    const enroll = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment'), ownerClient).send({}).expect(201);
    const secret = (data(enroll) as any).secret as string;
    await refreshCsrf(context, ownerClient);
    const confirm = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment/confirm'), ownerClient).send({ code: totpCode(secret) }).expect(201);
    const confirmCookie = extractCookie(confirm as unknown as ResponseLike);
    if (confirmCookie) ownerClient.cookie = confirmCookie;
    await refreshCsrf(context, ownerClient);

    const list = await applyClient(request(context.server).get('/api/v1/vendor/notifications'), ownerClient).expect(200);
    const listBody = data(list) as any;
    expect(listBody.total).toBe(1);
    expect(listBody.items[0].type).toBe('VENDOR_APPLICATION_APPROVED');

    const unread = await applyClient(request(context.server).get('/api/v1/vendor/notifications/unread-count'), ownerClient).expect(200);
    expect((data(unread) as any).unreadCount).toBe(1);

    const id = listBody.items[0].id;
    await applyClient(request(context.server).patch(`/api/v1/vendor/notifications/${id}/read`), ownerClient).send({}).expect(200);
    const unread2 = await applyClient(request(context.server).get('/api/v1/vendor/notifications/unread-count'), ownerClient).expect(200);
    expect((data(unread2) as any).unreadCount).toBe(0);
  });

  it('does not create in-app notification for rejection', async () => {
    await seedRoles(context);
    await ensureRole(context, { code: 'VENDOR_OWNER', name: 'Vendor Owner', scope: 'VENDOR', mfaPolicy: 'REQUIRED', permissions: ['profile.read', 'profile.update', 'session.manage', 'vendor.profile.read', 'vendor.profile.manage', 'vendor.users.manage', 'vendor.notifications.read'] });

    const admin = await enrollAdmin(context, 'admin-reject@example.com');
    const owner = await createUser(context, { email: 'owner-reject@example.com', password: 'owner-password-123', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    const vendor = await context.prisma.vendor.create({ data: { ownerUserId: owner.id, businessName: 'Reject Store', status: VendorStatus.SUBMITTED } });
    await context.prisma.vendorApplication.create({ data: { applicantUserId: owner.id, businessName: 'Reject Store', status: VendorStatus.SUBMITTED } });
    const ownerRole = await context.prisma.role.findUniqueOrThrow({ where: { code: 'VENDOR_OWNER' } });
    await context.prisma.userRole.create({ data: { userId: owner.id, roleId: ownerRole.id, vendorId: vendor.id, scopeKey: `VENDOR:${vendor.id}`, status: UserRoleStatus.PENDING } });

    const adminRow = await context.prisma.user.findFirstOrThrow({ where: { id: admin.user.id } });
    await context.prisma.mfaEnrollment.update({ where: { userId: adminRow.id }, data: { lastUsedTotpStep: null } });
    const stepUp = await applyClient(request(context.server).post('/api/v1/auth/step-up'), admin.client)
      .send({ password: 'admin-password-123', code: totpCode(admin.secret) })
      .expect(200);
    const steppedCookie = extractCookie(stepUp as unknown as ResponseLike);
    if (steppedCookie) admin.client.cookie = steppedCookie;

    await applyClient(request(context.server).post(`/api/v1/admin/vendors/${vendor.id}/reject`), admin.client)
      .send({ reason: 'Missing documents' })
      .expect(200);

    const notes = await context.prisma.notification.findMany({ where: { vendorId: vendor.id } });
    expect(notes).toHaveLength(0);
  });

  it('notifies other active vendor member on profile update but not actor; dedupes by audit id', async () => {
    await seedRoles(context);
    await ensureRole(context, { code: 'VENDOR_OWNER', name: 'Vendor Owner', scope: 'VENDOR', mfaPolicy: 'REQUIRED', permissions: ['profile.read', 'profile.update', 'session.manage', 'vendor.profile.read', 'vendor.profile.manage', 'vendor.users.manage', 'vendor.notifications.read'] });
    await ensureRole(context, { code: 'VENDOR_STAFF', name: 'Vendor Staff', scope: 'VENDOR', mfaPolicy: 'OPTIONAL', permissions: ['profile.read', 'profile.update', 'session.manage', 'vendor.profile.read', 'vendor.notifications.read'] });

    const admin = await enrollAdmin(context, 'admin-prof@example.com');
    const owner = await createUser(context, { email: 'owner-prof@example.com', password: 'owner-password-123', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    const staff = await createUser(context, { email: 'staff-prof@example.com', password: 'staff-password-123', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    const vendor = await context.prisma.vendor.create({ data: { ownerUserId: owner.id, businessName: 'Profile Store', status: VendorStatus.SUBMITTED } });
    await context.prisma.vendorApplication.create({ data: { applicantUserId: owner.id, businessName: 'Profile Store', status: VendorStatus.SUBMITTED } });
    const ownerRole = await context.prisma.role.findUniqueOrThrow({ where: { code: 'VENDOR_OWNER' } });
    const staffRole = await context.prisma.role.findUniqueOrThrow({ where: { code: 'VENDOR_STAFF' } });
    await context.prisma.userRole.create({ data: { userId: owner.id, roleId: ownerRole.id, vendorId: vendor.id, scopeKey: `VENDOR:${vendor.id}`, status: UserRoleStatus.PENDING } });
    await context.prisma.userRole.create({ data: { userId: staff.id, roleId: staffRole.id, vendorId: vendor.id, scopeKey: `VENDOR:${vendor.id}`, status: UserRoleStatus.ACTIVE } });

    const adminRow = await context.prisma.user.findFirstOrThrow({ where: { id: admin.user.id } });
    await context.prisma.mfaEnrollment.update({ where: { userId: adminRow.id }, data: { lastUsedTotpStep: null } });
    const stepUp = await applyClient(request(context.server).post('/api/v1/auth/step-up'), admin.client)
      .send({ password: 'admin-password-123', code: totpCode(admin.secret) })
      .expect(200);
    const steppedCookie = extractCookie(stepUp as unknown as ResponseLike);
    if (steppedCookie) admin.client.cookie = steppedCookie;
    await applyClient(request(context.server).post(`/api/v1/admin/vendors/${vendor.id}/approve`), admin.client).send({ reason: 'Approved for test' }).expect(200);

    // Owner login + MFA enroll
    const ownerLogin = await login(context, 'owner-prof@example.com', 'owner-password-123');
    const ownerClient = extractClient(ownerLogin.response);
    const enroll = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment'), ownerClient).send({}).expect(201);
    const ownerSecret = (data(enroll) as any).secret as string;
    await refreshCsrf(context, ownerClient);
    const confirm = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment/confirm'), ownerClient).send({ code: totpCode(ownerSecret) }).expect(201);
    const confirmCookie = extractCookie(confirm as unknown as ResponseLike);
    if (confirmCookie) ownerClient.cookie = confirmCookie;
    await refreshCsrf(context, ownerClient);

    // Staff login (MFA optional)
    const staffLogin = await login(context, 'staff-prof@example.com', 'staff-password-123');
    const staffClient = extractClient(staffLogin.response);
    await refreshCsrf(context, staffClient);

    await applyClient(request(context.server).patch('/api/v1/vendor/profile'), ownerClient).send({ businessName: 'Profile Store Updated' }).expect(200);

    const ownerList = await applyClient(request(context.server).get('/api/v1/vendor/notifications'), ownerClient).expect(200);
    const ownerProfileNotes = ((data(ownerList) as any).items as any[]).filter((n) => n.type === 'VENDOR_PROFILE_UPDATED');
    expect(ownerProfileNotes).toHaveLength(0); // actor not notified

    const staffList = await applyClient(request(context.server).get('/api/v1/vendor/notifications'), staffClient).expect(200);
    const staffProfileNotes = ((data(staffList) as any).items as any[]).filter((n) => n.type === 'VENDOR_PROFILE_UPDATED');
    expect(staffProfileNotes).toHaveLength(1);

    const count = await context.prisma.notification.count({ where: { vendorId: vendor.id, type: 'VENDOR_PROFILE_UPDATED' as any, recipientUserId: staff.id } });
    expect(count).toBe(1);
    const stored = await context.prisma.notification.findFirst({ where: { vendorId: vendor.id, type: 'VENDOR_PROFILE_UPDATED' as any, recipientUserId: staff.id } });
    expect(stored?.dedupeKey).toContain(`vendor-profile:${vendor.id}:`);
  });

  it('rejects unauthenticated notification requests', async () => {
    await request(context.server).get('/api/v1/vendor/notifications').expect(401);
    await request(context.server).get('/api/v1/vendor/notifications/unread-count').expect(401);
  });

  it('denies authenticated vendor user without vendor.notifications.read permission', async () => {
    await seedRoles(context);
    await ensureRole(context, { code: 'VENDOR_OWNER', name: 'Vendor Owner', scope: 'VENDOR', mfaPolicy: 'REQUIRED', permissions: ['profile.read', 'profile.update', 'session.manage', 'vendor.profile.read', 'vendor.profile.manage', 'vendor.users.manage'] }); // intentionally missing vendor.notifications.read

    const owner = await createUser(context, { email: 'owner-noperm@example.com', password: 'owner-password-123', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    const vendor = await context.prisma.vendor.create({ data: { ownerUserId: owner.id, businessName: 'NoPerm Store', status: VendorStatus.APPROVED, approvedAt: new Date() } });
    const ownerRole = await context.prisma.role.findUniqueOrThrow({ where: { code: 'VENDOR_OWNER' } });
    await context.prisma.userRole.create({ data: { userId: owner.id, roleId: ownerRole.id, vendorId: vendor.id, scopeKey: `VENDOR:${vendor.id}`, status: UserRoleStatus.ACTIVE } });

    const signedIn = await login(context, 'owner-noperm@example.com', 'owner-password-123');
    expect(signedIn.body.data.status).toBe('MFA_ENROLLMENT_REQUIRED');
    const enroll = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment'), signedIn.client).expect(201);
    const secret = (data(enroll) as any).secret as string;
    await refreshCsrf(context, signedIn.client);
    const confirm = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment/confirm'), signedIn.client).send({ code: totpCode(secret) }).expect(201);
    const client = { ...signedIn.client, cookie: extractCookie(confirm as unknown as ResponseLike) || signedIn.client.cookie };
    await refreshCsrf(context, client);

    const list = await applyClient(request(context.server).get('/api/v1/vendor/notifications'), client).expect(403);
    expect(list.body?.error?.code).toBe('AUTHZ_FORBIDDEN');
    const unread = await applyClient(request(context.server).get('/api/v1/vendor/notifications/unread-count'), client).expect(403);
    expect(unread.body?.error?.code).toBe('AUTHZ_FORBIDDEN');
  });

  it('prevents cross-vendor notification access and ignores client-controlled vendorId', async () => {
    await seedRoles(context);
    await ensureRole(context, { code: 'VENDOR_OWNER', name: 'Vendor Owner', scope: 'VENDOR', mfaPolicy: 'REQUIRED', permissions: ['profile.read', 'profile.update', 'session.manage', 'vendor.profile.read', 'vendor.profile.manage', 'vendor.users.manage', 'vendor.notifications.read'] });

    const ownerA = await createUser(context, { email: 'owner-a@example.com', password: 'owner-password-123', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    const ownerB = await createUser(context, { email: 'owner-b@example.com', password: 'owner-password-123', roleCodes: ['CUSTOMER'], status: UserStatus.ACTIVE, verified: true });
    const vendorA = await context.prisma.vendor.create({ data: { ownerUserId: ownerA.id, businessName: 'Vendor A Store', status: VendorStatus.APPROVED, approvedAt: new Date() } });
    const vendorB = await context.prisma.vendor.create({ data: { ownerUserId: ownerB.id, businessName: 'Vendor B Store', status: VendorStatus.APPROVED, approvedAt: new Date() } });
    const ownerRole = await context.prisma.role.findUniqueOrThrow({ where: { code: 'VENDOR_OWNER' } });
    await context.prisma.userRole.create({ data: { userId: ownerA.id, roleId: ownerRole.id, vendorId: vendorA.id, scopeKey: `VENDOR:${vendorA.id}`, status: UserRoleStatus.ACTIVE } });
    await context.prisma.userRole.create({ data: { userId: ownerB.id, roleId: ownerRole.id, vendorId: vendorB.id, scopeKey: `VENDOR:${vendorB.id}`, status: UserRoleStatus.ACTIVE } });

    const noteB = await context.prisma.notification.create({
      data: { vendorId: vendorB.id, recipientUserId: ownerB.id, type: 'VENDOR_APPLICATION_APPROVED' as any, title: 'B only', message: 'Vendor B private notification', dedupeKey: `test:vendor-b:${vendorB.id}` }
    });
    await context.prisma.notification.create({
      data: { vendorId: vendorA.id, recipientUserId: ownerA.id, type: 'VENDOR_PROFILE_UPDATED' as any, title: 'A only', message: 'Vendor A own notification', dedupeKey: `test:vendor-a:${vendorA.id}` }
    });

    const loginA = await login(context, 'owner-a@example.com', 'owner-password-123');
    const clientA = extractClient(loginA.response);
    const enrollA = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment'), clientA).send({}).expect(201);
    const secretA = (data(enrollA) as any).secret as string;
    await refreshCsrf(context, clientA);
    const confirmA = await applyClient(request(context.server).post('/api/v1/auth/mfa/enrollment/confirm'), clientA).send({ code: totpCode(secretA) }).expect(201);
    const confirmCookieA = extractCookie(confirmA as unknown as ResponseLike);
    if (confirmCookieA) clientA.cookie = confirmCookieA;
    await refreshCsrf(context, clientA);

    // Vendor A sees only own notification (server-side context).
    const listA = await applyClient(request(context.server).get('/api/v1/vendor/notifications'), clientA).expect(200);
    const itemsA = (data(listA) as any).items as any[];
    expect(itemsA.some((n) => n.id === noteB.id)).toBe(false);
    expect(itemsA.every((n) => n.vendorId === vendorA.id)).toBe(true);

    // Client-controlled other-vendor ID is not trusted; must not expose Vendor B records.
    const listWithB = await applyClient(request(context.server).get(`/api/v1/vendor/notifications?vendorId=${vendorB.id}`), clientA).expect(403);
    expect(listWithB.body?.error?.code).toBe('AUTHZ_FORBIDDEN');
    const unreadWithB = await applyClient(request(context.server).get(`/api/v1/vendor/notifications/unread-count?vendorId=${vendorB.id}`), clientA).expect(403);
    expect(unreadWithB.body?.error?.code).toBe('AUTHZ_FORBIDDEN');

    // Vendor A cannot mark Vendor B's notification as read.
    const mark = await applyClient(request(context.server).patch(`/api/v1/vendor/notifications/${noteB.id}/read`), clientA).send({}).expect(404);
    expect(mark.body?.error?.code).toBe('NOT_FOUND');

    const noteBAfter = await context.prisma.notification.findUniqueOrThrow({ where: { id: noteB.id } });
    expect(noteBAfter.readAt).toBeNull();
    expect(noteBAfter.vendorId).toBe(vendorB.id);
    expect(noteBAfter.recipientUserId).toBe(ownerB.id);
  });
});
