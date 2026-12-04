import request from 'supertest';
import {
  applyClient,
  createTestContext,
  createUser,
  data,
  enrollAdmin,
  error,
  extractClient,
  extractCookie,
  issueEmailVerification,
  login,
  refreshCsrf,
  resetState,
  ResponseLike,
  seedRoles,
  TestContext,
  totpCode
} from './helpers';

describe('authorization integration', () => {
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

  it('denies customer access to admin resources', async () => {
    const customer = await createUser(context, { email: 'customer@example.com', password: 'customer-password-1' });
    const signedIn = await login(context, customer.email, 'customer-password-1');

    const audit = await request(context.server)
      .get('/api/v1/admin/audit')
      .set('Cookie', signedIn.client.cookie)
      .expect(403);
    expect(error(audit)).toBe('AUTHZ_FORBIDDEN');

    const assign = await applyClient(
      request(context.server)
        .post(`/api/v1/admin/users/${customer.id}/roles`)
        .send({ userId: customer.id, roleCode: 'MARKETPLACE_ADMIN' }),
      signedIn.client
    ).expect(403);
    expect(error(assign)).toBe('AUTHZ_FORBIDDEN');
  });

  it('does not grant pending vendor roles from an unapproved application', async () => {
    const payload = {
      firstName: 'Grace',
      lastName: 'Hopper',
      email: 'vendor@example.com',
      phone: '+15550100021',
      password: 'vendor-password-123',
      confirmPassword: 'vendor-password-123',
      consentAccepted: true,
      businessName: 'Unapproved Ventures'
    };
    const application = await request(context.server)
      .post('/api/v1/vendor/applications')
      .send(payload)
      .expect(201);
    expect(data(application)).toMatchObject({ status: 'SUBMITTED' });

    const user = await context.prisma.user.findUniqueOrThrow({ where: { emailNormalized: payload.email } });
    const token = await issueEmailVerification(context, user.id, user.email);
    await request(context.server).post('/api/v1/auth/email/verify').send({ token }).expect(200);

    const signedIn = await login(context, payload.email, payload.password);
    expect(signedIn.body.data.status).toBe('AUTHENTICATED');
    expect(signedIn.body.data.roleCodes).toContain('CUSTOMER');
    expect(signedIn.body.data.roleCodes).not.toContain('VENDOR_OWNER');
  });

  it('rejects vendor applications without explicit consent', async () => {
    const payload = {
      firstName: 'Alan',
      lastName: 'Turing',
      email: 'vendor-no-consent@example.com',
      phone: '+15550100022',
      password: 'vendor-password-123',
      confirmPassword: 'vendor-password-123',
      consentAccepted: false,
      businessName: 'No Consent Ventures'
    };

    const rejected = await request(context.server).post('/api/v1/vendor/applications').send(payload).expect(400);
    expect(error(rejected)).toBe('VALIDATION_FAILED');

    const stored = await context.prisma.user.findUnique({ where: { emailNormalized: payload.email } });
    expect(stored).toBeNull();
  });

  it('revokes sessions when roleVersion changes', async () => {
    const customer = await createUser(context, { email: 'version@example.com', password: 'customer-password-1' });
    const signedIn = await login(context, customer.email, 'customer-password-1');

    await context.prisma.user.update({ where: { id: customer.id }, data: { roleVersion: { increment: 1 } } });
    const me = await request(context.server).get('/api/v1/auth/me').set('Cookie', signedIn.client.cookie).expect(401);
    expect(error(me)).toBe('AUTH_SESSION_INVALID');
  });

  it('blocks non-super-admins from granting SUPER_ADMIN', async () => {
    const target = await createUser(context, { email: 'target@example.com', password: 'target-password-1' });
    const admin = await enrollAdmin(context, 'limited-admin@example.com');
    const challenge = await login(context, admin.user.email, 'admin-password-123');
    const verified = await request(context.server)
      .post('/api/v1/auth/mfa/verify')
      .send({
        challengeToken: challenge.body.data.challengeToken,
        code: totpCode(admin.secret, Date.now() + 30_000)
      })
      .expect(200);
    const client = { ...extractClient(challenge.response), cookie: extractCookie(verified as unknown as ResponseLike) };
    await refreshCsrf(context, client);

    await context.prisma.mfaEnrollment.update({
      where: { userId: admin.user.id },
      data: { lastUsedTotpStep: null }
    });
    await applyClient(
      request(context.server)
        .post('/api/v1/auth/step-up')
        .send({ password: 'admin-password-123', code: totpCode(admin.secret) }),
      client
    ).expect(200);

    const assigned = await applyClient(
      request(context.server)
        .post(`/api/v1/admin/users/${target.id}/roles`)
        .send({ userId: target.id, roleCode: 'SUPER_ADMIN' }),
      client
    ).expect(403);
    expect(error(assigned)).toBe('AUTHZ_FORBIDDEN');
  });

  it('denies protected self-service endpoints without explicit permissions', async () => {
    const customer = await createUser(context, {
      email: 'no-permission@example.com',
      password: 'customer-password-1'
    });
    const role = await context.prisma.role.findUniqueOrThrow({ where: { code: 'CUSTOMER' } });
    const permission = await context.prisma.permission.findUniqueOrThrow({ where: { code: 'session.manage' } });

    await context.prisma.rolePermission.deleteMany({
      where: { roleId: role.id, permissionId: permission.id }
    });

    try {
      const signedIn = await login(context, customer.email, 'customer-password-1');
      expect(signedIn.body.data.permissions).not.toContain('session.manage');

      const sessions = await request(context.server)
        .get('/api/v1/auth/sessions')
        .set('Cookie', signedIn.client.cookie)
        .expect(403);
      expect(error(sessions)).toBe('AUTHZ_FORBIDDEN');
    } finally {
      await context.prisma.rolePermission.create({
        data: { roleId: role.id, permissionId: permission.id }
      });
    }
  });

  it('rate limits repeated failed logins', async () => {
    const customer = await createUser(context, { email: 'limited@example.com', password: 'customer-password-1' });
    for (let attempt = 0; attempt < 15; attempt += 1) {
      await login(context, customer.email, 'wrong-password-value', 401);
    }
    const limited = await login(context, customer.email, 'wrong-password-value', 429);
    expect(error(limited)).toBe('AUTH_RATE_LIMITED');
  });
});
