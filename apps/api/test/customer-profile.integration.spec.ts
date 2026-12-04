import request from 'supertest';
import { ConsentStatus, UserStatus } from '@prisma/client';
import { createTestContext, createUser, data, error, login, resetState, seedRoles, TestContext } from './helpers';

/**
 * Creates a consent record owned by a specific test user.
 * Inputs: context (test Prisma/Redis/app), userId (owner), overrides (optional fields).
 * Steps: merge defaults, insert ConsentRecord via Prisma, return row.
 * Output: created ConsentRecord. Errors/side effects: writes test DB.
 */
async function createConsent(
  context: TestContext,
  userId: string,
  overrides: Partial<{ purpose: string; channel: string; status: ConsentStatus; source: string; withdrawnAt: Date | null }> = {}
) {
  // Insert consent owned by userId so GET /me ownership filtering can be verified.
  return context.prisma.consentRecord.create({
    data: {
      userId,
      purpose: overrides.purpose ?? 'MARKETPLACE_ACCOUNT',
      channel: overrides.channel ?? 'EMAIL',
      status: overrides.status ?? ConsentStatus.GRANTED,
      source: overrides.source ?? 'REGISTRATION_FORM',
      withdrawnAt: overrides.withdrawnAt ?? null
    }
  });
}

/**
 * Integration suite for read-only GET /api/v1/me.
 * Inputs: none. Steps: boot app, reset per test, assert contract/security. Output: passing tests.
 * Errors/side effects: requires API integration test DB/Redis env.
 */
// Callback: defines integration suite. Inputs none; registers hooks/tests; side effect creates Jest suite.
describe('customer profile integration', /* suite callback */ function customerProfileIntegrationSuite() {
  let context: TestContext;

  /**
   * Boots test app and seeds roles before suite.
   * Inputs: none. Steps: create context, seed roles. Output: initialized context.
   * Errors/side effects: allocates app resources.
   */
  // Callback: runs before suite. Inputs none, creates test context/seeds roles, returns Promise<void>, errors if test env unavailable.
  beforeAll(/* beforeAll callback */ async function beforeAllCustomerProfile() {
    // Create Nest app with real guards/interceptors.
    context = await createTestContext();
    // Seed permissions required by session/profile guards.
    await seedRoles(context);
  });

  /**
   * Closes test app after suite.
   * Inputs: none. Steps: close app. Output: none. Side effects: releases resources.
   */
  // Callback: runs after suite. Inputs none, closes app, returns Promise<void>, side effect releases resources.
  afterAll(/* afterAll callback */ async function afterAllCustomerProfile() {
    // Close app to avoid open handle leaks.
    await context.app.close();
  });

  /**
   * Resets DB/Redis before each test.
   * Inputs: none. Steps: truncate DB tables, flush Redis. Output: clean state.
   * Errors/side effects: destructive to test data only.
   */
  // Callback: runs before each test. Inputs none, resets DB/Redis, returns Promise<void>, side effect clears test state.
  beforeEach(/* beforeEach callback */ async function beforeEachCustomerProfile() {
    // Ensure isolation between tests.
    await resetState(context);
  });

  /**
   * Verifies authenticated customer gets own approved profile and consent fields only.
   * Inputs: authenticated session cookie. Steps: create user/consents, login, GET /me, assert fields.
   * Output: 200 with approved fields. Errors/side effects: read-only endpoint.
   */
  // Callback: verifies approved read-only profile/consent response and field privacy. Inputs closure fixtures; output Promise<void>; fails on assertion mismatch.
  it('returns authenticated customer profile and consent records without sensitive fields', /* test callback */ async function returnsOwnProfile() {
    // Arrange: customer with two consent records.
    const user = await createUser(context, { email: 'profile@example.com', password: 'correct-horse-battery', phone: '+15550100999' });
    await createConsent(context, user.id, { purpose: 'MARKETPLACE_ACCOUNT', channel: 'EMAIL' });
    await createConsent(context, user.id, { purpose: 'MARKETING', channel: 'SMS', status: ConsentStatus.WITHDRAWN, withdrawnAt: new Date('2026-01-02T00:00:00.000Z') });

    // Act: call read-only profile endpoint as authenticated owner.
    const signedIn = await login(context, user.email, 'correct-horse-battery');
    const response = await request(context.server).get('/api/v1/me').set('Cookie', signedIn.client.cookie).expect(200);

    // Assert: approved profile fields present, sensitive/internal fields absent.
    const body = data(response);
    expect(body.profile).toMatchObject({ id: user.id, email: 'profile@example.com', phone: '+15550100999', firstName: 'Test', lastName: 'User', status: UserStatus.ACTIVE });
    expect(body.profile).not.toHaveProperty('passwordHash');
    expect(body.profile).not.toHaveProperty('roleCodes');
    expect(body.profile).not.toHaveProperty('permissions');
    expect(body.profile).not.toHaveProperty('vendorIds');
    expect(body.profile).not.toHaveProperty('failedLoginCount');
    expect(body.profile).not.toHaveProperty('roleVersion');

    // Assert: consent records are owned records with approved fields only.
    expect(body.consents).toHaveLength(2);
    for (const consent of body.consents) {
      expect(consent).not.toHaveProperty('userId');
      expect(Object.keys(consent).sort()).toEqual(['channel', 'id', 'purpose', 'recordedAt', 'source', 'status', 'withdrawnAt'].sort());
    }
  });

  /**
   * Verifies unauthenticated access is rejected.
   * Inputs: no session. Steps: GET /me. Output: 401 AUTH_SESSION_INVALID.
   * Errors/side effects: none.
   */
  // Callback: verifies unauthenticated GET /me is rejected. Inputs none; output Promise<void>; fails on unexpected status/code.
  it('rejects unauthenticated access', /* test callback */ async function rejectsUnauthenticated() {
    // Act: request without auth cookie.
    const response = await request(context.server).get('/api/v1/me').expect(401);
    // Assert: standard auth error.
    expect(error(response)).toBe('AUTH_SESSION_INVALID');
  });

  /**
   * Verifies customer data isolation.
   * Inputs: user A session. Steps: create A/B+consents, login A, GET /me, assert no B data.
   * Output: only A data. Errors/side effects: read-only.
   */
  // Callback: verifies cross-user data isolation. Inputs closure fixtures; output Promise<void>; fails if other user data leaks.
  it('isolates profile data to the authenticated customer', /* test callback */ async function isolatesCustomerData() {
    // Arrange: two customers with distinct consent records.
    const userA = await createUser(context, { email: 'a@example.com', password: 'correct-horse-battery' });
    const userB = await createUser(context, { email: 'b@example.com', password: 'correct-horse-battery' });
    await createConsent(context, userA.id, { purpose: 'A_PURPOSE' });
    await createConsent(context, userB.id, { purpose: 'B_PURPOSE' });

    // Act: request as user A.
    const signedIn = await login(context, userA.email, 'correct-horse-battery');
    const response = await request(context.server).get('/api/v1/me').set('Cookie', signedIn.client.cookie).expect(200);

    // Assert: response contains only A-owned data.
    const body = data(response);
    expect(body.profile.id).toBe(userA.id);
    expect(body.consents).toEqual([expect.objectContaining({ purpose: 'A_PURPOSE' })]);
    expect(JSON.stringify(body)).not.toContain(userB.id);
    expect(JSON.stringify(body)).not.toContain('B_PURPOSE');
  });

  /**
   * Verifies legacy GET /api/v1/auth/me remains unchanged.
   * Inputs: authenticated session. Steps: login, GET /auth/me, assert identity fields.
   * Output: legacy identity payload. Errors/side effects: read-only.
   */
  // Callback: verifies legacy /auth/me contract remains. Inputs closure fixtures; output Promise<void>; fails on contract drift.
  it('keeps GET /api/v1/auth/me unchanged', /* test callback */ async function keepsLegacyAuthMe() {
    // Arrange/Act: call existing auth/me endpoint.
    const user = await createUser(context, { email: 'legacy@example.com', password: 'correct-horse-battery' });
    const signedIn = await login(context, user.email, 'correct-horse-battery');
    const response = await request(context.server).get('/api/v1/auth/me').set('Cookie', signedIn.client.cookie).expect(200);

    // Assert: legacy identity contract still present.
    expect(data(response)).toEqual(expect.objectContaining({ id: user.id, email: 'legacy@example.com', roleCodes: expect.arrayContaining(['CUSTOMER']), permissions: expect.arrayContaining(['profile.read']) }));
  });
});
