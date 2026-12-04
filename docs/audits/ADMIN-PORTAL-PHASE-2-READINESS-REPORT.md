# Admin Portal Phase 2 Readiness Report

## Audit type and boundary

This is a read-only readiness audit performed before implementing Admin authentication or RBAC. No source code, schema, ADR, SRS, business rule, lockfile, or working-tree change was made by this audit. The only file created by this task is this report.

The audit preserves:

- G1–G8 exactly as recorded in `docs/requirements/SRS.md:629-642`.
- G4 authentication, session, MFA, rate-limit, and retention values without modification.
- G7 separate Admin Portal architecture with centralized auth and shared PostgreSQL.
- DEC-011 as partly resolved only by G7; the operational workspace remainder remains unresolved.

## Executive verdict

| Area                                      | Readiness                           | Verdict                                                                                                                                          |
| ----------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Centralized login integration             | Ready with integration work         | Backend already exposes the required centralized auth endpoints and returns roles/permissions. Admin UI forms are still sample-only.             |
| Server-side sessions and HttpOnly cookies | Implemented in backend              | G2 session model exists. Retention cleanup, cross-origin cookie strategy, and some session edge cases remain before production.                  |
| CSRF                                      | Implemented in backend              | Guard and token lifecycle exist. Admin frontend does not yet consume/refetch the token. Public state-changing routes bypass CSRF by design.      |
| Server-side Admin route protection        | Backend ready, frontend absent      | API guards enforce protected endpoints. Admin Portal has no middleware, server-side guard, or session bootstrap.                                 |
| Backend permission enforcement            | Partially ready                     | Global `PermissionsGuard` works and five admin endpoints use fine-grained permissions. Most planned admin APIs and ownership checks are missing. |
| Frontend permission-aware navigation      | Design-ready, implementation absent | Backend returns permissions; UI should use them only as display hints. No approved role-to-route matrix exists.                                  |
| Logout, expiry, unauthorized responses    | Backend mostly ready                | Codes and envelopes exist. Frontend handling, restricted logout, password-reset cookie clearing, and error-code defects remain.                  |
| Current Admin routes                      | Preview-only                        | No route is protected. All forms and dashboard content explicitly state that no session or backend data is involved.                             |
| Production auth integration               | Conditional                         | Can proceed for the approved Admin Portal shell only after integration contracts and security tests are in place.                                |
| DEC-011                                   | Partly resolved                     | Safe to proceed only with non-interactive placeholders. Operational workspace routing and role scoping remain blocked.                           |

## Answers to the requested evaluation questions

### 1. Can Admin login integrate with the existing centralized authentication backend?

Yes, at the contract level, and this is the architecture required by G7. The backend exposes `POST /api/v1/auth/login` as a public endpoint, accepts password credentials, sets the session cookie, and returns `csrfToken`, login `status`, `roleCodes`, and `permissions` (`apps/api/src/auth/auth.controller.ts:59-68`; `apps/api/src/auth/auth.service.ts:300-359`). It also exposes `GET /api/v1/auth/me`, which returns effective identity, roles, permissions, and vendor scope (`apps/api/src/auth/auth.controller.ts:87-92`; `apps/api/src/auth/auth.service.ts:362-376`).

The Admin UI cannot yet integrate because it has no API client, API base URL, credentialed request handling, CSRF handling, or session state. `AdminLoginForm` only validates locally and uses a `setTimeout`, with an explicit notice that no session was created (`apps/admin-web/components/auth/AdminLoginForm.tsx:20-49`). `apps/admin-web/package.json:11-23` declares only Next.js, React, Tailwind, and TypeScript.

Further integration preconditions:

- Define same-origin/proxy versus cross-origin cookie strategy. The backend has `SESSION_COOKIE_SAME_SITE`, `SESSION_COOKIE_DOMAIN`, and secure-cookie configuration (`apps/api/src/config/configuration.ts:162-171`), but `main.ts` does not call `app.enableCors(...)` (`apps/api/src/main.ts:9-24`) even though `.env.example` contains `CORS_ALLOWED_ORIGINS` (agent finding).
- Keep MFA handling on the backend. Login already returns `MFA_REQUIRED`, `MFA_ENROLLMENT_REQUIRED`, `VERIFICATION_REQUIRED`, or `AUTHENTICATED` states (`apps/api/src/auth/auth.service.ts:297-359`).
- Do not create a second Admin identity authority. G7 requires centralized auth and shared PostgreSQL (`docs/requirements/SRS.md:641`; `docs/architecture/SYSTEM-ARCHITECTURE.md:330`).

### 2. Are secure server-side sessions and HttpOnly cookies already implemented?

Yes, in the backend. Sessions use opaque 48-byte tokens with only a hash persisted, Redis state plus a PostgreSQL `Session` record, and cookie flags `httpOnly: true`, configurable `secure`, `sameSite`, path, domain, and max-age (`apps/api/src/auth/session.service.ts:315-333`; `apps/api/prisma/schema.prisma:188-215`). Defaults are SameSite `lax` and Secure `true`, with unsafe local cookies only under explicit non-production configuration (agent finding; `apps/api/src/config/configuration.ts:162-171`).

Idle expiry slides; absolute expiry does not extend. Privileged defaults are 30-minute idle and 8-hour absolute; customer defaults are 12-hour idle and 30-day absolute (`apps/api/src/config/configuration.ts:168-171`). Role changes bump `User.roleVersion` and revoke stale sessions (`apps/api/src/common/guards/session-auth.guard.ts:56-59`; `apps/api/src/identity/identity.service.ts:110-114`).

Remaining gaps before production:

- G4 retention values exist in config (`apps/api/src/config/configuration.ts:188-190`) but no cleanup worker was found.
- Redis is required for session resolution; no graceful degraded mode was found.
- Password reset revokes sessions but does not clear the browser cookie (agent finding).
- Restricted sessions cannot call logout because `SessionAuthGuard` rejects before the handler (`apps/api/src/common/guards/session-auth.guard.ts:84-89`).
- There is no refresh endpoint; expiry must be handled from guard responses.

### 3. Are CSRF protections available?

Yes, in the backend. `CsrfGuard` is registered globally after `SessionAuthGuard` (`apps/api/src/common/security.module.ts:22-27`) and validates `X-CSRF-Token` on non-`GET`/`HEAD`/`OPTIONS`, non-public, non-exempt requests using constant-time hash verification (`apps/api/src/common/guards/csrf.guard.ts:21-32`). The token is returned by login and `GET /auth/csrf` and is also emitted as an `x-csrf-token` response header (`apps/api/src/auth/auth.controller.ts:63-67`, `:78-85`).

Caveats:

- The Admin frontend does not read, store, send, or refresh the CSRF token.
- MFA completion rotates the session and token, so the client must refetch CSRF after MFA/session rotation (agent finding).
- Public state-changing routes bypass CSRF by design; this must be reviewed against the final public endpoint catalogue.
- No Origin/Referer validation was found.
- Logout requires CSRF but restricted sessions cannot reach logout.

This aligns with G2/G7 (`docs/architecture/SECURITY-ARCHITECTURE.md:314`, `:319`; `docs/architecture/API-DESIGN.md:510`, `:515`).

### 4. Can Admin route protection be enforced server-side?

At the API layer, yes. At the Admin frontend layer, not yet.

API protection is centralized through global guards: session authentication, CSRF, MFA, roles, permissions, and step-up are all registered as application guards (`apps/api/src/common/security.module.ts:22-27`). Admin endpoints additionally use `@RequireStepUp()` and `@Permissions(...)` (`apps/api/src/admin/admin.controller.ts:17-63`).

The Admin app has no server-side protection:

- `apps/admin-web/app/layout.tsx:13-19` only renders `<html>/<body>`.
- `apps/admin-web/app/page.tsx:1-5` only redirects `/` to `/login`; it is not a guard.
- `apps/admin-web/app/preview/dashboard/page.tsx:120-124` renders the shell directly.
- No `apps/admin-web/middleware.ts` exists.
- No session read, API client, role check, or route guard exists in `apps/admin-web`.

The future design must enforce route access server-side by validating the backend session before rendering protected Admin routes. A client-side redirect is not an authorization boundary. This is mandatory under `SEC-AUTHZ-001` (`docs/architecture/SECURITY-ARCHITECTURE.md:78`) and `API-004` (`docs/architecture/API-DESIGN.md:26`).

### 5. Do permission checks exist and are they enforced by backend endpoints?

Yes for implemented protected endpoints, but coverage is incomplete.

`PermissionsGuard` checks required permission metadata against `request.auth.permissions` on every non-public endpoint and throws `AUTHZ_FORBIDDEN` on denial (`apps/api/src/common/guards/permissions.guard.ts:9-20`). Effective permissions are derived from active roles and role-permission mappings (`apps/api/src/identity/identity.service.ts:46-85`). The Prisma schema includes `Role`, `Permission`, `RolePermission`, `UserRole`, and `Session` models with uniqueness and indexes (`apps/api/prisma/schema.prisma:124-215`), and the seed defines 14 permission codes and 9 roles (`apps/api/prisma/seed.mjs:5-20`, agent finding).

Implemented admin endpoints use fine-grained permissions:

| Endpoint                                       | Permission              | Step-up |
| ---------------------------------------------- | ----------------------- | ------- |
| `POST /api/v1/admin/users/:id/roles`           | `admin.roles.manage`    | Yes     |
| `PATCH /api/v1/admin/users/:id/status`         | `admin.users.manage`    | Yes     |
| `PATCH /api/v1/admin/role-assignments/:id`     | `admin.roles.manage`    | Yes     |
| `POST /api/v1/admin/users/:id/sessions/revoke` | `admin.sessions.revoke` | Yes     |
| `GET /api/v1/admin/audit`                      | `admin.audit.read`      | Yes     |

Evidence: `apps/api/src/admin/admin.controller.ts:17-63`.

Important gaps:

- The documented Admin API catalogue is much larger (`docs/architecture/API-DESIGN.md:284-293`); most endpoints are not implemented.
- Seeded permissions such as `admin.users.read`, `admin.vendors.approve`, `operations.warehouse.manage`, `operations.delivery.manage`, and `finance.manage` have no enforcing endpoints yet (`apps/api/prisma/seed.mjs:9-19`; agent finding).
- `hasPermission` and `canManageVendor` exist but have no call sites (`apps/api/src/identity/identity.service.ts:100-108`), so fine-grained resource ownership checks required by `SECURITY-ARCHITECTURE.md:82-84` and `API-DESIGN.md:302-308` are not yet implemented.
- `SUPER_ADMIN` bypasses roles/permissions guards (`apps/api/src/common/guards/roles.guard.ts:15`; `apps/api/src/common/guards/permissions.guard.ts:15`).
- No approved route-to-permission matrix exists; it must not be invented.

### 6. How should frontend navigation consume permissions without becoming the security boundary?

The safe pattern supported by the current code and docs is:

1. Obtain effective `roleCodes` and `permissions` from the backend via login response or `GET /api/v1/auth/me` (`apps/api/src/auth/auth.service.ts:347-359`, `:362-376`).
2. Store them only as transient display/session cache data; never as proof of authorization.
3. Filter, hide, or disable navigation items as a user-experience measure only.
4. Keep backend endpoint enforcement and server-side route checks authoritative.
5. Keep unresolved DEC-011 sections non-interactive and non-navigable.
6. Do not expose sensitive data or operational actions in navigation based solely on client permissions.

This matches `ADMIN-SITEMAP.md:192` ("UI state is never authoritative authorization"), `ADMIN-COMPONENT-SPEC.md:142` ("No permission-driven hiding as real authorization"), and `ADMIN-ACCESSIBILITY-SPEC.md:154` ("Do not use `aria-disabled` as a substitute for real backend permission enforcement").

Current Admin navigation is label-only except the dashboard specimen (`apps/admin-web/components/admin/navigation.ts:12-112`), and unresolved Support/Finance/Operations labels are intentionally not focusable links (`apps/admin-web/components/admin/AdminSidebar.tsx:30-55`). A future permission field could be added to `AdminNavChild`, but the actual permission mapping requires stakeholder approval.

### 7. How should logout, session expiry, and unauthorized responses work?

Backend behavior already defined:

- Logout: `POST /api/v1/auth/logout` revokes the current session hash, clears the cookie, audits the event, and returns 204 (`apps/api/src/auth/auth.controller.ts:70-76`; agent finding on `auth.service.ts:385-395`). It requires `session.manage` and CSRF.
- Session expiry: guard returns 401 with `AUTH_SESSION_EXPIRED`, `AUTH_SESSION_REVOKED`, or `AUTH_SESSION_INVALID` (`apps/api/src/common/guards/session-auth.guard.ts:31-45`).
- Restricted/unverified sessions: 403 `AUTH_RESTRICTED_SESSION` or `AUTH_ACCOUNT_NOT_VERIFIED` (`apps/api/src/common/guards/session-auth.guard.ts:84-89`).
- MFA: 403 `AUTH_MFA_REQUIRED` (`apps/api/src/common/guards/mfa.guard.ts:9-16`).
- Step-up: 403 `AUTH_STEP_UP_REQUIRED` (`apps/api/src/common/guards/step-up.guard.ts:9-15`).
- Permission denial: 403 `AUTHZ_FORBIDDEN` (`apps/api/src/common/guards/permissions.guard.ts:17-19`).
- Error envelope: `{ error: { code, message, details?, requestId, timestamp } }`; 5xx responses are generic and do not expose stack traces (`apps/api/src/common/filters/all-exceptions.filter.ts:15-21`, `:29-42`, `:75-80`).

Required frontend behavior before production:

- On 401: clear cached identity/permissions, stop rendering protected data, and redirect to sign-in with a generic message.
- On `AUTH_MFA_REQUIRED`: route to the MFA challenge flow, then refresh CSRF and identity.
- On `AUTH_STEP_UP_REQUIRED`: trigger the approved step-up flow before retrying the sensitive action.
- On `AUTHZ_FORBIDDEN`: render the static permission-denied state without revealing protected content.
- Never interpret client state as proof that a session is valid; revalidate with the backend on protected route entry.
- Do not expose raw backend error details or codes as sensitive diagnostics beyond what the UI needs.

Known defects to fix before integration is considered production-ready:

- Restricted sessions cannot call logout.
- Password reset revokes sessions without clearing the cookie.
- `AuthController.principal()` throws a plain `Error`, which maps to 500 instead of 401 (`apps/api/src/admin/admin.controller.ts:65-67`; `apps/api/src/common/filters/all-exceptions.filter.ts:44-80`).
- Rate-limit `retryAfterMs` is computed but no `Retry-After` header was found (agent finding).

### 8. Are current Admin routes preview-only or protected?

They are preview-only and explicitly not protected.

- `/` redirects to `/login` but performs no session check (`apps/admin-web/app/page.tsx:1-5`).
- `/login`, `/mfa`, `/forgot-password`, and `/unauthorized` are sample-only screens; login/MFA/recovery use local validation and simulated delays (`apps/admin-web/components/auth/AdminLoginForm.tsx:20-49`; agent finding for `MfaForm.tsx` and `ForgotPasswordForm.tsx`).
- `/preview/dashboard` renders fictional metrics and states with a visible preview banner (`apps/admin-web/app/preview/dashboard/page.tsx:120-124`; `apps/admin-web/components/admin/PreviewBanner.tsx:8-11`).
- No API calls, cookies, tokens, session reads, middleware, or role checks exist in `apps/admin-web`.
- `ADMIN-SITEMAP.md:105-125` confirms these are sample/preview routes and that future routes are planned IA only.

The preview banner and "no backend request was made" notices must remain until real server validation is implemented.

### 9. What is missing before production authentication integration?

#### P0 — required before any real Admin session is accepted

- Approved integration contract: same-origin/proxy or explicit CORS with credentials; cookie domain, SameSite, Secure, and path behavior must be verified without weakening G2/G4 (`apps/api/src/main.ts:9-24`; `apps/api/src/config/configuration.ts:162-171`).
- Admin frontend API client with `credentials: "include"`, CSRF header handling, response-envelope parsing, and error-code handling.
- Server-side route protection for Admin routes. Client-only guards are insufficient.
- CSRF lifecycle after login, MFA completion, session rotation, and 403 `AUTH_CSRF_INVALID`.
- Approved role-to-permission-to-route matrix. Current docs explicitly leave the matrix backend-dependent (`ADMIN-SITEMAP.md:224`; `ADMIN-COMPONENT-SPEC.md:142`).
- Admin-web tests for login, MFA, logout, CSRF, expiry, permission-denied, deep links, and cross-user access. No test script or test files exist in `apps/admin-web`.

#### P0/P1 — required before production release

- Resolve the DEC-011 remainder or keep all affected areas non-interactive.
- Implement missing documented Admin, finance, support, warehouse, and audit endpoints with `@Permissions`, step-up where required, ownership checks, and audit records.
- Implement G4 retention jobs; configuration exists but no worker was found.
- Implement notification delivery. Current email/SMS delivery is stubbed, so password reset and verification flows are not production-ready (agent finding).
- Add rate-limit coverage and `Retry-After`; current limits exist for login, MFA, resend, and password reset, but not globally (`apps/api/src/common/services/rate-limit.service.ts`; agent finding).
- Fix restricted logout, password-reset cookie clearing, and plain-error-to-500 defect.
- Decide CORS/Helmet CSP posture; Swagger currently hardcodes `tradeorbit_session` despite configurable cookie name (`apps/api/src/main.ts:30`).
- Publish a checked-in OpenAPI artifact or generated client types; no shared DTO package exists.

#### Not required for foundational preview continuation

- Vendor/Customer portal changes.
- Shared component package.
- New authentication authority.
- New role or permission values not already approved.
- Real order, refund, payout, commission, or configuration behavior.

### 10. Can the current implementation safely proceed without resolving DEC-011?

Limited yes, with strict boundaries.

The approved part of DEC-011 is G7: a separate Admin Portal with centralized auth and shared PostgreSQL (`docs/requirements/SRS.md:641`). Foundational auth integration may proceed for that approved Admin Portal and its already documented preview shell/dashboard, provided:

- G1–G8 are preserved unchanged.
- Support, Warehouse/Fulfilment, Delivery/Logistics, and Finance remain non-interactive planning labels with no routes or click targets.
- "Operations" is not treated as an authoritative workspace or role label (`docs/audits/ADMIN-P0-STAKEHOLDER-APPROVAL-PACK.md:74`, `:81`).
- No role-to-route permissions are invented.
- No operational API access, staff-user relationship, or workspace ownership is assumed.

It is not safe to proceed with navigable operational workspaces, role/route matrices, API portal-access rules, or "Operations" as an authoritative label until stakeholders resolve the remainder. Evidence: `SRS.md:614`, `:641`; `SYSTEM-ARCHITECTURE.md:68`, `:92`; `ADMIN-P0-STAKEHOLDER-APPROVAL-PACK.md:54-147`; `ADMIN-DECISION-RESOLUTION-REPORT.md:108-151`.

## G1–G8 preservation check

| Gate | Approved decision                                                                        | Audit treatment                                                                                                 |
| ---- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| G1   | Centralized role MFA policy and step-up                                                  | Backend MFA/step-up guards already exist; no values changed. Delivery/Logistics exception remains configurable. |
| G2   | Redis-backed server sessions, HttpOnly cookies, CSRF                                     | Backend implements this; no alternate token/session model proposed.                                             |
| G3   | Unverified sessions limited to verification/resend                                       | Backend restricted-session guard exists; frontend must not bypass it.                                           |
| G4   | Approved Argon2id, TTL, lockout, MFA, recovery, resend, retention, no-log-secrets values | Config matches documented defaults; no values changed. Retention job gap identified.                            |
| G5   | Guest checkout with secure identity                                                      | Out of scope for Admin Portal; preserved.                                                                       |
| G6   | Optional Google sign-in with explicit linking                                            | Out of scope for Admin Portal; preserved.                                                                       |
| G7   | Separate Admin Portal with centralized auth and shared PostgreSQL                        | Audit recommends one auth authority only; no separate Admin auth model.                                         |
| G8   | pnpm workspaces monorepo                                                                 | No dependency or workspace change made.                                                                         |

Canonical evidence: `docs/requirements/SRS.md:629-642`; `docs/architecture/SYSTEM-ARCHITECTURE.md:318-331`; `docs/architecture/SECURITY-ARCHITECTURE.md:307-320`; `docs/architecture/API-DESIGN.md:503-516`.

## Blockers and dependencies

### Blockers for production authentication integration

1. No approved Admin role-to-permission-to-route matrix.
2. No server-side Admin route guard or session bootstrap in `apps/admin-web`.
3. No Admin API client/CSRF lifecycle.
4. Cross-origin cookie/CORS strategy not resolved in code.
5. DEC-011 operational workspace remainder unresolved.
6. Admin endpoint coverage and ownership checks incomplete.
7. G4 retention jobs and production notification delivery absent.

### Dependencies

- Centralized auth endpoints and guards in `apps/api`.
- Redis-backed session store and PostgreSQL session/RBAC tables.
- Shared `GET /auth/me` permission payload.
- Backend audit pipeline for privileged actions.
- Stakeholder decision for DEC-011 remainder.
- ADR review if any portal/auth boundary changes are proposed (`docs/architecture/SYSTEM-ARCHITECTURE.md:279`; `docs/audits/ADMIN-P0-STAKEHOLDER-APPROVAL-PACK.md:106-111`).

## Risks

| Risk                                                    | Impact                                                      | Mitigation                                                                      |
| ------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Client-side permission display treated as authorization | Unauthorized access to Admin screens or actions             | Server-side route checks and backend endpoint guards remain authoritative.      |
| CSRF token not refreshed after MFA/session rotation     | Legitimate mutations fail or unsafe workarounds appear      | Refetch `GET /auth/csrf` after login/MFA/rotation.                              |
| Cross-origin cookie misconfiguration                    | Login fails silently or requires insecure cookie relaxation | Decide same-origin/proxy or explicit credentialed CORS with Secure cookies.     |
| Unresolved DEC-011 interpreted as approval              | Duplicate authorities or unintended operational access      | Keep placeholders non-interactive; require stakeholder decision.                |
| Incomplete endpoint permission coverage                 | Broken access control in later Admin modules                | Add `@Permissions`, step-up, ownership checks, and negative tests per endpoint. |
| Stale frontend permission cache after role change       | UI shows unavailable actions                                | Revalidate via backend; respect 401 role-version revocation.                    |
| Retention/rate-limit gaps                               | G4 non-compliance and operational abuse                     | Implement retention jobs, global/endpoint rate limits, and `Retry-After`.       |
| Notification stub                                       | Password reset/verification not production-safe             | Implement approved provider integration before enabling those flows.            |
| Preview screens mistaken for protected screens          | False assurance during testing                              | Keep preview labels until real server validation exists.                        |

## Recommended implementation sequence

1. **Decision freeze and contract definition**
   - Preserve G1–G8 and G4 values.
   - Record DEC-011 as unresolved for operational workspaces.
   - Approve the auth integration contract: routes, cookie behavior, CSRF lifecycle, and error-code handling. Use an ADR if any G7 boundary changes are proposed.

2. **Admin frontend foundation**
   - Add a server-side session bootstrap using backend `GET /auth/me`.
   - Add server-side route protection before protected Admin pages render.
   - Add a typed API client with credentialed requests and `X-CSRF-Token`.
   - Keep all unauthorized states generic and non-revealing.

3. **Auth flow wiring**
   - Connect login to `POST /auth/login`.
   - Handle `MFA_REQUIRED`, `MFA_ENROLLMENT_REQUIRED`, `VERIFICATION_REQUIRED`, and `AUTHENTICATED`.
   - Connect MFA, logout, and session-expiry handling.
   - Refetch CSRF and identity after MFA or session rotation.
   - Remove preview-only copy only after server validation is real.

4. **Permission-aware navigation**
   - Use backend permissions only for display filtering.
   - Add an approved permission mapping to navigation items; do not invent one.
   - Keep DEC-011 placeholders non-interactive until resolved.

5. **Backend completeness and hardening**
   - Implement missing Admin APIs from `API-DESIGN.md:284-293` with fine-grained permissions, step-up, ownership checks, audit records, and validation.
   - Fix restricted logout, password-reset cookie clearing, plain `Error` to 401 mapping, Swagger cookie-name drift, and `Retry-After`.
   - Implement G4 retention jobs and notification delivery.
   - Add CORS/Helmet CSP decisions that do not weaken centralized session security.

6. **Security verification**
   - Unit tests for auth/session/permission logic.
   - Integration tests for CSRF, MFA, step-up, role-version revocation, logout, expiry, and cross-user denial.
   - End-to-end Admin journeys including deep links, unauthorized access, and session expiry.
   - Negative tests for mass assignment, tampered cookies, missing CSRF tokens, stale permissions, and role escalation.

7. **DEC-011-dependent phase**
   - Only after stakeholder approval, introduce Support/Warehouse/Delivery/Finance workspace placement and any authoritative replacement for "Operations".
   - Update navigation, route guards, API portal access, and staff-user scoping together.

## Git status verification

Git status was inspected read-only. Pre-existing working-tree changes were preserved and not modified by this audit, including changed files under `apps/customer-web/`, `.env.example`, and `pnpm-lock.yaml`, plus untracked `apps/admin-web/` and prior audit artifacts. This report is the only new file created by this task. No commit or push was performed.
