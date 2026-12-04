# Admin Authentication Integration — Implementation Readiness Plan

Status: DOCUMENTATION ONLY — IMPLEMENTATION NOT AUTHORIZED

Date: 2026-11-29

Purpose: convert the recorded project-owner decisions into a source-linked readiness plan for connecting `apps/admin-web` to the centralized NestJS authentication API. This plan records current implementation findings, backend defects, frontend integration work, typed API-client contracts, security requirements, test strategy, dependency order, acceptance criteria, and remaining blockers.

This plan does not implement authentication. It does not authorize Phase 2 work, source changes, environment-value changes, schema changes, API behavior changes, ADR creation, role-to-route permissions, evidence acceptance, production release, commit, stage, or push. G1–G8, G4 values, G7, and `DEC-011` remain unchanged.

## 1. Readiness verdict

| Area                      | Readiness       | Basis                                                                                                                                                                                                 |
| ------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Decision direction        | READY           | B1–B5 are `DECIDED` in `docs/audits/ADMIN-PORTAL-AUTH-CI-05-06-STAKEHOLDER-ANSWER-RECORD.md:50-58`.                                                                                                   |
| Contract words            | PARTIALLY READY | B5 accepts the browser/server client boundary at `:270-312`, but the integration contract remains `PROPOSED — NOT APPROVED` at `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:3-9`.                       |
| Current Admin frontend    | NOT READY       | No rewrite, API client, cookie forwarding, envelope parsing, server guard, or tests exist. Forms are local simulations.                                                                               |
| Current API auth boundary | NOT READY       | Known backend defects remain: restricted logout, reset cookie clearing, plain-error mapping, `Retry-After`, retention jobs, notification delivery, Swagger cookie-name drift, and missing `no-store`. |
| Security evidence         | NOT READY       | CI-05 is `UNVERIFIED`, CI-06 is `FAIL`, and `REC-01` / `REC-02` are `PENDING` at `docs/audits/ADMIN-PORTAL-AUTH-CI-05-06-EVIDENCE-REVIEW.md:28-38` and the decision record at `:57-58`.               |
| Role/RBAC scope           | NOT READY       | No approved role-to-route matrix exists; `DEC-011` remains unresolved.                                                                                                                                |
| Overall implementation    | NOT READY       | The project owner has selected the direction, but explicit implementation authorization, owners, backend fixes, transport proof, evidence gates, and role-matrix decisions are still required.        |

The correct next action is planning and approval only. No source file should be changed from this document alone.

## 2. Authority and source-of-truth baseline

- Current decision source: `docs/audits/ADMIN-PORTAL-AUTH-CI-05-06-STAKEHOLDER-ANSWER-RECORD.md`.
- Current decision summary: `docs/audits/ADMIN-PORTAL-AUTH-CI-05-06-STAKEHOLDER-HANDOFF.md:17-27`.
- Contract design source: `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md`.
- Findings and dependency source: `docs/audits/ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md`.
- Evidence status source: `docs/audits/ADMIN-PORTAL-AUTH-CI-05-06-EVIDENCE-REVIEW.md`.
- Approved values: `docs/audits/AUTHENTICATION-IMPLEMENTATION-PLAN.md:20`.
- Requirements: `docs/requirements/SRS.md`, `docs/requirements/BUSINESS-RULES.md`, `docs/requirements/USER-STORIES.md`, and `docs/requirements/ACCEPTANCE-CRITERIA.md`.
- Architecture and security: `docs/architecture/SYSTEM-ARCHITECTURE.md`, `docs/architecture/DATABASE-ERD.md`, `docs/architecture/API-DESIGN.md`, and `docs/architecture/SECURITY-ARCHITECTURE.md`.

Recorded decisions carried into this plan:

| ID      | Item                 | Decision                                                                                                                                 |
| ------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| B1      | Transport            | Same-origin `/api/v1`; NestJS backend remains authoritative.                                                                             |
| B2      | Forwarding ownership | `apps/admin-web` Next.js rewrite is the initial forwarding mechanism.                                                                    |
| B3      | Trusted-proxy policy | Direct-peer-only trust; strip client-supplied `Forwarded`, `X-Forwarded-*`, `X-Real-IP`, and `X-Request-Id`.                             |
| B4      | Hardening            | No browser CORS grant; strict Admin CSP; preserved G2/G4 cookies; `Cache-Control: no-store`; redacted API and forwarding logs.           |
| B5      | API-client boundary  | Relative browser URLs; server-only absolute backend URL; explicit cookie and CSRF forwarding; in-memory CSRF; envelope and 204 handling. |
| B6 / B7 | Evidence gates       | `REC-01` and `REC-02` remain `PENDING`; no evidence is supplied or accepted by this plan.                                                |

The decision record explicitly does not assign an implementation owner or evidence/test owner; none is invented here.

## 3. Current implementation findings

### 3.1 Admin frontend

| Finding                        | Evidence                                                                                                                                                    | Integration impact                                                                                         |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| No forwarding configured       | `apps/admin-web/next.config.ts:3-5` only sets `reactStrictMode`; no rewrite, headers, redirects, proxy, cache, CSP, or environment handling.                | B1/B2 transport does not exist.                                                                            |
| No generated rewrite proof     | `apps/admin-web/.next/routes-manifest.json:17-23` has empty header/rewrite lists; generated artifacts are not source-of-truth but corroborate the source.   | `REC-01` cannot pass.                                                                                      |
| No server auth boundary        | `apps/admin-web/app/layout.tsx:13-18` is plain `<html>/<body>`; `apps/admin-web/app/page.tsx:1-5` only redirects to `/login`.                               | Direct protected deep links cannot be server-validated.                                                    |
| Forms are simulations          | `AdminLoginForm.tsx:20-49`, `MfaForm.tsx`, and `ForgotPasswordForm.tsx` only validate locally and simulate success; login says no session was created.      | No real login, MFA, recovery, logout, or session-expiry behavior exists.                                   |
| No API client                  | No `apps/admin-web/lib/api/**`, `fetch`, `credentials`, `cookies()`, `Cookie`, `X-CSRF-Token`, envelope parser, `/api/v1` call, or route handler was found. | B5 is not implemented; CI-06 remains `FAIL`.                                                               |
| No test or lint setup          | `apps/admin-web/package.json:5-23` has only `dev`, `build`, `start`, and `typecheck`; dependencies are Next/React/Tailwind/TypeScript only.                 | No unit, integration, or Playwright coverage can be claimed.                                               |
| Strict CSP has a known blocker | `apps/admin-web/app/preview/dashboard/page.tsx:191` contains an inline style that must be refactored before `style-src-attr 'none'`.                        | B4 CSP target cannot be enforced without refactor; no unsafe allowance is approved.                        |
| Only current routes            | Current routes are `/`, `/login`, `/mfa`, `/forgot-password`, `/unauthorized`, and `/preview/dashboard`.                                                    | No new Support, Finance, Warehouse/Fulfilment, Delivery/Logistics, or Operations routes may be added here. |

### 3.2 API auth boundary

| Finding                              | Evidence                                                                                                                                                                      | Integration impact                                                                            |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Prefix and bootstrap                 | `apps/api/src/main.ts:12` sets `api/v1`; `:13` keeps Helmet CSP and cross-origin resource policy disabled; `:14` installs cookie parser; `:15-23` uses strict validation.     | B1 matches the existing path; API CSP baseline must not be weakened.                          |
| No CORS grant                        | `apps/api/src/main.ts:9-37` has no `enableCors(...)`.                                                                                                                         | Same-origin strategy needs no backend CORS change.                                            |
| Swagger cookie drift                 | `apps/api/src/main.ts:26-33` hardcodes `tradeorbit_session`; configured cookie name is at `configuration.ts:163`.                                                             | OpenAPI must be corrected from configuration for B4 evidence.                                 |
| Guard order                          | `apps/api/src/common/security.module.ts:22-27`: SessionAuth → CSRF → MFA → Roles → Permissions → Step-up.                                                                     | Client status handling must follow backend authority.                                         |
| Success/error envelopes              | `response-envelope.interceptor.ts:5-26` wraps success as `{ data, meta }`; `all-exceptions.filter.ts:15-41` wraps errors as `{ error }`.                                      | Typed clients must parse both shapes uniformly.                                               |
| Plain errors become 500              | `all-exceptions.filter.ts:44-47`, `:75-80`; `auth.controller.ts:244-247` and `admin.controller.ts:65-68` throw plain `Error('AUTH_SESSION_INVALID')`.                         | Invalid auth principal can surface as `500 INTERNAL_ERROR` instead of terminal 401.           |
| Login flow                           | `auth.controller.ts:59-68`; `auth.service.ts:226-360` returns `AUTHENTICATED`, `MFA_REQUIRED`, `MFA_ENROLLMENT_REQUIRED`, or `VERIFICATION_REQUIRED` and sets `x-csrf-token`. | Login HTTP 200 alone is not success; `data.status` must be dispatched.                        |
| Login failures                       | `auth.service.ts:239-260` returns 401 invalid credentials, 423 locked, or 403 suspended without account enumeration.                                                          | Frontend messages must stay generic and preserve G4 lockout behavior.                         |
| Session cookie                       | `session.service.ts:315-334` sets/clears HttpOnly, Secure, SameSite, path, domain, and G4-derived max age. Defaults are at `configuration.ts:162-171`.                        | G2/G4 cookie behavior is preserved; no `SameSite=None` is selected.                           |
| Restricted sessions                  | `session-auth.guard.ts:84-89`; `auth.integration.spec.ts:120-121` proves logout currently returns 403 `AUTH_RESTRICTED_SESSION`.                                              | Verification-only UI cannot offer working logout until CD-01 is fixed.                        |
| CSRF enforcement                     | `csrf.guard.ts:21-32` checks `x-csrf-token` on non-`GET`/`HEAD`/`OPTIONS`, non-public, non-exempt handlers; failure is 403 `AUTH_CSRF_INVALID`.                               | Browser/server clients must forward the token and refresh after rotation.                     |
| Request context                      | `request-context.middleware.ts:15-19` accepts a syntactically valid client `x-request-id` and derives IP from `request.ip` or socket address.                                 | B3 stripping and negative spoofing proof are mandatory; direct-peer-only trust is not proven. |
| Missing `no-store`                   | No `Cache-Control` or `no-store` implementation was found in API source; evidence review at `ADMIN-PORTAL-AUTH-CI-05-06-EVIDENCE-REVIEW.md:67`.                               | B4 requires API emission and rewrite preservation before `REC-01`.                            |
| Audit redaction baseline             | `audit.service.ts:21-38` redacts sensitive metadata keys.                                                                                                                     | Forwarding logs still need redaction proof; no secrets may be logged.                         |
| Limiter has no retry header          | `rate-limit.service.ts:35-51` knows `retryAfterMs` but `assertAllowed` emits only 429 `AUTH_RATE_LIMITED`.                                                                    | UI must not invent a cooldown until CD-04 is fixed.                                           |
| Notification delivery is stubbed     | `notification.service.ts:22-37` always returns `delivered: false`.                                                                                                            | Verification and password-reset flows are not production-ready.                               |
| Retention configured, not workerized | `configuration.ts:188-190` defines retention values; no scheduler/worker consumer was found.                                                                                  | G4 retention remains a production dependency; values must not change.                         |
| Admin endpoint coverage              | `admin.controller.ts:17-63` implements five endpoints with permissions and step-up; broader coverage is a later dependency.                                                   | No future Admin module may be assumed authorized without a role matrix and endpoint matrix.   |

### 3.3 Transport feasibility finding

B2 selects a Next.js rewrite in `apps/admin-web`, and B2/B3 require request-header deny-list enforcement before the request reaches NestJS. Plain `next.config.ts` `rewrites()` configuration does not provide a request-header transformation or deny-list hook. Before implementation, the selected Next.js mechanism must be verified in source and tests.

If a plain rewrite cannot strip `Forwarded`, `X-Forwarded-*`, `X-Real-IP`, and `X-Request-Id`, the implementation must either use a Next.js middleware rewrite or another mechanism still owned by `apps/admin-web` that can enforce the deny-list, or return to the project owner for a decision. This plan does not change B2 and does not select an alternate owning component.

## 4. Backend fixes required

These are planning classifications, not new stakeholder decisions. `Integration blocker` means the named Admin flow should not be considered safe or testable against the selected contract until the defect is resolved in a separate approved change.

| ID     | Defect / evidence                                                                                                                                | Required fix                                                                                                                                                                                               | Integration impact                                                                          | Required proof                                                                                                                                            |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BFE-01 | CD-01: restricted sessions cannot log out (`session-auth.guard.ts:84-89`; `auth.integration.spec.ts:120-121`).                                   | Allow logout from restricted sessions through an explicit backend exemption while still revoking the session hash, clearing the cookie, and auditing the event. Other restricted endpoints remain blocked. | Integration blocker for verification-only logout.                                           | Integration test proving restricted logout succeeds, cookie clears, session is revoked, audit is written, and other restricted handlers still return 403. |
| BFE-02 | CD-02: password reset revokes sessions but leaves the browser cookie (`verification.service.ts:201-227`; `auth.controller.ts:139-146`).          | Pass the response through reset confirmation and clear the session cookie atomically with revocation using `session.service.ts:326-334`.                                                                   | Integration blocker for reset-complete UI state.                                            | Integration test proving revoked sessions, cleared cookie attributes, generic response, and audit record; regression test for normal logout.              |
| BFE-03 | CD-03: plain `Error` becomes 500 `INTERNAL_ERROR` (`all-exceptions.filter.ts:44-47`; `auth.controller.ts:244-247`; `admin.controller.ts:65-68`). | Replace plain auth-principal errors with `AppException(401, ErrorCode.AUTH_SESSION_INVALID, ...)`.                                                                                                         | Integration blocker for session expiry/invalid handling.                                    | Unit and integration tests proving terminal 401 `AUTH_SESSION_INVALID`, generic message, no stack trace, and no sensitive details.                        |
| BFE-04 | B4 evidence item: Swagger hardcodes cookie name (`main.ts:30`) while configuration owns `SESSION_COOKIE_NAME` (`configuration.ts:163`).          | Generate Swagger cookie auth from configured cookie name. Do not change the cookie value or G4.                                                                                                            | Contract/OpenAPI blocker before client generation or API docs are treated as authoritative. | Source-linked configuration test and OpenAPI assertion; no hardcoded cookie name in generated security scheme.                                            |
| BFE-05 | B4: no API-emitted `Cache-Control: no-store` on authenticated/identity-sensitive responses.                                                      | Add `no-store` to login, session/identity, CSRF, MFA, verification, password-reset, logout, and authenticated/identity-sensitive error responses. Public catalogue responses are unchanged by B4.          | Security/REC-01 blocker before browser integration depends on those responses.              | Integration tests asserting exact header on the defined response set and rewrite tests proving preservation.                                              |
| BFE-06 | B3: API currently accepts syntactically valid client `x-request-id`; transport stripping is unproven.                                            | Transport strips client request IDs before NestJS. If verification cannot prove stripping, separately approve API rejection/ignoring of client request IDs.                                                | REC-01 blocker for request-ID and audit attribution.                                        | Negative tests with all spoofing headers; assert generated `x-request-id`, direct-peer IP metadata, and no spoofed value in audit/rate-limit/log output.  |
| BFE-07 | CD-04: limiter computes `retryAfterMs` but does not emit `Retry-After` (`rate-limit.service.ts:35-51`).                                          | Attach `Retry-After` to 429 responses and document the unit.                                                                                                                                               | Needed before UI can show accurate retry timing; generic message is acceptable meanwhile.   | Tests asserting 429 status, `AUTH_RATE_LIMITED` envelope, valid `Retry-After`, and no sensitive disclosure.                                               |
| BFE-08 | CD-05: G4 retention values exist but no cleanup worker was found (`configuration.ts:188-190`).                                                   | Implement approved retention jobs for login history, audit events, and revoked sessions without changing G4 values.                                                                                        | Production blocker, not a prerequisite for initial login rendering.                         | Retention cutoff, idempotency, audited job execution, and no-deletion-outside-approved-class tests; operational ownership evidence.                       |
| BFE-09 | CD-06: notification provider is stubbed (`notification.service.ts:22-37`).                                                                       | Integrate an approved provider using environment-based credentials, no token/code logging, and explicit delivery/failure handling.                                                                         | Production blocker for verification/reset; provider choice remains a separate decision.     | Delivery/failure/provider-absence tests, redaction checks, and runbook evidence.                                                                          |
| BFE-10 | CD-08: endpoint permissions, ownership checks, and negative coverage are incomplete for broader Admin modules (`admin.controller.ts:17-63`).     | Implement endpoint-specific permissions, step-up where required, ownership checks, audits, and cross-user denials per module.                                                                              | Not part of first login integration; blocks later Admin modules.                            | Approved endpoint matrix, cross-user denial tests, step-up tests, audit assertions, and client-field rejection tests.                                     |
| BFE-11 | NBI-01: cookie `maxAge` may outlive server-side privileged expiry (`session.service.ts:315-324`; `configuration.ts:168-171`).                    | Clarify that server absolute expiry is authoritative, or separately approve cookie alignment without changing G4 values.                                                                                   | Clarification item; must not weaken or extend server-side expiry.                           | Test proving server-side privileged expiry is enforced regardless of cookie lifetime.                                                                     |

Backend changes must remain in separate reviewed changes. They must not be bundled into silent frontend auth work, and none may change G1–G8, G4 values, G7, or `DEC-011`.

## 5. Frontend integration tasks

| ID   | Task                                                                                                                                                                                                                                   | Likely scope                                                                                                           | Dependencies                                                                |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| F-01 | Prove and then implement B2/B3 transport: `/api/v1`-only forwarding, server-only `API_BASE_URL`, header allow/deny lists, cookie and `Set-Cookie` preservation, status/body preservation, no caching, TLS parity, and log redaction.   | `apps/admin-web/next.config.ts` and/or a Next.js middleware/rewrite module owned by `apps/admin-web`; transport tests. | ADR where required; B1–B4; BFE-05 and BFE-06 proof; explicit authorization. |
| F-02 | Generate a per-response nonce CSP for Admin pages, apply nonces to Next scripts/styles, and refactor the inline style at `app/preview/dashboard/page.tsx:191`.                                                                         | `apps/admin-web/middleware.ts`, root layout, affected components.                                                      | B4; no unsafe directives or static nonce.                                   |
| F-03 | Add typed API-client primitives: URL policy, envelope parser, error-code union, typed error class, 204 handling, and safe header construction.                                                                                         | New `apps/admin-web/lib/api/**`; no UI component owns transport details.                                               | B5; BFE-04 for generated docs if used.                                      |
| F-04 | Add server-side session validation using `/auth/me` with explicit incoming `Cookie` forwarding; keep middleware as prefilter only.                                                                                                     | New protected server layout/helpers; current public pages unchanged unless authorized.                                 | B5; BFE-03; approved protected scope.                                       |
| F-05 | Wire `AdminLoginForm` to `POST /auth/login`; dispatch all four `LoginStatus` values without treating HTTP 200 alone as success.                                                                                                        | `components/auth/AdminLoginForm.tsx`, related auth-state helpers.                                                      | F-03; backend login contract.                                               |
| F-06 | Implement MFA verify/recovery, MFA enrollment-required, and verification-only states using existing endpoints; keep challenge tokens in memory only and never deep-link `/mfa` as proof.                                               | `components/auth/MfaForm.tsx`, verification states, auth-state helpers.                                                | F-03, F-05; BFE-01 and BFE-02 for logout/reset states.                      |
| F-07 | Implement CSRF lifecycle: initialize from login or `/auth/csrf`, refresh after reload/login/MFA/enrollment/rotation, send only on state-changing non-public non-exempt requests, and handle `AUTH_CSRF_INVALID` without unsafe replay. | Browser client and in-memory auth store.                                                                               | B5; CSRF proof from `REC-01` / `REC-02`.                                    |
| F-08 | Implement logout, session expiry/revocation, suspended state, restricted state, and network/5xx handling with generic messages and no local-only logout.                                                                               | Auth provider, protected layout, login/unauthorized pages.                                                             | BFE-01, BFE-03, F-03, F-04.                                                 |
| F-09 | Add loading, empty, error, success, accessible focus, and non-enumerating states to all auth UI; keep identity/roles transient and advisory only.                                                                                      | Existing auth components and shared notice/button fields.                                                              | Frontend standards; no role matrix needed for auth-only states.             |
| F-10 | Add Admin test scripts/tooling and unit/E2E suites after approval; wire into root scripts only when the tooling exists.                                                                                                                | `apps/admin-web/package.json`, test config, `apps/admin-web/**/*.spec.*`, Playwright config/specs.                     | Explicit approval for dependencies/scripts.                                 |
| F-11 | Keep Support, Finance, Warehouse/Fulfilment, Delivery/Logistics, and Operations placeholders non-interactive; no permission-aware navigation until a matrix is approved.                                                               | Navigation/components only after matrix approval; no new routes in this task.                                          | `DEC-011`; approved role-to-route matrix.                                   |

## 6. API-client contracts

### 6.1 URL and configuration rules

| Layer                  | Rule                                                                                                                                                                                                                 |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Browser                | Call same-origin relative `/api/v1/...` paths only. No absolute API origin, no backend secret, and no `NEXT_PUBLIC_*` secret.                                                                                        |
| Server                 | Use server-only absolute `API_BASE_URL`; do not expose the value through browser bundles. Explicitly forward incoming `Cookie` and `X-CSRF-Token` when required.                                                     |
| Transport              | Browser `/api/v1` is forwarded by the B2 mechanism. API status, body, `Set-Cookie`, `Cache-Control`, `X-Request-Id`, and `x-csrf-token` are preserved unchanged.                                                     |
| Credentials / storage  | HttpOnly session cookie remains opaque to JavaScript. CSRF token, challenge token, identity, and permissions remain in memory only; never `localStorage`, `sessionStorage`, browser-readable cookies, URLs, or logs. |
| CSRF attachment        | Send `X-CSRF-Token` on state-changing, non-public, non-exempt API calls only. Do not attach it to `@Public` login, MFA verify/recovery, email verify/resend, or password-reset endpoints.                            |
| Authorization evidence | Server backend responses are authoritative. Client `roleCodes` and `permissions` are transient display data only until an approved role-to-route matrix exists.                                                      |

### 6.2 Envelope and data types

```ts
type ApiSuccess<T> = {
  data: T;
  meta: { requestId: string; timestamp: string };
};

type ApiError = {
  error: {
    code: string;
    message: string;
    details?: unknown;
    requestId: string;
    timestamp: string;
  };
};

type LoginStatus =
  | "AUTHENTICATED"
  | "MFA_REQUIRED"
  | "MFA_ENROLLMENT_REQUIRED"
  | "VERIFICATION_REQUIRED";

type LoginData =
  | {
      status: "AUTHENTICATED";
      csrfToken: string;
      user: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        status: string;
      };
      roleCodes: string[];
      permissions: string[];
    }
  | { status: "MFA_REQUIRED"; csrfToken: string; challengeToken: string }
  | { status: "MFA_ENROLLMENT_REQUIRED"; csrfToken: string }
  | { status: "VERIFICATION_REQUIRED"; csrfToken: string };

type Identity = {
  id: string;
  email: string;
  phone: string | null;
  firstName: string;
  lastName: string;
  status: string;
  emailVerifiedAt: string | null;
  phoneVerifiedAt: string | null;
  roleCodes: string[];
  permissions: string[];
  vendorIds: string[];
};
```

The client must reject envelopes that do not match these shapes and must not use `message` or `details` as authorization evidence.

### 6.3 Endpoint methods for the first integration

| Client method          | Endpoint                                   | Request                                              | Success contract                                                                      |
| ---------------------- | ------------------------------------------ | ---------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `login`                | `POST /api/v1/auth/login`                  | `{ identifier, password }`                           | `ApiSuccess<LoginData>`; also read `x-csrf-token` response header as needed.          |
| `csrf`                 | `GET /api/v1/auth/csrf`                    | Cookie only                                          | `ApiSuccess<{ csrfToken: string }>`; CSRF header is not required for `GET`.           |
| `me`                   | `GET /api/v1/auth/me`                      | Browser cookie or server-forwarded `Cookie`          | `ApiSuccess<Identity>`.                                                               |
| `verifyMfa`            | `POST /api/v1/auth/mfa/verify`             | `{ challengeToken, code }`                           | `ApiSuccess<{ ... }>`; refetch `csrf` and `me` after success because session rotates. |
| `recoverMfa`           | `POST /api/v1/auth/mfa/recovery`           | `{ challengeToken, recoveryCode }`                   | `ApiSuccess<{ ... }>`; refetch `csrf` and `me` after success.                         |
| `requestPasswordReset` | `POST /api/v1/auth/password-reset/request` | `{ identifier }`                                     | 202 `ApiSuccess<{ accepted: true }>`; generic response.                               |
| `confirmPasswordReset` | `POST /api/v1/auth/password-reset/confirm` | `{ token, newPassword }`                             | 200 `ApiSuccess<{ reset: true }>`; requires BFE-02.                                   |
| `resendVerification`   | `POST /api/v1/auth/email/resend`           | `{ email }`                                          | 202 `ApiSuccess<{ accepted: true }>`.                                                 |
| `verifyEmail`          | `POST /api/v1/auth/email/verify`           | `{ token }`                                          | 200 `ApiSuccess<{ verified: true }>`.                                                 |
| `logout`               | `POST /api/v1/auth/logout`                 | Cookie plus `X-CSRF-Token`; no body                  | HTTP 204 with empty body; success must not require JSON parsing.                      |
| `stepUp`               | `POST /api/v1/auth/step-up`                | `{ password, code? }` plus cookie and `X-CSRF-Token` | `ApiSuccess<...>`; respect backend step-up window, do not cache or extend it.         |

Enrollment endpoints remain part of the contract (`POST /auth/mfa/enrollment`, `POST /auth/mfa/enrollment/confirm`) but must not create a new Admin route. Treat secret, OTP auth URI, and recovery codes as one-time sensitive data.

### 6.4 Status and error handling

| Backend result                                                               | Client behavior                                                                                                                                                     |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `401 AUTH_INVALID_CREDENTIALS`                                               | Generic incorrect-credentials message; do not reveal identifier existence.                                                                                          |
| `423 AUTH_ACCOUNT_LOCKED`                                                    | Generic temporary-lock message; do not change G4 lockout values or invent countdown.                                                                                |
| `403 AUTH_ACCOUNT_SUSPENDED`                                                 | Terminal account state; clear client auth state and show generic unavailable state.                                                                                 |
| `401 AUTH_SESSION_INVALID` / `AUTH_SESSION_EXPIRED` / `AUTH_SESSION_REVOKED` | Terminal session state; clear memory state and route to `/login` with a generic message.                                                                            |
| `403 AUTH_RESTRICTED_SESSION` / `AUTH_ACCOUNT_NOT_VERIFIED`                  | Verification-only state; hide protected Admin content. Logout is available only after BFE-01.                                                                       |
| `403 AUTH_CSRF_INVALID`                                                      | Refresh CSRF once and show generic retry; never auto-replay non-idempotent mutations.                                                                               |
| `403 AUTHZ_FORBIDDEN`                                                        | Render existing unauthorized state; do not reveal required permission, role, vendor, or workspace.                                                                  |
| `403 AUTH_STEP_UP_REQUIRED`                                                  | Show step-up prompt using the approved backend contract; retry only safe/idempotent reads or user-confirmed actions.                                                |
| `400 AUTH_MFA_INVALID` / `AUTH_MFA_RECOVERY_INVALID`                         | Generic challenge failure while challenge remains valid.                                                                                                            |
| `400 AUTH_TOKEN_INVALID`                                                     | Challenge invalid/expired; restart login.                                                                                                                           |
| `429 AUTH_MFA_INVALID`                                                       | Attempt ceiling reached and backend session revoked; clear state and restart login.                                                                                 |
| `429 AUTH_RATE_LIMITED` / `429 AUTH_CODE_MAX_ATTEMPTS`                       | Generic throttling message; show retry timing only when a valid `Retry-After` exists after BFE-07.                                                                  |
| `500 INTERNAL_ERROR` / `503 DEPENDENCY_UNAVAILABLE` / network failure        | Generic temporary failure. Do not expose stack traces, URLs, headers, cookies, request IDs, or internals; revalidate with `/auth/me` before changing session state. |
| Unexpected code or malformed envelope                                        | Generic failure; ignore unknown declared-but-unobserved codes such as `AUTH_MFA_REPLAY` unless backend actually emits them.                                         |

## 7. Security and data-integrity requirements

- Preserve G1–G8, G4 values, G7 centralized auth, and `DEC-011` unchanged.
- Same-origin only: no CORS grant, no wildcard credentialed origins, and no `SameSite=None`.
- Backend remains the only authorization authority; middleware and client filtering are advisory/prefilter only.
- Do not read Redis, PostgreSQL, Prisma models, or session hashes from the Admin frontend.
- Preserve HttpOnly, Secure, SameSite, path, domain, and G4-derived max age exactly.
- API emits `Cache-Control: no-store` for authenticated/identity-sensitive responses; forwarding layer preserves it and does not cache identity data.
- Strip client-supplied `Forwarded`, `X-Forwarded-*`, `X-Real-IP`, and `X-Request-Id`; derive IP metadata from the direct peer only.
- Do not log passwords, OTPs, raw tokens, cookies, `Set-Cookie`, `Authorization`, `X-CSRF-Token`, recovery codes, verification tokens, or sensitive request/response bodies.
- Use transactions where multi-step backend fixes require atomicity, especially password reset revocation/cookie clearing.
- Handle loading, empty, error, success, access-denied, and retry states with accessible, non-enumerating messages.
- No source file, Prisma schema, environment value, ADR, role, permission, workspace, or route may be created or changed from this plan.

## 8. Test strategy

No tests were run as part of this documentation task. The following strategy is required before any implementation is considered complete.

### 8.1 Unit tests

- API client: relative browser URLs, server-only absolute URL selection, envelope parsing, malformed envelope rejection, 204 logout, error-code mapping, generic messages, and no sensitive header logging.
- CSRF state: initialize from login/header, refresh after rotation, attach only to required methods, clear on logout/session error, and never persist to browser storage.
- Login dispatch: all four `LoginStatus` values, missing fields, unexpected codes, and no reliance on HTTP 200 alone.
- Route state: session invalid/expired/revoked, restricted, suspended, MFA, verification, unauthorized, step-up, network, 500/503, and retry handling.
- UI components: loading, empty, error, success, focus management, and generic non-enumerating notices.

### 8.2 API integration tests

- BFE-01 through BFE-11 proof, including restricted logout, reset cookie clearing, 401 mapping, `Retry-After`, `no-store`, Swagger cookie-name source, retention behavior, notification failure states, and later endpoint ownership.
- Negative input, missing input, malicious input, unauthorized access, cross-user access, role-version change, step-up enforcement, CSRF invalid, and malformed envelope tests.
- Tests must not log or assert sensitive values; use hashed/redacted test data.

### 8.3 Transport tests for `REC-01`

Assert all of the following through the actual selected forwarding path:

- Login response `Set-Cookie` reaches the browser with preserved attributes.
- Identity request forwards incoming `Cookie`.
- `X-CSRF-Token` reaches the API and `x-csrf-token` response delivery is preserved.
- Logout 204 body-less success survives the forwarding layer.
- API error statuses and `{ error }` bodies are preserved exactly.
- Success `{ data, meta }` envelopes are preserved exactly.
- Only `/api/v1` is forwarded; destination uses server-only configuration and has no wildcard.
- Allow-listed request headers are preserved; deny-listed headers are stripped.
- Spoofed `Forwarded`, `X-Forwarded-For`, `X-Forwarded-Proto`, `X-Forwarded-Host`, `X-Real-IP`, and `X-Request-Id` values do not affect request ID, IP hash, audit attribution, rate-limit keys, or logs.
- `Cache-Control: no-store` is present on the B4 response set and not overwritten.
- TLS and local/production parity are verified without downgrade or redirect loops.
- Forwarding logs contain no sensitive headers, bodies, tokens, cookies, or request IDs containing secrets.

### 8.4 Negative E2E matrix for `REC-02`

Required cases:

- Protected deep link with valid identity cookie.
- Unauthenticated protected access denial.
- Expired, revoked, and invalid session denial.
- Restricted and unverified routing.
- MFA required, MFA enrollment required, successful MFA rotation, invalid MFA, expired challenge, and attempt-ceiling restart.
- CSRF rotation and rejection, including no unsafe retry of mutations.
- Authenticated-but-forbidden access with no protected content disclosure.
- Role-version change behavior.
- Cross-user denial for later Admin modules after an approved matrix exists.
- Success/error envelope mapping and 204 logout handling.
- No secret exposure through `NEXT_PUBLIC_*`.
- Test data isolation and a release-gate evidence report.

### 8.5 Build and quality gates

- Run Admin `typecheck`, `lint` when available, `build`, and unit/E2E suites after implementation.
- Run API unit, integration, typecheck, and build suites after backend fixes.
- Root `pnpm` scripts exist, but `pnpm` is unavailable in the current environment; no command result is claimed here.
- Do not mark `REC-01` or `REC-02` as `PASSED` without supplied, reviewed evidence and assigned acceptance authority.

## 9. Dependency order

| Step | Work                                                                                           | Dependencies / gates                                                                                                  | Exit condition                                                                                            |
| ---- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 0    | Assign implementation and evidence/test owners; grant explicit Phase 2 authorization.          | Project owner; preservation constraints; ADR decision where required.                                                 | Written authorization and owners exist.                                                                   |
| 1    | Resolve source-backed backend defects in separate reviewed changes.                            | BFE list; no G4 value changes.                                                                                        | Backend integration tests pass for each in-scope fix.                                                     |
| 2    | Prove the B2/B3/B4 transport mechanism, including header deny-list and `no-store`.             | Step 1 where API changes are required; ADR where required.                                                            | `REC-01` evidence artifact is supplied; verdict is not fabricated.                                        |
| 3    | Add typed browser/server API clients and in-memory CSRF/auth-state primitives.                 | B5; Step 2 for transport proof.                                                                                       | Unit tests pass for envelopes, 204, URL rules, cookies, and CSRF.                                         |
| 4    | Add server-side `/auth/me` validation and protected/public route grouping.                     | Step 3; approved protected scope.                                                                                     | Direct deep links cannot render protected content without server-validated session state.                 |
| 5    | Wire login, MFA, verification, CSRF refresh, logout, expiry, and generic error states.         | Steps 1–4; no unsupported status codes.                                                                               | Auth-only E2E positive and negative flows pass.                                                           |
| 6    | Add CSP nonces and refactor the inline style; then enforce strict Admin CSP.                   | B4; Step 2 mechanism; no unsafe allowances.                                                                           | Runtime header assertions pass without `unsafe-inline`, `unsafe-eval`, static nonce, or wildcard sources. |
| 7    | Run the `REC-02` negative auth/RBAC E2E matrix after a role matrix is approved where required. | Approved role-to-route matrix for permission-aware cases; `DEC-011` remains separate; explicit Phase 2 authorization. | Evidence is supplied and reviewed; no unresolved protected surface is exposed.                            |
| 8    | Add later Admin business modules.                                                              | Approved role-to-permission-to-route matrix, endpoint/ownership coverage, separate per-module approvals.              | Not part of this auth integration.                                                                        |

Steps 6 and 5 may share implementation work, but CSP must not be weakened to accommodate unrefactored markup.

## 10. Acceptance criteria

### 10.1 This documentation task

- This plan is created at `docs/audits/ADMIN-AUTH-INTEGRATION-IMPLEMENTATION-PLAN.md`.
- No source, test, environment, schema, config, or tracked file is edited by this task.
- B1–B5 are recorded as decisions; no B6/B7 evidence result is invented.
- No role-to-route mapping, permission, `DEC-011` resolution, Phase 2 authorization, ADR, owner, or test result is invented.
- Prettier is run on this file only and passes.
- Git status is captured before and after; all pre-existing changes remain present.
- No commit, stage, or push is performed.

### 10.2 Future implementation definition of done

- Matches documented acceptance criteria and the recorded B1–B5 decisions.
- Backend validation, RBAC, CSRF, session handling, and server-side route validation are authoritative.
- Database and session integrity remain intact; no G1–G8, G4, G7, or `DEC-011` change occurs without explicit approval.
- Transport proof covers cookies, CSRF, statuses, envelopes, no-store, spoofed headers, TLS parity, and redaction.
- All unit, integration, typecheck, build, lint, and E2E suites relevant to the approved scope pass and are reported with actual command results.
- Loading, empty, error, success, denied, expired, and retry states are handled with accessible, generic UI.
- No browser secret, raw token, cookie, CSRF value, password, OTP, recovery code, or sensitive log entry is exposed.
- Support, Finance, Warehouse/Fulfilment, Delivery/Logistics, and Operations routes remain non-interactive and out of scope.
- `REC-01` and `REC-02` have supplied, reviewed evidence before release consideration.

## 11. Remaining blockers

| Blocker                                         | Status                | Why it blocks                                                                                              |
| ----------------------------------------------- | --------------------- | ---------------------------------------------------------------------------------------------------------- |
| Explicit implementation / Phase 2 authorization | Missing               | Decision record explicitly does not authorize implementation.                                              |
| Implementation owner and evidence/test owner    | Not assigned          | Decision record `:19-20` records no owner; none may be invented.                                           |
| `REC-01`                                        | `PENDING`             | No transport, no-store, spoofing, header, envelope, or log-redaction evidence is accepted.                 |
| `REC-02`                                        | `PENDING`             | No negative auth/RBAC E2E evidence is accepted.                                                            |
| ADR where required                              | Not present           | No ADR file was found, and the decision record leaves ADR as a separate dependency.                        |
| Backend fixes BFE-01 through BFE-11             | `PENDING`             | Known defects and production gaps remain.                                                                  |
| B2 transport feasibility                        | Requires source proof | Plain config rewrite does not expose request-header stripping required by B3.                              |
| Role-to-route / permission matrix               | Unresolved            | No permission-aware navigation or later Admin module may be inferred.                                      |
| `DEC-011`                                       | Unresolved            | Operational workspace placement remains undecided; placeholders stay non-interactive.                      |
| Notification provider decision                  | Unresolved            | Production verification/reset delivery is stubbed and needs an approved provider/owner.                    |
| Admin test tooling                              | Missing               | No test scripts or testing dependencies exist in `apps/admin-web`.                                         |
| Exact deployment values                         | Not recorded          | `API_BASE_URL` name is known; exact local/production values must remain environment-owned and server-only. |

## 12. Explicit exclusions

This plan does not:

- Modify the integration contract, decision record, handoff, review report, findings plan, SRS, ADRs, business rules, database schema, source, tests, environment templates, or application config.
- Implement login, logout, MFA, CSRF, RBAC, API clients, middleware, route guards, rewrite/proxy, headers, cookies, or CSP.
- Mark CI-05, CI-06, `REC-01`, or `REC-02` as passed.
- Create roles, permissions, routes, workspaces, owners, approvals, evidence artifacts, or test results.
- Enable Support, Finance, Warehouse/Fulfilment, Delivery/Logistics, or Operations modules.
- Stage, commit, or push.

## 13. Formatting and Git verification

- Prettier write/check passed for `docs/audits/ADMIN-AUTH-INTEGRATION-IMPLEMENTATION-PLAN.md` only.
- Git status baseline: 440 entries, captured in `C:\Users\hp\AppData\Local\Temp\opencode\admin_auth_impl_plan_status_before.txt`.
- Final Git status: 441 entries.
- Status comparison: the only difference is `?? docs/audits/ADMIN-AUTH-INTEGRATION-IMPLEMENTATION-PLAN.md`; every pre-existing status entry remains present.
- No source, test, environment, schema, config, ADR, or tracked file was edited by this task.
- Commit / stage / push: NOT PERFORMED.
