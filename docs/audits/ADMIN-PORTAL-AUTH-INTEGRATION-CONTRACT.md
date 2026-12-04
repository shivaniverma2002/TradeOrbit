# Admin Portal Auth Integration Contract

Status: PROPOSED — NOT APPROVED

Project-owner decision note: B1–B5 were subsequently decided in `ADMIN-PORTAL-AUTH-CI-05-06-STAKEHOLDER-ANSWER-RECORD.md`: Strategy A same-origin `/api/v1`, Next.js rewrite as the initial forwarding mechanism, direct-peer-only trust, same-origin/no-cross-site hardening, and the Strategy A API-client boundary. The `PROPOSED — NOT APPROVED` labels and pending wording remain historical contract-design context; they are superseded only for the recorded decision status. This note does not approve the contract, authorize implementation or Phase 2, create an ADR, invent role permissions, resolve DEC-011, or change G1–G8, G4, or G7.

This document is a design and contract-definition artifact only. It does not implement authentication, RBAC, API clients, middleware, route guards, or backend changes. It creates no new role, permission, route, workspace, business rule, or approved architecture decision.

All recommendations in this document are explicitly labelled `PROPOSED — NOT APPROVED`. No recommendation is approved by this document.

## 1. Scope and authority

### Source-of-truth preservation

- G1–G8 are preserved exactly as recorded in `docs/requirements/SRS.md:629-642`.
- G4 values are preserved exactly; this document proposes no change to Argon2id, TTL, lockout, MFA, recovery-code, resend, retention, or no-secret-logging values.
- G7 is preserved: the Admin Portal is a separate frontend consuming centralized authentication, shared RBAC, shared sessions, CSRF, audit, and PostgreSQL controls (`docs/requirements/SRS.md:641`; `docs/architecture/SECURITY-ARCHITECTURE.md:319`; `docs/architecture/SYSTEM-ARCHITECTURE.md:330`).
- DEC-011 remains unresolved. The separate Admin Portal is approved by G7, but Support, Finance, Warehouse/Fulfilment, Delivery/Logistics, and "Operations" workspace decomposition remain decision-required (`docs/requirements/SRS.md:614`; `docs/architecture/SYSTEM-ARCHITECTURE.md:68`, `:92`).
- No role-to-route matrix is invented. `ADMIN-SITEMAP.md:224` records that detailed permission mapping is backend-dependent and deferred.
- No source files, Prisma schema, ADRs, SRS, business rules, existing audit reports, or working-tree changes are modified by this task.

### Evidence inspected directly

Implementation evidence was verified from source, not only from the Phase 2 audit:

- Phase 2 audit: `docs/audits/ADMIN-PORTAL-PHASE-2-READINESS-REPORT.md`.
- SRS G1–G8 and DEC-011: `docs/requirements/SRS.md:600-642`.
- Security boundaries: `docs/architecture/SECURITY-ARCHITECTURE.md:72-104`, `:307-320`.
- API standards and permission model: `docs/architecture/API-DESIGN.md:19-32`, `:280-308`, `:503-516`.
- Presentation and portal boundary: `docs/architecture/SYSTEM-ARCHITECTURE.md:66-92`, `:318-331`.
- Admin sitemap: `docs/design/admin-portal/ADMIN-SITEMAP.md:1-229`.
- Admin components: `docs/design/admin-portal/ADMIN-COMPONENT-SPEC.md:70-147`.
- API bootstrap: `apps/api/src/main.ts:9-37`.
- Guards: `apps/api/src/common/security.module.ts:22-27`.
- Auth endpoints: `apps/api/src/auth/auth.controller.ts:51-248`.
- Login and identity contract: `apps/api/src/auth/auth.service.ts:23-50`, `:240-395`, `:424-461`.
- Session cookies: `apps/api/src/auth/session.service.ts:315-333`.
- Config defaults: `apps/api/src/config/configuration.ts:162-193`.
- Session, CSRF, MFA, permissions, and step-up guards: `apps/api/src/common/guards/session-auth.guard.ts:26-90`, `csrf.guard.ts:21-32`, `mfa.guard.ts:9-16`, `permissions.guard.ts:9-20`, `step-up.guard.ts:9-16`.
- Response envelopes: `apps/api/src/common/interceptors/response-envelope.interceptor.ts:5-25`; `apps/api/src/common/filters/all-exceptions.filter.ts:15-42`, `:44-90`.
- Admin endpoints: `apps/api/src/admin/admin.controller.ts:17-68`.
- Current Admin UI: `apps/admin-web/app/**`, `apps/admin-web/components/auth/**`, `apps/admin-web/package.json:5-23`.

## 2. Verified current implementation baseline

### API baseline

- API prefix is `/api/v1` (`apps/api/src/main.ts:12`).
- Helmet is enabled with CSP disabled and cross-origin resource policy disabled; cookie parser is enabled (`apps/api/src/main.ts:13-14`).
- No CORS configuration or `app.enableCors(...)` call exists in `apps/api/src/main.ts:9-37`.
- Swagger documents cookie auth as hardcoded `tradeorbit_session` and `X-CSRF-Token` (`apps/api/src/main.ts:26-33`).
- Global guards run in this order: session authentication, CSRF, MFA, roles, permissions, step-up (`apps/api/src/common/security.module.ts:22-27`).
- Successful non-empty responses are wrapped as `{ data: T, meta: { requestId, timestamp } }` (`apps/api/src/common/interceptors/response-envelope.interceptor.ts:5-25`).
- Errors are wrapped as `{ error: { code, message, details?, requestId, timestamp } }` (`apps/api/src/common/filters/all-exceptions.filter.ts:15-42`).
- Plain `Error` values map to HTTP 500 `INTERNAL_ERROR` (`apps/api/src/common/filters/all-exceptions.filter.ts:44-47`, `:75-80`).

### Session and cookie baseline

- Session cookie options are `httpOnly: true`, configured `secure`, `sameSite`, `path`, `domain`, and `maxAge: Math.max(customerAbsoluteMs, privilegedAbsoluteMs)` (`apps/api/src/auth/session.service.ts:315-324`).
- Defaults are cookie name `tradeorbit_session`, path `/`, SameSite `lax`, Secure `true`, optional domain, customer idle 12 hours/absolute 30 days, privileged idle 30 minutes/absolute 8 hours (`apps/api/src/config/configuration.ts:162-171`).
- Missing session token returns 401 `AUTH_SESSION_INVALID`; expired/revoked sessions return 401 `AUTH_SESSION_EXPIRED`/`AUTH_SESSION_REVOKED`; role-version mismatch revokes and returns 401 `AUTH_SESSION_INVALID` (`apps/api/src/common/guards/session-auth.guard.ts:29-59`).
- Restricted and pending-verification sessions are rejected with 403 `AUTH_RESTRICTED_SESSION` or `AUTH_ACCOUNT_NOT_VERIFIED` unless a handler opts in; no handler currently uses `@AllowRestricted()` (`apps/api/src/common/guards/session-auth.guard.ts:84-89`; `apps/api/src/common/decorators/auth.decorators.ts:12`).
- CSRF applies to non-`GET`/`HEAD`/`OPTIONS`, non-public, non-exempt handlers; token is read from `x-csrf-token` and verified against the session hash; failure is 403 `AUTH_CSRF_INVALID` (`apps/api/src/common/guards/csrf.guard.ts:21-32`).

### Current Admin UI baseline

- Routes are only `/`, `/login`, `/mfa`, `/forgot-password`, `/unauthorized`, and `/preview/dashboard` (`apps/admin-web/app/**`).
- Root redirects unconditionally to `/login`; this is not an authorization guard (`apps/admin-web/app/page.tsx:1-5`).
- Root layout only renders `<html>/<body>`; no provider or guard exists (`apps/admin-web/app/layout.tsx:13-19`).
- No `middleware.ts`, route handler, API client, `fetch`, cookie read, session read, role check, permission check, or real logout exists in `apps/admin-web`.
- Login, MFA, and password-recovery forms only validate locally and simulate success after 350 ms (`apps/admin-web/components/auth/AdminLoginForm.tsx:20-49`; `MfaForm.tsx:25-39`, `:73-77`; `ForgotPasswordForm.tsx:17-45`).
- `AdminLoginForm` explicitly states that authentication is not connected, no session was created, and no administrative data was loaded (`apps/admin-web/components/auth/AdminLoginForm.tsx:45-49`).
- `apps/admin-web/package.json:5-23` has only `dev`, `build`, `start`, and `typecheck` scripts; no test, lint, API client, auth, or CORS dependency exists.

## 3. API communication strategies

### Strategy A — Same-origin reverse proxy/API forwarding through the Admin application

Observed compatibility with current backend:

- The API is already mounted under `/api/v1` (`apps/api/src/main.ts:12`).
- Existing SameSite `lax` and Secure `true` defaults remain usable without changing G2/G4 cookie policy (`apps/api/src/config/configuration.ts:162-171`).
- No backend CORS change is required because the browser sees one origin.
- The `HttpOnly` cookie remains opaque to JavaScript; CSRF token remains available in the response body/header.

Operational characteristics:

| Area                    | Effect                                                                                                                                                                                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HttpOnly session cookie | First-party cookie behavior; browser stores it for the Admin origin and forwards it on proxied `/api/v1` requests.                                                                                                                                      |
| SameSite/Secure         | Existing `lax`/`secure` defaults can remain unchanged.                                                                                                                                                                                                  |
| CSRF                    | Token can be read from JSON body or `x-csrf-token` header without cross-origin header exposure rules. The guard protects state-changing, non-public, non-exempt requests only; `GET`/`HEAD`/`OPTIONS`, `@Public`, and `@CsrfExempt` handlers bypass it. |
| Browser credentials     | Same-origin requests include cookies by default; explicit credential handling can still be used consistently in the client.                                                                                                                             |
| Deployment complexity   | Requires ingress/reverse-proxy or Next rewrite configuration to forward `/api/v1` to the NestJS API while preserving `Cookie`, `Set-Cookie`, `X-CSRF-Token`, and request-id headers.                                                                    |
| Local development       | Requires a local rewrite/proxy to the API instead of separate API origin configuration.                                                                                                                                                                 |
| Production security     | Smaller attack surface; no CORS origin allowlist to maintain; proxy must preserve TLS, not log sensitive headers, and avoid spoofed forwarded headers.                                                                                                  |

### Strategy B — Direct cross-origin API communication with credentialed CORS

Observed compatibility with current backend:

- Not currently configured: no CORS setup exists in `apps/api/src/main.ts:9-37`.
- Cookie SameSite behavior depends on site boundaries:
  - If Admin and API are same-site subdomains, existing `lax` may work.
  - If they are cross-site, `SameSite=None; Secure` is required, which is a security-relevant change and is not approved by this contract.
- CSRF token is available in body and `x-csrf-token` header; cross-origin JavaScript access to the header would require CORS exposure configuration.

Operational characteristics:

| Area                    | Effect                                                                                                                                                                                        |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HttpOnly session cookie | Cookie is set by API origin and sent to API origin only; JavaScript still cannot read it.                                                                                                     |
| SameSite/Secure         | May require `SameSite=None` for truly cross-site origins; must remain Secure. This is a deployment/security decision and is not approved here.                                                |
| CSRF                    | Token must be kept in client memory and sent in `X-CSRF-Token`; preflight must allow the header.                                                                                              |
| Browser credentials     | Requires `credentials: "include"` and exact-origin CORS with `Access-Control-Allow-Credentials: true`; wildcard origins are not valid.                                                        |
| Deployment complexity   | Requires API CORS config, explicit origin allowlists, preflight handling for `application/json` and `X-CSRF-Token`, header exposure rules, local origin configuration, and production parity. |
| Production security     | Higher misconfiguration risk: overly broad CORS, cross-site cookie relaxation, token exposure through headers, and more complex origin policy.                                                |

### Proposed recommendation

**PROPOSED — NOT APPROVED:** Prefer Strategy A (same-origin reverse proxy/API forwarding) for the initial Admin auth integration because it preserves the existing backend session model and G2/G4 cookie defaults, avoids adding CORS to the API, reduces credentialed cross-origin policy surface, and keeps the Admin Portal as a separate frontend under G7.

**PROPOSED — NOT APPROVED:** Treat Strategy B as a later deployment/security decision requiring explicit approval, an ADR, exact-origin allowlists, credentialed CORS testing, and an explicit decision on whether `SameSite=None` is ever acceptable.

**PROPOSED — NOT APPROVED:** Do not treat this recommendation as architecture approval. The current implementation remains unchanged until a stakeholder-approved decision is recorded.

## 4. Verified backend contract surface

### Response envelope contract

| Case                 | Shape                                                          | Evidence                                           |
| -------------------- | -------------------------------------------------------------- | -------------------------------------------------- |
| Success with body    | `{ data, meta: { requestId, timestamp } }`                     | `response-envelope.interceptor.ts:5-25`            |
| Success without body | Empty body, commonly HTTP 204                                  | `auth.controller.ts:70-76`, `:190-197`, `:225-242` |
| Error                | `{ error: { code, message, details?, requestId, timestamp } }` | `all-exceptions.filter.ts:15-42`                   |

### Relevant endpoint/status matrix

| Endpoint                                   | Auth requirement                         | Success status | Verified evidence            |
| ------------------------------------------ | ---------------------------------------- | -------------- | ---------------------------- |
| `POST /api/v1/auth/login`                  | Public                                   | 200            | `auth.controller.ts:59-68`   |
| `POST /api/v1/auth/logout`                 | `session.manage`, CSRF                   | 204            | `auth.controller.ts:70-76`   |
| `GET /api/v1/auth/csrf`                    | `session.manage`                         | 200            | `auth.controller.ts:78-85`   |
| `GET /api/v1/auth/me`                      | `profile.read`                           | 200            | `auth.controller.ts:87-92`   |
| `POST /api/v1/auth/email/verify`           | Public                                   | 200            | `auth.controller.ts:94-101`  |
| `POST /api/v1/auth/email/resend`           | Public                                   | 202            | `auth.controller.ts:103-110` |
| `POST /api/v1/auth/password-reset/request` | Public                                   | 202            | `auth.controller.ts:130-137` |
| `POST /api/v1/auth/password-reset/confirm` | Public                                   | 200            | `auth.controller.ts:139-146` |
| `POST /api/v1/auth/mfa/enrollment`         | `profile.update`, MFA-enrollment allowed | 201            | `auth.controller.ts:148-154` |
| `POST /api/v1/auth/mfa/enrollment/confirm` | `profile.update`, MFA-enrollment allowed | 201            | `auth.controller.ts:156-172` |
| `POST /api/v1/auth/mfa/verify`             | Public                                   | 200            | `auth.controller.ts:174-180` |
| `POST /api/v1/auth/mfa/recovery`           | Public                                   | 200            | `auth.controller.ts:182-188` |
| `POST /api/v1/auth/step-up`                | `session.manage`, CSRF                   | 200            | `auth.controller.ts:199-206` |
| `PATCH /api/v1/auth/password`              | `profile.update`, CSRF                   | 200            | `auth.controller.ts:208-216` |
| `GET /api/v1/auth/sessions`                | `session.manage`                         | 200            | `auth.controller.ts:218-223` |
| `DELETE /api/v1/auth/sessions/:id`         | `session.manage`, CSRF                   | 204            | `auth.controller.ts:225-234` |
| `POST /api/v1/auth/sessions/revoke-all`    | `session.manage`, CSRF                   | 204            | `auth.controller.ts:236-242` |
| `GET /api/v1/admin/audit`                  | `admin.audit.read`, step-up              | 200            | `admin.controller.ts:57-63`  |

All five implemented Admin mutation/read endpoints use `@RequireStepUp()` and fine-grained `@Permissions(...)` (`apps/api/src/admin/admin.controller.ts:17-63`).

### Login status contract

`LoginStatus` is exactly `AUTHENTICATED | VERIFICATION_REQUIRED | MFA_REQUIRED | MFA_ENROLLMENT_REQUIRED` (`apps/api/src/auth/auth.service.ts:23`).

| Login `data.status`       | Actual returned fields                          | Backend meaning                                                                                                                                         |
| ------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AUTHENTICATED`           | `csrfToken`, `user`, `roleCodes`, `permissions` | Full session available; identity/permissions can be used from login or bootstrapped with `/auth/me`. Evidence: `auth.service.ts:347-359`.               |
| `MFA_REQUIRED`            | `csrfToken`, `challengeToken`                   | Session exists but MFA is unsatisfied; challenge token is required for `/auth/mfa/verify` or `/auth/mfa/recovery`. Evidence: `auth.service.ts:314-325`. |
| `MFA_ENROLLMENT_REQUIRED` | `csrfToken`                                     | Role requires MFA but no active enrollment exists. Evidence: `auth.service.ts:327-337`.                                                                 |
| `VERIFICATION_REQUIRED`   | `csrfToken`                                     | Restricted session created for unverified email/pending account. Evidence: `auth.service.ts:275-298`.                                                   |

Login also sets `x-csrf-token` on the HTTP response (`apps/api/src/auth/auth.controller.ts:63-67`).

### Error codes relevant to Admin auth

| HTTP | Codes observed in source                                                                                                                                                                                               | Frontend relevance                                                                     |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 400  | `VALIDATION_FAILED`, `AUTH_INVALID_CREDENTIALS`, `AUTH_MFA_INVALID`, `AUTH_MFA_RECOVERY_INVALID`, `AUTH_TOKEN_INVALID`, `AUTH_MFA_ENROLLMENT_REQUIRED`, `AUTH_MFA_REQUIRED`, `AUTH_CODE_INVALID`, `AUTH_TOKEN_EXPIRED` | Form validation failure, step-up failure, MFA/challenge/recovery/verification failure. |
| 401  | `AUTH_INVALID_CREDENTIALS`, `AUTH_SESSION_INVALID`, `AUTH_SESSION_EXPIRED`, `AUTH_SESSION_REVOKED`                                                                                                                     | Login failure or session unusable.                                                     |
| 403  | `AUTH_ACCOUNT_SUSPENDED`, `AUTHZ_FORBIDDEN`, `AUTH_CSRF_INVALID`, `AUTH_RESTRICTED_SESSION`, `AUTH_ACCOUNT_NOT_VERIFIED`, `AUTH_MFA_REQUIRED`, `AUTH_STEP_UP_REQUIRED`                                                 | Account/session state, CSRF failure, permission denial, MFA or step-up challenge.      |
| 404  | `NOT_FOUND`                                                                                                                                                                                                            | Resource missing; must not be used to infer access rights.                             |
| 405  | `METHOD_NOT_ALLOWED`                                                                                                                                                                                                   | Unsupported method; generic client failure with no route or permission disclosure.     |
| 409  | `AUTH_DUPLICATE_EMAIL`, `AUTH_DUPLICATE_PHONE`                                                                                                                                                                         | Registration/contact conflict; not part of Admin login.                                |
| 423  | `AUTH_ACCOUNT_LOCKED`                                                                                                                                                                                                  | Login lockout under G4.                                                                |
| 429  | `AUTH_RATE_LIMITED`, `AUTH_CODE_MAX_ATTEMPTS`, `AUTH_MFA_INVALID`                                                                                                                                                      | Rate limit or attempt ceiling.                                                         |
| 503  | `DEPENDENCY_UNAVAILABLE`                                                                                                                                                                                               | Redis/security dependency unavailable.                                                 |
| 500  | `INTERNAL_ERROR`                                                                                                                                                                                                       | Generic server failure; no details disclosed.                                          |

Primary definitions: `apps/api/src/common/errors/error-codes.ts`. Emitted-code evidence includes `mfa.service.ts:348-350` and `:377-379` for `AUTH_MFA_RECOVERY_INVALID`. Mapping evidence: `all-exceptions.filter.ts:44-90`; `METHOD_NOT_ALLOWED` is mapped from HTTP 405 at `:86` rather than thrown as an `AppException` in observed auth flows.

Declared but not thrown in observed source: `AUTH_MFA_REPLAY`, `AUTH_PASSWORD_WEAK`, `AUTH_PASSWORD_MISMATCH`, `AUTH_CODE_EXPIRED`, `AUTH_PRIVILEGED_FIELD_REJECTED`. These are unknown contracts for frontend purposes and must not be treated as available behavior.

## 5. Frontend authentication contract

All behavior below is proposed, not implemented.

### Login

**PROPOSED — NOT APPROVED:** Replace the local-only `AdminLoginForm` success simulation with a request to `POST /api/v1/auth/login` carrying identifier and password, with credentials included through the approved transport.

**PROPOSED — NOT APPROVED:** Parse the success envelope and dispatch on `data.status` exactly as returned by the backend; do not infer success from HTTP 200 alone.

**PROPOSED — NOT APPROVED:** On `AUTHENTICATED`, keep `data.csrfToken` in memory, then bootstrap identity through `GET /api/v1/auth/me` before rendering any protected Admin content.

**PROPOSED — NOT APPROVED:** On `401 AUTH_INVALID_CREDENTIALS`, show a generic incorrect-credentials message; do not reveal whether the identifier exists.

**PROPOSED — NOT APPROVED:** On `423 AUTH_ACCOUNT_LOCKED`, show a generic temporary-lock message without changing G4 lockout values.

**PROPOSED — NOT APPROVED:** On `403 AUTH_ACCOUNT_SUSPENDED`, clear client identity state and show a generic access-unavailable state.

**PROPOSED — NOT APPROVED:** On `429`, show a generic rate-limit message. The backend currently provides no `Retry-After` header, so the UI must not invent a countdown.

### Authenticated session bootstrap

**PROPOSED — NOT APPROVED:** Use `GET /api/v1/auth/me` as the authoritative identity bootstrap for protected Admin routes.

**PROPOSED — NOT APPROVED:** Consume only the verified shape: `id`, `email`, `phone`, `firstName`, `lastName`, `status`, `emailVerifiedAt`, `phoneVerifiedAt`, `roleCodes`, `permissions`, `vendorIds` (`auth.service.ts:362-376`).

**PROPOSED — NOT APPROVED:** Treat identity and permissions from `/auth/me` as request-scoped server data plus transient client display cache; never use cached values as proof of authorization.

**PROPOSED — NOT APPROVED:** If `/auth/me` returns 401 session codes, redirect to `/login` with a generic session message.

**PROPOSED — NOT APPROVED:** If `/auth/me` returns `403 AUTHZ_FORBIDDEN`, render the existing `/unauthorized` state without revealing protected content.

### MFA required

**PROPOSED — NOT APPROVED:** On login status `MFA_REQUIRED`, keep `challengeToken` only in memory for the current login flow and render the MFA code/recovery form.

**PROPOSED — NOT APPROVED:** Submit authenticator codes to `POST /api/v1/auth/mfa/verify` and recovery codes to `POST /api/v1/auth/mfa/recovery` using the existing public challenge-token contract.

Verified challenge behavior: the challenge TTL is 10 minutes (`session-payload.ts:46`; `session.service.ts:254-263`). Invalid or expired challenges return `400 AUTH_TOKEN_INVALID` (`mfa.service.ts:236-239`, `:287-297`, `:316-318`, `:353-363`). Failed codes increment the challenge attempt counter and return `400 AUTH_MFA_INVALID` or `400 AUTH_MFA_RECOVERY_INVALID` (`mfa.service.ts:256-266`, `:340-350`). The configured attempt ceiling defaults to five (`configuration.ts:181`); when reached, the backend revokes the session and returns `429 AUTH_MFA_INVALID` with the instruction to sign in again (`mfa.service.ts:62-70`). Successful verification or recovery consumes the challenge and deletes both challenge and attempt keys (`session.service.ts:293-310`; `mfa.service.ts:287`, `:353`). A separate rate-limit response is `429 AUTH_RATE_LIMITED` from the generic limiter and does not itself revoke the session (`rate-limit.service.ts:47-51`).

**PROPOSED — NOT APPROVED:** After successful MFA finalization, do not rely on the `{ requiresMfa: true }` response for identity; refetch `GET /api/v1/auth/csrf` and `GET /api/v1/auth/me` because MFA finalization rotates the session and CSRF token (`mfa.service.ts:300-308`, `:382-391`).

**PROPOSED — NOT APPROVED:** On `400 AUTH_MFA_INVALID` or `400 AUTH_MFA_RECOVERY_INVALID`, show a generic challenge failure and keep the user in the active MFA flow while the challenge remains valid.

**PROPOSED — NOT APPROVED:** On `400 AUTH_TOKEN_INVALID`, treat the challenge as invalid or expired and restart login rather than retrying the same challenge.

**PROPOSED — NOT APPROVED:** On `429 AUTH_RATE_LIMITED`, show a generic temporary-block message; do not invent retry timing.

**PROPOSED — NOT APPROVED:** On `429 AUTH_MFA_INVALID`, treat the response as the MFA attempt-ceiling failure: the backend has revoked the session, so clear in-memory challenge/identity state and restart login rather than retrying the challenge.

**PROPOSED — NOT APPROVED:** Do not make `/mfa` a deep-linkable proof of MFA state. A direct visit with no in-memory challenge should return the user to `/login`.

### MFA enrollment required

**PROPOSED — NOT APPROVED:** On login status `MFA_ENROLLMENT_REQUIRED`, render an enrollment path using the existing backend endpoints `POST /api/v1/auth/mfa/enrollment` and `POST /api/v1/auth/mfa/enrollment/confirm`.

**PROPOSED — NOT APPROVED:** Treat `{ secret, otpauthUri }` and `{ recoveryCodes }` as one-time sensitive setup data; do not persist them in browser storage or logs.

**PROPOSED — NOT APPROVED:** After enrollment confirmation, refetch CSRF and identity before rendering protected content.

**PROPOSED — NOT APPROVED:** Do not add a new enrollment route or new navigation item because `ADMIN-SITEMAP.md` defines no approved enrollment route; reuse the current auth flow unless a separate UI route is later approved.

### Verification required

**PROPOSED — NOT APPROVED:** On login status `VERIFICATION_REQUIRED`, restrict the UI to verification/resend behavior only, matching G3 and `API-DESIGN.md:511`.

**PROPOSED — NOT APPROVED:** Use the existing public endpoints `POST /api/v1/auth/email/verify` and `POST /api/v1/auth/email/resend`.

**PROPOSED — NOT APPROVED:** Do not attempt `/auth/me`, Admin data endpoints, or protected navigation while the session is restricted.

**PROPOSED — NOT APPROVED:** Do not offer logout from the restricted state until the backend restricted-session logout defect is resolved; the current backend denies it with 403 `AUTH_RESTRICTED_SESSION`.

### CSRF token retrieval and refresh

**PROPOSED — NOT APPROVED:** Send `X-CSRF-Token` on every state-changing, non-public, non-exempt request. The current guard bypasses `GET`/`HEAD`/`OPTIONS`, handlers marked `@Public`, and handlers marked `@CsrfExempt`; it does not protect every unsafe method (`csrf.guard.ts:21-32`).

**PROPOSED — NOT APPROVED:** Treat the current state-changing public auth endpoints as intentionally outside CSRF protection: register, login, email verification, verification resend, password-reset request, password-reset confirm, MFA verify, and MFA recovery (`auth.controller.ts:51-188`). No `@CsrfExempt` handler was observed in the current auth controller, but the guard supports the decorator.

**PROPOSED — NOT APPROVED:** Store the CSRF token in memory only; do not write it to `localStorage`, `sessionStorage`, logs, or URLs.

**PROPOSED — NOT APPROVED:** Refresh the token with `GET /api/v1/auth/csrf` after page reload, login bootstrap, MFA completion, enrollment confirmation, or any response that indicates session rotation.

**PROPOSED — NOT APPROVED:** On `403 AUTH_CSRF_INVALID`, refresh once and show a generic retry state; do not automatically replay non-idempotent mutations.

**PROPOSED — NOT APPROVED:** If a cross-origin strategy is later approved, require CORS configuration to expose or otherwise deliver the token safely; do not rely on reading the `x-csrf-token` header without verifying CORS exposure.

### Logout

**PROPOSED — NOT APPROVED:** Call `POST /api/v1/auth/logout` with CSRF for normal authenticated sessions and treat HTTP 204 as success.

**PROPOSED — NOT APPROVED:** On successful logout, clear in-memory identity/permissions/CSRF state and redirect to `/login`.

**PROPOSED — NOT APPROVED:** Do not perform a local-only logout that leaves the backend session valid.

**PROPOSED — NOT APPROVED:** Do not call logout from restricted sessions until the backend accepts restricted logout.

### Session expiration and revoked sessions

**PROPOSED — NOT APPROVED:** Treat `401 AUTH_SESSION_EXPIRED`, `AUTH_SESSION_REVOKED`, and `AUTH_SESSION_INVALID` as terminal session states.

**PROPOSED — NOT APPROVED:** Clear client identity/permissions/CSRF state and redirect to `/login` with a generic session message.

**PROPOSED — NOT APPROVED:** Treat `403 AUTH_ACCOUNT_SUSPENDED` as a terminal account state with all sessions revoked by the backend; do not attempt silent refresh.

**PROPOSED — NOT APPROVED:** Do not implement silent session renewal; the backend has no refresh endpoint and absolute expiry must not be extended.

### Restricted sessions

**PROPOSED — NOT APPROVED:** Treat `403 AUTH_RESTRICTED_SESSION` and `403 AUTH_ACCOUNT_NOT_VERIFIED` as verification-required states.

**PROPOSED — NOT APPROVED:** Hide all protected Admin content and navigation actions in this state; show only verification/resend and generic help.

**PROPOSED — NOT APPROVED:** Do not treat the existence of an HttpOnly cookie as an authenticated, authorized Admin session.

### Permission denied

**PROPOSED — NOT APPROVED:** On `403 AUTHZ_FORBIDDEN`, render `/unauthorized` or an equivalent static denied panel without revealing the protected resource.

**PROPOSED — NOT APPROVED:** Do not retry the same action automatically and do not expose the required permission string in user-facing errors.

**PROPOSED — NOT APPROVED:** Keep client-side permission filtering strictly advisory; backend permissions remain authoritative.

### Step-up authentication

**PROPOSED — NOT APPROVED:** On `403 AUTH_STEP_UP_REQUIRED`, prompt for password and, when MFA is required, a current code using `POST /api/v1/auth/step-up`.

**PROPOSED — NOT APPROVED:** Send only the verified fields `password` and optional `code` (`apps/api/src/auth/dto/step-up.dto.ts:3-12`).

**PROPOSED — NOT APPROVED:** Treat `400 AUTH_INVALID_CREDENTIALS`, `400 AUTH_MFA_REQUIRED`, `400 AUTH_MFA_ENROLLMENT_REQUIRED`, and `400 AUTH_MFA_INVALID` as step-up failures with generic UI messages.

**PROPOSED — NOT APPROVED:** After a successful step-up response, retry only the original safe/idempotent read or the user-confirmed sensitive action; do not automatically resubmit financial or irreversible mutations.

**PROPOSED — NOT APPROVED:** Respect the backend step-up window of 10 minutes (`auth.service.ts:52`, `:452-461`) without extending or caching it client-side.

### Unauthorized access and forbidden pages

**PROPOSED — NOT APPROVED:** Use `/login` for missing/invalid/expired sessions and `/unauthorized` for authenticated-but-forbidden states.

**PROPOSED — NOT APPROVED:** Keep both pages generic and non-enumerating; do not reveal which role, permission, vendor, or workspace was missing.

**PROPOSED — NOT APPROVED:** Do not create `/support/*`, `/finance/*`, `/warehouse/*`, `/delivery/*`, or `/operations/*` handling under this contract.

### Network/API failure

**PROPOSED — NOT APPROVED:** Treat network failure, `503 DEPENDENCY_UNAVAILABLE`, and `500 INTERNAL_ERROR` as temporary service failures.

**PROPOSED — NOT APPROVED:** Show a generic retry state without exposing stack traces, URLs, cookies, headers, request IDs, or backend internals.

**PROPOSED — NOT APPROVED:** Do not clear a possibly valid session solely because of a transient network failure; revalidate with `/auth/me` before changing auth UI state.

**PROPOSED — NOT APPROVED:** Do not log request bodies, passwords, CSRF tokens, cookies, recovery codes, or verification codes from the frontend.

## 6. Next.js integration boundary

### Server-side session validation

Backend enforcement is centralized through global guards (`security.module.ts:22-27`; `session-auth.guard.ts:26-90`), and mandatory architecture requires server-side authorization on every protected operation (`SECURITY-ARCHITECTURE.md:78`; `API-DESIGN.md:26`).

**PROPOSED — NOT APPROVED:** Validate protected Admin routes on the server by calling the centralized backend `/api/v1/auth/me` with the forwarded session cookie.

**PROPOSED — NOT APPROVED:** Do not read Redis, PostgreSQL, Prisma models, or session hashes directly from `apps/admin-web`; G7 requires centralized auth.

**PROPOSED — NOT APPROVED:** Require authoritative session validation in a server layout or server component for every protected route before protected content is rendered. Middleware may only prefilter or redirect; it must never be the authorization boundary.

**PROPOSED — NOT APPROVED:** Map server validation failures using the same contracts as client requests: session codes to `/login`, MFA codes to the auth flow, verification codes to verification-only state, and `AUTHZ_FORBIDDEN` to `/unauthorized`.

### Protected Admin route groups

**PROPOSED — NOT APPROVED:** Group future protected Admin pages under a server-enforced route group/layout.

**PROPOSED — NOT APPROVED:** Keep `/preview/dashboard` clearly preview-only until server validation exists; do not silently reclassify it as protected.

**PROPOSED — NOT APPROVED:** Limit the first protected surface to the approved Admin shell/dashboard scope; do not add unresolved operational workspaces.

### Public authentication routes

**PROPOSED — NOT APPROVED:** Keep `/login`, `/mfa`, `/forgot-password`, and `/unauthorized` as public UI routes.

**PROPOSED — NOT APPROVED:** Keep `/mfa` dependent on an in-memory challenge from a current login flow rather than treating direct navigation as valid MFA state.

**PROPOSED — NOT APPROVED:** Keep password recovery generic because `POST /auth/password-reset/request` returns 202 and the backend does not disclose account existence.

### API client

**PROPOSED — NOT APPROVED:** Add separate server-side and browser-side API client responsibilities: server requests forward cookies and use server-only configuration; browser requests include credentials and in-memory CSRF tokens.

**PROPOSED — NOT APPROVED:** Parse success and error envelopes consistently; treat 204 responses as body-less success.

**PROPOSED — NOT APPROVED:** Keep API base URLs and any sensitive configuration server-side; do not expose secrets in `NEXT_PUBLIC_*` variables.

**PROPOSED — NOT APPROVED:** Keep API calls outside UI components where practical, separating transport, auth state, and presentation.

### CSRF token lifecycle

**PROPOSED — NOT APPROVED:** Initialize CSRF token from login or `GET /auth/csrf`; refresh after MFA/enrollment/session rotation and on `AUTH_CSRF_INVALID`.

**PROPOSED — NOT APPROVED:** Keep CSRF token in memory and attach it only to state-changing, non-public, non-exempt requests.

**PROPOSED — NOT APPROVED:** Do not cache CSRF tokens across users, tabs, or logout.

### Temporary identity/permission state

**PROPOSED — NOT APPROVED:** Keep identity/permission state transient and request-scoped on the server.

**PROPOSED — NOT APPROVED:** If client state is needed for display, derive it from `/auth/me`, invalidate it on logout/session errors, and refresh it on protected route entry.

**PROPOSED — NOT APPROVED:** Do not persist roles or permissions in browser storage and do not treat them as authorization evidence.

### Unauthorized and forbidden pages

**PROPOSED — NOT APPROVED:** Reuse the existing sample pages as the presentation basis, but only after real server validation determines the state.

**PROPOSED — NOT APPROVED:** Keep denied states static, accessible, and non-revealing.

## 7. Permission handling

### Allowed consumption of backend identity

**PROPOSED — NOT APPROVED:** Consume `roleCodes` and `permissions` only from `POST /auth/login` (`AUTHENTICATED`) or `GET /auth/me`.

**PROPOSED — NOT APPROVED:** Use these values only for transient display decisions after an explicit approved mapping exists.

**PROPOSED — NOT APPROVED:** Derive no new roles, permissions, route access, workspace ownership, or operational authority from these values.

### Prohibited invention

**PROPOSED — NOT APPROVED:** Do not invent role-to-route mappings.

**PROPOSED — NOT APPROVED:** Do not map `operations.warehouse.manage`, `operations.delivery.manage`, or `finance.manage` to Admin navigation until DEC-011 is resolved and an approved matrix exists.

**PROPOSED — NOT APPROVED:** Do not implement Support, Finance, Warehouse/Fulfilment, Delivery/Logistics, or "Operations" routes under this contract.

**PROPOSED — NOT APPROVED:** Keep `ADMIN-SITEMAP.md:79-82` placeholders non-interactive, non-focusable, and non-navigable.

### Authorization boundary

**PROPOSED — NOT APPROVED:** Treat backend endpoint guards and server-side route validation as the only authorization boundary.

**PROPOSED — NOT APPROVED:** Treat client navigation filtering, hiding, disabling, and `aria-disabled` as UI behavior only.

**PROPOSED — NOT APPROVED:** Revalidate on protected route entry instead of trusting cached client permissions.

## 8. Security gaps and dependencies

| Finding                                                | Classification               | Verified evidence                                                                                                                                           | Impact on this contract                                                                        |
| ------------------------------------------------------ | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Restricted-session logout issue                        | Backend dependency           | `session-auth.guard.ts:84-89`; `auth.controller.ts:70-76`; no `@AllowRestricted()` usage; `auth.integration.spec.ts:120-121`                                | Verification-only UI cannot offer working logout until the backend allows it.                  |
| Password-reset cookie clearing                         | Backend dependency           | `auth.controller.ts:139-146` has no cookie clear; `verification.service.ts:201-227` revokes sessions only; `session.service.ts:326-334` clear helper exists | Password reset may leave a stale cookie that becomes invalid on next request.                  |
| Plain `Error` mapped to HTTP 500                       | Backend dependency           | `all-exceptions.filter.ts:44-47`, `:75-80`; `auth.controller.ts:244-247`; `admin.controller.ts:65-68`                                                       | `AUTH_SESSION_INVALID` can surface as 500 `INTERNAL_ERROR`, confusing frontend state handling. |
| Missing `Retry-After` header                           | Backend dependency           | `rate-limit.service.ts:35-38`, `:47-51`; no `setHeader('Retry-After', ...)` in API source                                                                   | Frontend must show generic throttling without invented cooldowns.                              |
| Missing G4 retention worker                            | Backend dependency           | `configuration.ts:188-190`; no scheduler/worker consumer found; `app.module.ts:16-29`                                                                       | Retention configuration exists but G4 retention jobs remain a production dependency.           |
| Notification delivery still stubbed                    | Backend dependency           | `notification.service.ts:22-37` always returns `delivered: false`                                                                                           | Verification and password-reset flows are not production-ready.                                |
| Incomplete Admin API permission and ownership coverage | Backend dependency           | `admin.controller.ts:17-63` implements five endpoints; `API-DESIGN.md:284-293` lists more; `identity.service.ts:100-108` helpers unused                     | Future Admin modules cannot assume endpoint/permission or ownership coverage.                  |
| CORS and cookie configuration not finalized            | Deployment/security decision | `main.ts:9-37` has no CORS; `configuration.ts:162-171` cookie defaults; `.env.example` declares CORS origin config not read by API                          | Choice between Strategy A and B requires approval and deployment configuration.                |
| No Admin API client/server route guard                 | Frontend dependency          | `apps/admin-web/package.json:5-23`; no `middleware.ts`, API client, fetch, cookie/session read, or tests found                                              | Auth integration cannot start without frontend transport and server validation work.           |
| No approved role-to-route matrix                       | Deployment/security decision | `ADMIN-SITEMAP.md:224`; `ADMIN-COMPONENT-SPEC.md:142`                                                                                                       | Permission-aware navigation cannot be implemented beyond display-only behavior until approved. |
| DEC-011 remainder unresolved                           | Deployment/security decision | `SRS.md:614`; `SYSTEM-ARCHITECTURE.md:68`, `:92`; `ADMIN-SITEMAP.md:174-180`                                                                                | Operational workspaces remain non-interactive and out of scope.                                |

No fix or implementation for any listed finding is included in this contract.

## 9. Proposed implementation sequence

All phases below are `PROPOSED — NOT APPROVED`.

| Phase                        | Scope                                                                                                                                          | Files likely to change                                                                                                                               | Dependencies                                                    | Security requirements                                                                  | Tests required                                                                          | Completion criteria                                                                                                                        |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 0 — Decision gate            | Approve or reject transport strategy, cookie posture, and this contract                                                                        | This contract; potential future ADR only                                                                                                             | Stakeholder approval; G1–G8 preservation                        | No G4 value changes; no G7 boundary change; DEC-011 unchanged                          | Document review only                                                                    | Explicit approval recorded before any implementation.                                                                                      |
| 1 — Transport proof          | Prove selected same-origin/proxy or credentialed cross-origin path                                                                             | Likely `apps/admin-web/next.config.ts`, deployment/ingress config, possibly `apps/api/src/main.ts` and `.env.example` only if Strategy B is approved | Phase 0                                                         | Secure cookies preserved; no wildcard CORS; no cookie policy weakening                 | Cookie round-trip, preflight if applicable, TLS/local parity                            | Login response sets cookie, a state-changing, non-public, non-exempt request carries CSRF successfully, and no sensitive header is logged. |
| 2 — API transport primitives | Add typed API client, envelope parsing, error mapping, CSRF lifecycle                                                                          | Likely new `apps/admin-web/lib/api/*`; no existing source modified by this task                                                                      | Phase 1                                                         | No token/session storage in browser storage; no secret exposure; generic error mapping | Unit tests for envelope/error/CSRF handling                                             | All auth flows use one transport contract and 204/error envelopes behave consistently.                                                     |
| 3 — Server route boundary    | Add server-side `/auth/me` validation and protected/public route grouping                                                                      | Likely `apps/admin-web/middleware.ts`, server layouts, route group files, auth helpers                                                               | Phase 2 and `GET /auth/me`                                      | Server-side validation before protected rendering; client state never authoritative    | E2E deep-link, unauthenticated, expired, forbidden, and MFA/verification redirect tests | Direct protected URLs cannot render protected content without server-validated session state.                                              |
| 4 — Auth flow wiring         | Connect login, MFA, enrollment, verification, logout, step-up, and expiry UX                                                                   | Likely `components/auth/AdminLoginForm.tsx`, `MfaForm.tsx`, `ForgotPasswordForm.tsx`, related pages                                                  | Phases 1–3; backend status/error contracts                      | Handle actual codes; no invented statuses; no fake success; generic messages           | E2E login statuses, CSRF refresh, logout, expiry, revoked/suspended, step-up            | Preview-only notices for auth can be removed only after real backend flow is verified.                                                     |
| 5 — Permission display       | Add advisory permission-aware display only after approval                                                                                      | Likely `components/admin/navigation.ts`, `AdminSidebar.tsx`, `AdminTopbar.tsx`                                                                       | Approved matrix; DEC-011 remains separate                       | Backend RBAC remains boundary; unresolved placeholders non-interactive                 | Unit/UI tests proving hidden items do not grant access                                  | Navigation reflects approved mapping only and never enables unresolved operational routes.                                                 |
| 6 — Backend hardening track  | Resolve restricted logout, reset cookie clearing, 401 mapping, Retry-After, retention jobs, notification delivery, endpoint/ownership coverage | `apps/api/**`, per approved changes                                                                                                                  | Backend ownership approvals                                     | Preserve G1–G8 and G4 values; no new business rules                                    | Backend integration tests for each defect                                               | Each dependency is fixed and tested in a separate approved change.                                                                         |
| 7 — Release gate             | Run security regression and operational readiness checks                                                                                       | Documentation/test config as applicable                                                                                                              | Phases 1–6                                                      | No known critical auth/RBAC gap; no secrets logged; audit verified                     | Unit, integration, E2E, negative security tests, build/typecheck/lint per repo tooling  | All acceptance criteria pass and no DEC-011-dependent surface is exposed.                                                                  |
| 8 — Future business modules  | Implement Admin business areas only after auth release and separate approvals                                                                  | Future Admin module files                                                                                                                            | Approved route/permission matrix; DEC-011 for operational areas | Backend permissions/ownership per endpoint; step-up and audit where required           | Per-module unit, integration, E2E, and cross-user tests                                 | Explicitly separate from auth integration; no module is added by this contract.                                                            |

**PROPOSED — NOT APPROVED:** Keep authentication integration independent from future Admin business modules.

**PROPOSED — NOT APPROVED:** Do not enable Support, Finance, Warehouse/Fulfilment, Delivery/Logistics, or "Operations" workspaces during auth integration.

## 10. Validation checklist

- `PROPOSED — NOT APPROVED` is attached to every recommendation in Sections 3–9.
- No G1–G8 decision is changed.
- No G4 value is changed.
- G7 centralized authentication and separate Admin Portal are preserved.
- DEC-011 remains unresolved.
- No role-to-route matrix is invented.
- No new role, permission, operational workspace, Support/Finance/Warehouse/Delivery route, or "Operations" authority is created.
- No source file, Prisma schema, SRS, ADR, business rule, existing audit report, or other document is modified by this task.
- No authentication, RBAC, API client, middleware, route guard, CORS, or cookie implementation is performed by this task.
- No commit or push is performed.

## 11. Git status verification

Git status will be checked after this file is formatted. The expected result is that every pre-existing modified/untracked path remains present and unchanged by this task, with only this contract created.
