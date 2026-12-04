import request from 'supertest';
import {
  applyClient,
  createTestContext,
  data,
  enrollAdmin,
  error,
  extractClient,
  extractCookie,
  login,
  ResponseLike,
  refreshCsrf,
  resetState,
  seedRoles,
  TestContext,
  totpCode
} from './helpers';

describe('MFA integration', () => {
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

  it('enrolls with TOTP and rejects a replayed challenge code', async () => {
    const enrolled = await enrollAdmin(context);
    expect(enrolled.recoveryCodes).toHaveLength(10);

    const challenge = await login(context, enrolled.user.email, 'admin-password-123');
    expect(challenge.body.data.status).toBe('MFA_REQUIRED');
    expect(challenge.body.data.challengeToken).toHaveLength(43);

    const code = totpCode(enrolled.secret, Date.now() + 30_000);
    const verified = await request(context.server)
      .post('/api/v1/auth/mfa/verify')
      .send({ challengeToken: challenge.body.data.challengeToken, code })
      .expect(200);
    expect(data(verified)).toEqual({ requiresMfa: true });

    const verifiedClient = { ...extractClient(challenge.response), cookie: extractCookie(verified as unknown as ResponseLike) };
    await refreshCsrf(context, verifiedClient);
    await request(context.server).get('/api/v1/auth/me').set('Cookie', verifiedClient.cookie).expect(200);

    const replayChallenge = await login(context, enrolled.user.email, 'admin-password-123');
    const replay = await request(context.server)
      .post('/api/v1/auth/mfa/verify')
      .send({ challengeToken: replayChallenge.body.data.challengeToken, code })
      .expect(400);
    expect(error(replay)).toBe('AUTH_MFA_INVALID');
  });

  it('verifies a TOTP challenge and advances the accepted step', async () => {
    const enrolled = await enrollAdmin(context, 'totp-success@example.com');
    const challenge = await login(context, enrolled.user.email, 'admin-password-123');
    const code = totpCode(enrolled.secret, Date.now() + 30_000);

    const verified = await request(context.server)
      .post('/api/v1/auth/mfa/verify')
      .send({ challengeToken: challenge.body.data.challengeToken, code })
      .expect(200);
    expect(data(verified)).toEqual({ requiresMfa: true });

    const enrollment = await context.prisma.mfaEnrollment.findUniqueOrThrow({
      where: { userId: enrolled.user.id }
    });
    expect(enrollment.lastUsedTotpStep).not.toBeNull();
  });

  it('rejects reuse of the same TOTP step', async () => {
    const enrolled = await enrollAdmin(context, 'totp-reuse@example.com');
    const code = totpCode(enrolled.secret, Date.now() + 30_000);
    const firstChallenge = await login(context, enrolled.user.email, 'admin-password-123');

    await request(context.server)
      .post('/api/v1/auth/mfa/verify')
      .send({ challengeToken: firstChallenge.body.data.challengeToken, code })
      .expect(200);

    const secondChallenge = await login(context, enrolled.user.email, 'admin-password-123');
    const reused = await request(context.server)
      .post('/api/v1/auth/mfa/verify')
      .send({ challengeToken: secondChallenge.body.data.challengeToken, code })
      .expect(400);
    expect(error(reused)).toBe('AUTH_MFA_INVALID');
  });

  it('allows only one concurrent TOTP use across separate challenges', async () => {
    const enrolled = await enrollAdmin(context, 'totp-concurrent-step@example.com');
    const code = totpCode(enrolled.secret, Date.now() + 30_000);
    const firstChallenge = await login(context, enrolled.user.email, 'admin-password-123');
    const secondChallenge = await login(context, enrolled.user.email, 'admin-password-123');

    const [first, second] = await Promise.all([
      request(context.server)
        .post('/api/v1/auth/mfa/verify')
        .send({ challengeToken: firstChallenge.body.data.challengeToken, code }),
      request(context.server)
        .post('/api/v1/auth/mfa/verify')
        .send({ challengeToken: secondChallenge.body.data.challengeToken, code })
    ]);

    expect([first.status, second.status].sort((a, b) => a - b)).toEqual([200, 400]);
    const failed = first.status === 400 ? first : second;
    expect(error(failed)).toBe('AUTH_MFA_INVALID');

    const enrollment = await context.prisma.mfaEnrollment.findUniqueOrThrow({
      where: { userId: enrolled.user.id }
    });
    expect(enrollment.lastUsedTotpStep).not.toBeNull();
  });

  it('allows only one concurrent TOTP use for the same challenge', async () => {
    const enrolled = await enrollAdmin(context, 'totp-concurrent-challenge@example.com');
    const challenge = await login(context, enrolled.user.email, 'admin-password-123');
    const code = totpCode(enrolled.secret, Date.now() + 30_000);

    const [first, second] = await Promise.all([
      request(context.server)
        .post('/api/v1/auth/mfa/verify')
        .send({ challengeToken: challenge.body.data.challengeToken, code }),
      request(context.server)
        .post('/api/v1/auth/mfa/verify')
        .send({ challengeToken: challenge.body.data.challengeToken, code })
    ]);

    expect([first.status, second.status].sort((a, b) => a - b)).toEqual([200, 400]);
    const failed = first.status === 400 ? first : second;
    expect(['AUTH_MFA_INVALID', 'AUTH_TOKEN_INVALID']).toContain(error(failed));
  });

  it('rejects stale TOTP steps after a newer step is accepted', async () => {
    const enrolled = await enrollAdmin(context, 'totp-stale@example.com');
    const currentStep = Math.floor(Date.now() / 30_000);
    await context.prisma.mfaEnrollment.update({
      where: { userId: enrolled.user.id },
      data: { lastUsedTotpStep: currentStep + 1 }
    });
    const challenge = await login(context, enrolled.user.email, 'admin-password-123');

    const stale = await request(context.server)
      .post('/api/v1/auth/mfa/verify')
      .send({ challengeToken: challenge.body.data.challengeToken, code: totpCode(enrolled.secret, currentStep * 30_000) })
      .expect(400);
    expect(error(stale)).toBe('AUTH_MFA_INVALID');
  });

  it('accepts a recovery code once', async () => {
    const enrolled = await enrollAdmin(context);
    const firstChallenge = await login(context, enrolled.user.email, 'admin-password-123');
    const recoveryCode = enrolled.recoveryCodes[0] as string;

    const recovered = await request(context.server)
      .post('/api/v1/auth/mfa/recovery')
      .send({ challengeToken: firstChallenge.body.data.challengeToken, recoveryCode })
      .expect(200);
    expect(data(recovered)).toEqual({ requiresMfa: true });

    const secondChallenge = await login(context, enrolled.user.email, 'admin-password-123');
    const reused = await request(context.server)
      .post('/api/v1/auth/mfa/recovery')
      .send({ challengeToken: secondChallenge.body.data.challengeToken, recoveryCode })
      .expect(400);
    expect(error(reused)).toBe('AUTH_MFA_RECOVERY_INVALID');
  });

  it('allows only one concurrent recovery-code use across separate challenges', async () => {
    const enrolled = await enrollAdmin(context, 'recovery-concurrent@example.com');
    const firstChallenge = await login(context, enrolled.user.email, 'admin-password-123');
    const secondChallenge = await login(context, enrolled.user.email, 'admin-password-123');
    const recoveryCode = enrolled.recoveryCodes[0] as string;

    const [first, second] = await Promise.all([
      request(context.server)
        .post('/api/v1/auth/mfa/recovery')
        .send({ challengeToken: firstChallenge.body.data.challengeToken, recoveryCode }),
      request(context.server)
        .post('/api/v1/auth/mfa/recovery')
        .send({ challengeToken: secondChallenge.body.data.challengeToken, recoveryCode })
    ]);

    expect([first.status, second.status].sort((a, b) => a - b)).toEqual([200, 400]);
    const failed = first.status === 400 ? first : second;
    expect(error(failed)).toBe('AUTH_MFA_RECOVERY_INVALID');

    const usedCodes = await context.prisma.mfaRecoveryCode.count({
      where: { userId: enrolled.user.id, usedAt: { not: null } }
    });
    expect(usedCodes).toBe(1);
  });

  it('allows only one concurrent recovery-code use for the same challenge', async () => {
    const enrolled = await enrollAdmin(context, 'recovery-concurrent-challenge@example.com');
    const challenge = await login(context, enrolled.user.email, 'admin-password-123');
    const recoveryCode = enrolled.recoveryCodes[0] as string;

    const [first, second] = await Promise.all([
      request(context.server)
        .post('/api/v1/auth/mfa/recovery')
        .send({ challengeToken: challenge.body.data.challengeToken, recoveryCode }),
      request(context.server)
        .post('/api/v1/auth/mfa/recovery')
        .send({ challengeToken: challenge.body.data.challengeToken, recoveryCode })
    ]);

    expect([first.status, second.status].sort((a, b) => a - b)).toEqual([200, 400]);
    const failed = first.status === 400 ? first : second;
    expect(error(failed)).toBe('AUTH_TOKEN_INVALID');

    const usedCodes = await context.prisma.mfaRecoveryCode.count({
      where: { userId: enrolled.user.id, usedAt: { not: null } }
    });
    expect(usedCodes).toBe(1);
  });

  it('locks MFA recovery after the approved failed-attempt limit', async () => {
    const enrolled = await enrollAdmin(context, 'recovery-lockout@example.com');
    const challenge = await login(context, enrolled.user.email, 'admin-password-123');

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const failed = await request(context.server)
        .post('/api/v1/auth/mfa/recovery')
        .send({ challengeToken: challenge.body.data.challengeToken, recoveryCode: 'invalid-recovery-code' })
        .expect(400);
      expect(error(failed)).toBe('AUTH_MFA_RECOVERY_INVALID');
    }

    const locked = await request(context.server)
      .post('/api/v1/auth/mfa/recovery')
      .send({ challengeToken: challenge.body.data.challengeToken, recoveryCode: 'invalid-recovery-code' })
      .expect(429);
    expect(error(locked)).toBe('AUTH_MFA_INVALID');
  });

  it('rate limits MFA recovery attempts across challenges for the same enrollment', async () => {
    const enrolled = await enrollAdmin(context, 'recovery-rate-limit@example.com');

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const challenge = await login(context, enrolled.user.email, 'admin-password-123');
      const failed = await request(context.server)
        .post('/api/v1/auth/mfa/recovery')
        .send({ challengeToken: challenge.body.data.challengeToken, recoveryCode: 'invalid-recovery-code' })
        .expect(400);
      expect(error(failed)).toBe('AUTH_MFA_RECOVERY_INVALID');
    }

    const finalChallenge = await login(context, enrolled.user.email, 'admin-password-123');
    const limited = await request(context.server)
      .post('/api/v1/auth/mfa/recovery')
      .send({ challengeToken: finalChallenge.body.data.challengeToken, recoveryCode: 'invalid-recovery-code' })
      .expect(429);
    expect(error(limited)).toBe('AUTH_RATE_LIMITED');
  });

  it('locks MFA OTP verification after the approved failed-attempt limit', async () => {
    const enrolled = await enrollAdmin(context, 'otp-lockout@example.com');
    const challenge = await login(context, enrolled.user.email, 'admin-password-123');

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const failed = await request(context.server)
        .post('/api/v1/auth/mfa/verify')
        .send({ challengeToken: challenge.body.data.challengeToken, code: '000000' })
        .expect(400);
      expect(error(failed)).toBe('AUTH_MFA_INVALID');
    }

    const locked = await request(context.server)
      .post('/api/v1/auth/mfa/verify')
      .send({ challengeToken: challenge.body.data.challengeToken, code: '000000' })
      .expect(429);
    expect(error(locked)).toBe('AUTH_MFA_INVALID');
  });

  it('requires step-up before privileged admin access', async () => {
    const enrolled = await enrollAdmin(context);
    const challenge = await login(context, enrolled.user.email, 'admin-password-123');
    const code = totpCode(enrolled.secret, Date.now() + 30_000);
    const verified = await request(context.server)
      .post('/api/v1/auth/mfa/verify')
      .send({ challengeToken: challenge.body.data.challengeToken, code })
      .expect(200);
    const client = { ...extractClient(challenge.response), cookie: extractCookie(verified as unknown as ResponseLike) };
    await refreshCsrf(context, client);

    const withoutStepUp = await request(context.server)
      .get('/api/v1/admin/audit')
      .set('Cookie', client.cookie)
      .expect(403);
    expect(error(withoutStepUp)).toBe('AUTH_STEP_UP_REQUIRED');

    await context.prisma.mfaEnrollment.update({
      where: { userId: enrolled.user.id },
      data: { lastUsedTotpStep: null }
    });
    const steppedUp = await applyClient(
      request(context.server)
        .post('/api/v1/auth/step-up')
        .send({ password: 'admin-password-123', code: totpCode(enrolled.secret) }),
      client
    ).expect(200);
    expect(data(steppedUp).stepUpUntil).toBeDefined();

    const audit = await request(context.server).get('/api/v1/admin/audit').set('Cookie', client.cookie).expect(200);
    expect(Array.isArray(data(audit))).toBe(true);
  });
});
