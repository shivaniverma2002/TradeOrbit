import { SessionStatus, UserStatus } from '@prisma/client';
import request from 'supertest';
import { VerificationService } from '../src/auth/verification.service';
import {
  applyClient,
  createTestContext,
  createUser,
  data,
  error,
  issueEmailVerification,
  login,
  resetState,
  seedRoles,
  TestContext
} from './helpers';

function expectClearedSessionCookie(response: { headers: Record<string, unknown> }): void {
  const header = response.headers['set-cookie'];
  const cookies = Array.isArray(header) ? header : typeof header === 'string' ? [header] : [];
  const cleared = cookies.find(
    (value): value is string => typeof value === 'string' && value.startsWith('tradeorbit_session=')
  );
  expect(cleared).toBeDefined();
  expect(cleared).toMatch(/^tradeorbit_session=;/);
  expect(cleared).toContain('Path=/');
  expect(cleared).toContain('HttpOnly');
  expect(cleared).toContain('SameSite=Lax');
  expect(cleared).toContain('Expires=Thu, 01 Jan 1970 00:00:00 GMT');
}

describe('authentication integration', () => {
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

  it('registers a customer, rejects duplicates, and rejects privileged-field injection', async () => {
    const payload = {
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@example.com',
      phone: '+15550100001',
      password: 'correct-horse-battery',
      confirmPassword: 'correct-horse-battery',
      consentAccepted: true
    };

    const created = await request(context.server).post('/api/v1/auth/register').send(payload).expect(201);
    expect(data(created)).toMatchObject({ email: payload.email, status: 'PENDING_VERIFICATION' });

    const stored = await context.prisma.user.findUnique({ where: { emailNormalized: payload.email } });
    expect(stored?.status).toBe('PENDING_VERIFICATION');
    const assignment = await context.prisma.userRole.findFirst({
      where: { userId: stored?.id },
      include: { role: true }
    });
    expect(assignment?.role.code).toBe('CUSTOMER');

    const duplicateEmail = await request(context.server)
      .post('/api/v1/auth/register')
      .send({ ...payload, phone: '+15550100002' })
      .expect(409);
    expect(error(duplicateEmail)).toBe('AUTH_DUPLICATE_EMAIL');

    const duplicatePhone = await request(context.server)
      .post('/api/v1/auth/register')
      .send({ ...payload, email: 'other@example.com' })
      .expect(409);
    expect(error(duplicatePhone)).toBe('AUTH_DUPLICATE_PHONE');

    const injected = await request(context.server)
      .post('/api/v1/auth/register')
      .send({ ...payload, email: 'third@example.com', phone: '+15550100003', roleCodes: ['SUPER_ADMIN'] })
      .expect(400);
    expect(error(injected)).toBe('VALIDATION_FAILED');
  });

  it('rejects customer registration without explicit consent', async () => {
    const payload = {
      firstName: 'Grace',
      lastName: 'Hopper',
      email: 'no-consent@example.com',
      phone: '+15550100005',
      password: 'correct-horse-battery',
      confirmPassword: 'correct-horse-battery',
      consentAccepted: false
    };

    const rejected = await request(context.server).post('/api/v1/auth/register').send(payload).expect(400);
    expect(error(rejected)).toBe('VALIDATION_FAILED');

    const stored = await context.prisma.user.findUnique({ where: { emailNormalized: payload.email } });
    expect(stored).toBeNull();
  });

  it('keeps unverified accounts in restricted sessions', async () => {
    const user = await createUser(context, {
      email: 'pending@example.com',
      password: 'correct-horse-battery',
      status: UserStatus.PENDING_VERIFICATION,
      verified: false,
      phone: '+15550100011'
    });

    const signedIn = await login(context, user.email, 'correct-horse-battery');
    expect(signedIn.body.data.status).toBe('VERIFICATION_REQUIRED');
    expect(signedIn.client.csrfToken).toHaveLength(43);

    const resend = await request(context.server)
      .post('/api/v1/auth/email/resend')
      .send({ email: user.email })
      .expect(202);
    expect(data(resend)).toEqual({ accepted: true });

    const me = await request(context.server)
      .get('/api/v1/auth/me')
      .set('Cookie', signedIn.client.cookie)
      .expect(403);
    expect(error(me)).toBe('AUTH_RESTRICTED_SESSION');

    const csrf = await request(context.server).get('/api/v1/auth/csrf').set('Cookie', signedIn.client.cookie).expect(403);
    expect(error(csrf)).toBe('AUTH_RESTRICTED_SESSION');

    const phone = await applyClient(
      request(context.server).post('/api/v1/auth/phone/verification/request').send({ phone: '+15550100011' }),
      signedIn.client
    ).expect(403);
    expect(error(phone)).toBe('AUTH_RESTRICTED_SESSION');

    const stepUp = await applyClient(
      request(context.server).post('/api/v1/auth/step-up').send({ password: 'correct-horse-battery' }),
      signedIn.client
    ).expect(403);
    expect(error(stepUp)).toBe('AUTH_RESTRICTED_SESSION');

    const logout = await applyClient(request(context.server).post('/api/v1/auth/logout'), signedIn.client).expect(204);
    expectClearedSessionCookie(logout);

    const sessions = await context.prisma.session.findMany({
      where: { userId: user.id },
      select: { status: true }
    });
    expect(sessions).toHaveLength(1);
    expect(sessions[0]?.status).toBe(SessionStatus.REVOKED);
    expect(
      await context.prisma.auditLog.count({
        where: { action: 'AUTH_LOGOUT', actorUserId: user.id, outcome: 'SUCCESS' }
      })
    ).toBe(1);
    await request(context.server).get('/api/v1/auth/me').set('Cookie', signedIn.client.cookie).expect(401);
  });

  it('requires CSRF and logs out an authenticated session idempotently', async () => {
    const user = await createUser(context, { email: 'logout@example.com', password: 'correct-horse-battery' });
    const signedIn = await login(context, user.email, 'correct-horse-battery');

    const withoutCsrf = await request(context.server)
      .post('/api/v1/auth/logout')
      .set('Cookie', signedIn.client.cookie)
      .expect(403);
    expect(error(withoutCsrf)).toBe('AUTH_CSRF_INVALID');
    await request(context.server).get('/api/v1/auth/me').set('Cookie', signedIn.client.cookie).expect(200);

    const logout = await applyClient(request(context.server).post('/api/v1/auth/logout'), signedIn.client).expect(204);
    expectClearedSessionCookie(logout);

    const sessions = await context.prisma.session.findMany({
      where: { userId: user.id },
      select: { status: true }
    });
    expect(sessions).toHaveLength(1);
    expect(sessions[0]?.status).toBe(SessionStatus.REVOKED);

    const replay = await applyClient(request(context.server).post('/api/v1/auth/logout'), signedIn.client).expect(401);
    expect(['AUTH_SESSION_INVALID', 'AUTH_SESSION_REVOKED', 'AUTH_SESSION_EXPIRED']).toContain(error(replay));
    expect(
      await context.prisma.auditLog.count({
        where: { action: 'AUTH_LOGOUT', actorUserId: user.id, outcome: 'SUCCESS' }
      })
    ).toBe(1);
  });

  it('activates an account through a single-use verification token', async () => {
    const user = await createUser(context, {
      email: 'verify@example.com',
      password: 'correct-horse-battery',
      status: UserStatus.PENDING_VERIFICATION,
      verified: false
    });
    const token = await issueEmailVerification(context, user.id, user.email);

    await request(context.server).post('/api/v1/auth/email/verify').send({ token }).expect(200);
    await request(context.server).post('/api/v1/auth/email/verify').send({ token }).expect(400);

    const stored = await context.prisma.user.findUnique({ where: { id: user.id } });
    expect(stored?.status).toBe('ACTIVE');
    expect(stored?.emailVerifiedAt).not.toBeNull();

    const signedIn = await login(context, user.email, 'correct-horse-battery');
    expect(signedIn.body.data.status).toBe('AUTHENTICATED');
  });

  it('requires CSRF and revokes every session after a password change', async () => {
    const user = await createUser(context, { email: 'password@example.com', password: 'correct-horse-battery' });
    const signedIn = await login(context, user.email, 'correct-horse-battery');

    const withoutCsrf = await request(context.server)
      .patch('/api/v1/auth/password')
      .set('Cookie', signedIn.client.cookie)
      .send({ currentPassword: 'correct-horse-battery', newPassword: 'another-correct-password' })
      .expect(403);
    expect(error(withoutCsrf)).toBe('AUTH_CSRF_INVALID');

    const changed = await applyClient(
      request(context.server)
        .patch('/api/v1/auth/password')
        .send({ currentPassword: 'correct-horse-battery', newPassword: 'another-correct-password' }),
      signedIn.client
    ).expect(200);
    expect(data(changed)).toEqual({ changed: true });

    await request(context.server).get('/api/v1/auth/me').set('Cookie', signedIn.client.cookie).expect(401);
    await login(context, user.email, 'correct-horse-battery').catch(() => undefined);
    const newLogin = await login(context, user.email, 'another-correct-password');
    expect(newLogin.body.data.status).toBe('AUTHENTICATED');
  });

  it('lists and revokes individual and all sessions', async () => {
    const user = await createUser(context, { email: 'sessions@example.com', password: 'correct-horse-battery' });
    const first = await login(context, user.email, 'correct-horse-battery');
    const second = await login(context, user.email, 'correct-horse-battery');

    const listed = await request(context.server).get('/api/v1/auth/sessions').set('Cookie', first.client.cookie).expect(200);
    expect(data(listed)).toHaveLength(2);

    const target = data(listed)[0] as { id: string };
    await applyClient(request(context.server).delete(`/api/v1/auth/sessions/${target.id}`), first.client).expect(204);

    const statuses = await Promise.all([
      request(context.server).get('/api/v1/auth/me').set('Cookie', first.client.cookie).then((response) => response.status),
      request(context.server).get('/api/v1/auth/me').set('Cookie', second.client.cookie).then((response) => response.status)
    ]);
    expect(statuses).toEqual(expect.arrayContaining([200, 401]));
    const activeClient = statuses[0] === 200 ? first : second;

    await applyClient(request(context.server).post('/api/v1/auth/sessions/revoke-all'), activeClient.client).expect(204);
    await request(context.server).get('/api/v1/auth/me').set('Cookie', activeClient.client.cookie).expect(401);
  });

  it('resets a password with a single-use token and invalidates sessions', async () => {
    const user = await createUser(context, { email: 'reset@example.com', password: 'correct-horse-battery' });
    const signedIn = await login(context, user.email, 'correct-horse-battery');

    await request(context.server)
      .post('/api/v1/auth/password-reset/request')
      .send({ identifier: user.email })
      .expect(202);
    const token = await context.app.get(VerificationService).issuePasswordReset(user.id, user.email);

    await request(context.server)
      .post('/api/v1/auth/password-reset/confirm')
      .send({ token, newPassword: 'reset-password-value' })
      .expect(200);

    await request(context.server).get('/api/v1/auth/me').set('Cookie', signedIn.client.cookie).expect(401);
    await login(context, user.email, 'reset-password-value');
    await request(context.server)
      .post('/api/v1/auth/password-reset/confirm')
      .send({ token, newPassword: 'another-password-value' })
      .expect(400);
  });
});
