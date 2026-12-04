# Admin Portal Auth Contract Review Report

Historical status note: this report recorded CI-05, CI-06, MD-01, and MD-04 as unresolved findings. The project owner subsequently recorded B1–B5 in `ADMIN-PORTAL-AUTH-CI-05-06-STAKEHOLDER-ANSWER-RECORD.md`; the unapproved/pending statements here are superseded for those five items only. The review findings remain historical evidence, and this note does not approve the contract, authorize implementation or Phase 2, create an ADR or role matrix, or change G1–G8, G4, G7, or DEC-011.

## Audit type and boundary

This is a read-only, independent security and architecture review of `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md`. No source code, Prisma schema, SRS, ADR, business rule, existing audit report, or other existing document is modified by this task. The only file created by this task is this report.

This review preserves:

- G1–G8 exactly as recorded in `docs/requirements/SRS.md:629-642`.
- G4 authentication, session, MFA, rate-limit, and retention values without modification.
- G7 separate Admin Portal architecture with centralized auth and shared PostgreSQL.
- DEC-011 as partly resolved only by G7; the operational workspace remainder remains unresolved.

This review does **not** approve the proposed transport strategy, proxy design, cookie posture, role-to-route mapping, or any implementation phase. All contract recommendations remain proposed until explicitly approved.

## Review basis

Evidence reviewed:

- Contract: `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:73-104`, `:135-189`, `:223-282`, `:335-379`, `:445-476`.
- Prior readiness audit: `docs/audits/ADMIN-PORTAL-PHASE-2-READINESS-REPORT.md:31-69`, `:71-85`, `:87-111`, `:128-166`, `:168-210`, `:227-305`.
- G1–G8 and DEC-011: `docs/requirements/SRS.md:614`, `:629-642`; `docs/architecture/SECURITY-ARCHITECTURE.md:298-320`; `docs/architecture/API-DESIGN.md:503-516`; `docs/architecture/SYSTEM-ARCHITECTURE.md:66-92`, `:318-331`.
- Backend authorization rules: `docs/architecture/SECURITY-ARCHITECTURE.md:72-100`; `docs/architecture/API-DESIGN.md:19-32`, `:280-308`.
- Backend bootstrap, guards, errors, sessions, and rate limits: `apps/api/src/main.ts:9-37`; `apps/api/src/common/security.module.ts:22-27`; `apps/api/src/common/guards/session-auth.guard.ts:26-90`; `apps/api/src/common/guards/csrf.guard.ts:21-32`; `apps/api/src/common/filters/all-exceptions.filter.ts:29-90`; `apps/api/src/auth/session.service.ts:315-333`; `apps/api/src/common/services/rate-limit.service.ts:35-51`.
- MFA and login status behavior: `apps/api/src/auth/auth.service.ts:226-241`, `:300-359`; `apps/api/src/auth/mfa.service.ts:62-79`, `:170-215`, `:290-391`; `apps/api/src/auth/interfaces/session-payload.ts:40-46`.
- Admin Portal current state: `apps/admin-web/next.config.ts:3-5`; `apps/admin-web/app/layout.tsx:13-19`; `apps/admin-web/app/page.tsx:1-5`; `apps/admin-web/components/auth/AdminLoginForm.tsx:20-49`; `apps/admin-web/package.json:5-23`.

## Executive verdict

The contract is a useful baseline and correctly preserves centralized authentication, backend-authoritative RBAC, G1–G8, G4 values, G7, and DEC-011. It accurately describes most login statuses, cookie guarantees, CSRF mechanics, MFA finalization, and restricted-session limits.

The contract is **not ready for approval** because:

- The same-origin/proxy strategy is not selected, approved, or technically proven.
- Cache, forwarded-header, request-ID, and sensitive-header logging behavior is undefined.
- CSRF wording is broader than the actual guard behavior.
- MFA challenge TTL, attempt ceiling, and post-revocation behavior are incomplete.
- Error-code coverage omits codes actually emitted by the backend.
- Server-side route protection wording could be misread as allowing middleware-only authorization.
- Confirmed backend defects and production-readiness gaps remain unresolved in a separate track.

No implementation should begin from this contract until Phase 0 decisions and the contract corrections below are completed.

## Direct answers to the requested proxy questions

### Cookie and `Set-Cookie` forwarding

Next.js rewrites and ingress proxies can act as URL proxies, but reliable auth behavior requires an explicitly chosen mechanism and end-to-end proof. The current Admin app has no rewrite configuration (`apps/admin-web/next.config.ts:3-5`). The contract only says "ingress/reverse-proxy or Next rewrite" (`ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:92`) and does not define which component forwards or rewrites `Cookie` and `Set-Cookie`.

Assessment: possible, not proven, not approved. A transport proof must verify login sets the cookie, `/auth/me` receives it, logout clears it, and no sensitive header is logged.

### Response headers and status codes

The contract requires preserving `Cookie`, `Set-Cookie`, `X-CSRF-Token`, and request-id headers (`ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:92`), but it does not define cache headers, status-code preservation, redirect behavior, or proxy error behavior. The backend bootstrap sets global prefix, Helmet, cookie parser, validation, Swagger, and listener settings but no CORS, trusted-proxy, or explicit auth `Cache-Control: no-store` policy (`apps/api/src/main.ts:9-37`).

Assessment: status codes and headers can be preserved by an HTTP proxy, but the current contract does not guarantee them. Auth/identity responses need explicit `no-store` behavior; redirects and proxy errors must not create ambiguous frontend states.

### Server components and browser requests

Browser requests to same-origin `/api/v1/...` are compatible with the proposed proxy model. Server components, server layouts, route handlers, and middleware do not automatically receive browser cookies or resolve relative URLs the same way browser code does. The contract's "forwarded session cookie" wording (`ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:339`) and server/browser client split (`:365`) need exact rules for absolute backend URLs, explicit cookie forwarding, and avoiding self-proxy loops.

Assessment: workable only with separate, explicit server-side and browser-side clients and authoritative server-layout validation on protected pages.

### Caching, redirects, forwarded headers, and logging

The contract says the proxy must preserve TLS, avoid spoofed forwarded headers, and avoid sensitive header logs (`ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:94`), but it does not specify how. The API accepts an `x-request-id` from clients when it matches a regex and derives a hashed IP from `request.ip` (`apps/api/src/common/middleware/request-context.middleware.ts:15-27`), while `main.ts` has no trusted-proxy configuration (`apps/api/src/main.ts:9-37`).

Assessment: unresolved. Without a trusted-proxy policy, rate-limit keys and audit IP hashes can reflect proxy addresses. Without `Cache-Control: no-store`, identity, CSRF, or auth responses could be cached by an intermediary. These are decision gates, not implementation details.

## Findings

### Confirmed defects

#### CD-01 — Restricted sessions cannot log out

- Severity: Medium
- Evidence: `apps/api/src/common/guards/session-auth.guard.ts:84-89` rejects restricted sessions unless the handler allows them; `apps/api/src/auth/auth.controller.ts:70-76` exposes logout without a restricted-session allowance; the contract acknowledges the consequence at `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:255` and `:277`.
- Why it matters: an unverified user cannot terminate a restricted session through the supported API, leaving a live cookie-backed session until expiry.
- Required correction: allow logout from restricted sessions through an explicit backend exemption while still revoking the session hash, clearing the cookie, and auditing the event; add integration coverage.
- Stakeholder approval needed: No.
- ADR or backend change needed: Backend change required; no ADR.

#### CD-02 — Password reset revokes sessions but does not clear the browser cookie

- Severity: Medium
- Evidence: `apps/api/src/auth/auth.controller.ts:139-146` calls password reset with no response object; `apps/api/src/auth/verification.service.ts:201-225` revokes sessions but never clears the cookie; compare normal logout at `apps/api/src/auth/auth.service.ts:385-388`.
- Why it matters: the browser retains the session cookie after all sessions are revoked, producing misleading invalid-session errors and requiring a separate clear-path.
- Required correction: pass the response through the reset flow and clear the session cookie atomically with revocation; add integration coverage.
- Stakeholder approval needed: No.
- ADR or backend change needed: Backend change required; no ADR.

#### CD-03 — Plain `Error` is mapped to 500 instead of 401

- Severity: Medium
- Evidence: `apps/api/src/auth/auth.controller.ts:244-246` and `apps/api/src/admin/admin.controller.ts:65-67` throw `new Error('AUTH_SESSION_INVALID')`; `apps/api/src/common/filters/all-exceptions.filter.ts:44-80` maps unrecognized errors to generic 500 `INTERNAL_ERROR`.
- Why it matters: a missing request principal becomes a server failure instead of a terminal invalid-session response, which can mislead clients and monitoring.
- Required correction: throw `AppException(401, ErrorCode.AUTH_SESSION_INVALID, ...)` in both helpers and add unit/integration coverage.
- Stakeholder approval needed: No.
- ADR or backend change needed: Backend change required; no ADR.

#### CD-04 — Rate-limit responses do not emit `Retry-After`

- Severity: Low
- Evidence: `apps/api/src/common/services/rate-limit.service.ts:35-51` computes `retryAfterMs` but `assertAllowed` throws a 429 `AUTH_RATE_LIMITED` without setting a retry header; the contract explicitly says clients must not invent retry timing at `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:233`.
- Why it matters: clients cannot distinguish a short temporary limit from a longer lockout and may retry too aggressively or show incorrect messaging.
- Required correction: attach `Retry-After` to 429 responses and document the unit; add response assertions.
- Stakeholder approval needed: No.
- ADR or backend change needed: Backend change required; no ADR.

#### CD-05 — G4 retention values are configured but no cleanup worker exists

- Severity: Medium
- Evidence: `apps/api/src/config/configuration.ts:188-190` defines login-history, audit, and revoked-session retention values; repository search found those values only in configuration; `apps/api/src/app.module.ts:16-29` registers no scheduler or retention module; `apps/api/package.json:24-40` has no scheduler, BullMQ, or cron dependency.
- Why it matters: approved retention values are not enforced, creating G4 non-compliance and unbounded sensitive history growth.
- Required correction: implement approved retention jobs with tests and operational monitoring without changing G4 values.
- Stakeholder approval needed: No for values; yes only if storage or retention policy changes.
- ADR or backend change needed: Backend change required; no ADR.

#### CD-06 — Notification delivery is stubbed

- Severity: High for production flows
- Evidence: `apps/api/src/common/services/notification.service.ts:22-37` always returns `delivered: false` with `provider_not_configured` or `provider_integration_pending`.
- Why it matters: email verification and password-reset flows cannot be relied on in production, even though the contract proposes frontend flows for them.
- Required correction: integrate an approved provider, keep credentials in environment variables, never log tokens or codes, and add delivery/failure tests.
- Stakeholder approval needed: Yes for provider and operational ownership.
- ADR or backend change needed: Backend change required; ADR if provider boundary changes architecture.

#### CD-07 — Admin Portal has no real auth transport, server guard, or test setup

- Severity: High for implementation readiness
- Evidence: `apps/admin-web/package.json:5-23` has no test script, API client, auth, or CORS dependency; `apps/admin-web/components/auth/AdminLoginForm.tsx:20-49` only validates locally and simulates success; `apps/admin-web/app/layout.tsx:13-19` only renders HTML/body; `apps/admin-web/app/page.tsx:1-5` only redirects; no `apps/admin-web/middleware.ts` exists.
- Why it matters: the proposed contract cannot move to implementation without transport primitives and security tests.
- Required correction: add typed server/browser API clients, CSRF lifecycle, server-side route validation, and unit/E2E tests after stakeholder approval.
- Stakeholder approval needed: No for the defect; yes for the transport strategy it will implement.
- ADR or backend change needed: No backend change; ADR only if portal/auth boundary changes.

#### CD-08 — Admin API and ownership enforcement coverage is incomplete

- Severity: High for later Admin modules
- Evidence: `apps/api/src/admin/admin.controller.ts:17-63` implements five guarded Admin endpoints; the documented catalogue is larger at `docs/architecture/API-DESIGN.md:284-293`; ownership rules are mandatory at `docs/architecture/API-DESIGN.md:302-308`; `apps/api/src/identity/identity.service.ts:100-108` defines `hasPermission` and `canManageVendor` with no observed call sites; prior audit records the gap at `docs/audits/ADMIN-PORTAL-PHASE-2-READINESS-REPORT.md:105-111`.
- Why it matters: UI permission display cannot compensate for missing backend permissions, ownership checks, step-up, and audit records.
- Required correction: implement endpoint-specific permissions, step-up where required, ownership checks, audit records, and negative cross-user tests per module.
- Stakeholder approval needed: Yes for the route/permission matrix.
- ADR or backend change needed: Backend change required; no ADR unless authorization architecture changes.

### Contract inaccuracies

#### CI-01 — CSRF wording is broader than backend behavior

- Severity: Medium
- Evidence: `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:90` says CSRF remains mandatory for unsafe methods; `:259` correctly says non-public endpoints; `apps/api/src/common/guards/csrf.guard.ts:21-25` returns early for `GET`/`HEAD`/`OPTIONS`, public handlers, and CSRF-exempt handlers.
- Why it matters: implementers could assume public state-changing endpoints receive CSRF protection when they do not.
- Required correction: state "all state-changing, non-public, non-exempt requests"; explicitly list public unsafe endpoints that bypass CSRF and record the accepted risk.
- Stakeholder approval needed: No unless changing the public endpoint CSRF policy.
- ADR or backend change needed: No.

#### CI-02 — Error-code table omits emitted codes

- Severity: Medium
- Evidence: `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:175-189` omits `AUTH_MFA_RECOVERY_INVALID`; `apps/api/src/common/errors/error-codes.ts:20` defines it and `apps/api/src/auth/mfa.service.ts:348-350`, `:377-379` throw it as HTTP 400; `apps/api/src/common/errors/error-codes.ts:33` defines `METHOD_NOT_ALLOWED`, mapped at `apps/api/src/common/filters/all-exceptions.filter.ts:86`.
- Why it matters: frontend error handling can treat a real invalid recovery code as an unknown state and cannot complete recovery flows safely.
- Required correction: add `AUTH_MFA_RECOVERY_INVALID` to the 400 row and `METHOD_NOT_ALLOWED` to a 405 row; keep the declared-but-unused list accurate.
- Stakeholder approval needed: No.
- ADR or backend change needed: No.

#### CI-03 — MFA challenge lifecycle is incomplete and 429 handling is misleading

- Severity: Medium
- Evidence: `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:225-233` tells the UI to keep the user in the MFA flow on challenge failures and to show a temporary block on 429; `apps/api/src/auth/interfaces/session-payload.ts:40-46` sets a 10-minute challenge TTL; `apps/api/src/auth/mfa.service.ts:62-70` revokes the session after the fifth failed attempt and returns 429 `AUTH_MFA_INVALID`; `:348-350` and `:377-379` throw invalid-code/recovery-code errors.
- Why it matters: after an attempt-ceiling revocation the session is gone, so remaining in the MFA flow is impossible; retry timing and restart behavior are ambiguous.
- Required correction: document TTL, maximum attempts, session revocation, challenge invalidation, and restart-login behavior; distinguish rate-limit 429 from attempt-ceiling 429.
- Stakeholder approval needed: No.
- ADR or backend change needed: No.

#### CI-04 — Server route protection wording permits middleware-only authorization

- Severity: High
- Evidence: `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:343` allows validation in "a server layout, server component, or middleware layer"; `docs/architecture/SECURITY-ARCHITECTURE.md:78` requires server-side authorization on every protected operation; `docs/architecture/API-DESIGN.md:26` requires authentication and permission checks on every protected operation; current Admin root layout has no guard at `apps/admin-web/app/layout.tsx:13-19`.
- Why it matters: middleware is an early redirect/filter, not a reliable rendering boundary; a bypass or misconfiguration could render protected content without an authoritative identity.
- Required correction: require authoritative backend session validation in a server layout or server component on every protected route; middleware may only prefilter/redirect.
- Stakeholder approval needed: No.
- ADR or backend change needed: No.

#### CI-05 — Proxy/cache/header section is incomplete and unproven

- Severity: High
- Evidence: `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:84-94` names required headers and broad proxy responsibilities but not the mechanism; `apps/admin-web/next.config.ts:3-5` has no rewrites; `apps/api/src/main.ts:9-37` has no CORS, trusted-proxy, or auth cache policy; `apps/api/src/common/middleware/request-context.middleware.ts:15-27` accepts a client `x-request-id` and derives `ipHash` from `request.ip`; prior audit identifies strategy and header gaps at `docs/audits/ADMIN-PORTAL-PHASE-2-READINESS-REPORT.md:37-40` and `:172`.
- Why it matters: Cookie/Set-Cookie forwarding, status preservation, no-store behavior, request-ID trust, IP attribution, and sensitive-header logging are not guaranteed. Cached identity/CSRF responses or proxy IP attribution would create security defects.
- Required correction: define exact transport component; require `Cookie`, `Set-Cookie`, `X-CSRF-Token`, `X-Request-Id`, and status preservation; set `Cache-Control: no-store` on auth/identity responses; configure trusted proxies and strip untrusted forwarded headers; ban sensitive header logging; add a transport proof test.
- Stakeholder approval needed: Yes.
- ADR or backend change needed: ADR required; backend change conditional on chosen transport.

#### CI-06 — Server-side API client wording is underspecified

- Severity: Medium
- Evidence: `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:339` says server validation calls `/api/v1/auth/me` with a forwarded cookie; `:365` separates server and browser clients; `apps/admin-web/package.json:5-23` has no API client; `apps/admin-web/next.config.ts:3-5` has no rewrite or base URL configuration.
- Why it matters: server-side `fetch` to a relative URL is not generally valid, browser cookies are not automatically available to server code, and self-proxying through the public origin can cause loops or double header handling.
- Required correction: specify that browser clients use same-origin relative `/api/v1` paths, while server layouts/components use a server-only absolute backend base URL and explicitly forward the incoming cookie; prohibit secrets in `NEXT_PUBLIC_*`.
- Stakeholder approval needed: No after transport is approved.
- ADR or backend change needed: No backend change; ADR only if the transport decision changes the boundary.

### Missing decisions

#### MD-01 — Transport strategy remains unapproved

- Severity: High
- Evidence: `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:445-448` defines Phase 0 as an approval gate; `docs/audits/ADMIN-PORTAL-PHASE-2-READINESS-REPORT.md:37-40` and `:172` identify unresolved proxy/CORS strategy; `apps/api/src/main.ts:9-37` has no CORS setup; `apps/admin-web/next.config.ts:3-5` has no rewrites.
- Why it matters: cookie domain, SameSite, Secure, CSRF delivery, and local/production parity cannot be validated until one transport is selected.
- Required correction: stakeholders must explicitly approve same-origin proxy, credentialed CORS, or an ingress alternative; record an ADR; then update the contract with exact configuration and tests.
- Stakeholder approval needed: Yes.
- ADR or backend change needed: ADR required; backend change conditional.

#### MD-02 — No approved role-to-permission-to-route matrix exists

- Severity: High
- Evidence: `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:447`, `:452`, `:457-459` defer mapping; `docs/audits/ADMIN-PORTAL-PHASE-2-READINESS-REPORT.md:111` and `:176` confirm the matrix is absent; the full Admin API surface is documented at `docs/architecture/API-DESIGN.md:284-293`.
- Why it matters: protected routes and permission-aware navigation require an approved mapping; inventing one would create unauthorized access or false assurance.
- Required correction: obtain stakeholder approval for the matrix before enabling permission-aware navigation or future business modules; keep backend endpoints authoritative.
- Stakeholder approval needed: Yes.
- ADR or backend change needed: Backend changes required when endpoints are added; no ADR unless authorization architecture changes.

#### MD-03 — DEC-011 operational workspace remainder is unresolved

- Severity: Medium
- Evidence: `docs/requirements/SRS.md:614` and `:641`; `docs/architecture/SYSTEM-ARCHITECTURE.md:68` and `:92`; `docs/audits/ADMIN-PORTAL-PHASE-2-READINESS-REPORT.md:198-210`; `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:459`.
- Why it matters: Support, Finance, Warehouse/Fulfilment, Delivery/Logistics, and "Operations" cannot be treated as approved authoritative workspaces.
- Required correction: keep affected areas non-interactive and non-navigable; obtain a separate stakeholder decision before adding routes, permissions, or portal-access rules.
- Stakeholder approval needed: Yes.
- ADR or backend change needed: ADR if portal decomposition changes; no backend change now.

#### MD-04 — CORS, CSP, and Swagger cookie-name drift are undecided

- Severity: Low
- Evidence: `apps/api/src/main.ts:13` disables Helmet CSP; `:26-33` hardcodes `tradeorbit_session` in Swagger; `apps/api/src/config/configuration.ts:163` makes the cookie name configurable; `.env.example:21` declares `CORS_ALLOWED_ORIGINS`; prior audit records the decision gap at `docs/audits/ADMIN-PORTAL-PHASE-2-READINESS-REPORT.md:187`.
- Why it matters: documentation and operational tooling can diverge from actual auth behavior, and a future cross-origin strategy needs an explicit CORS/CSP posture.
- Required correction: decide CORS and CSP posture with the transport strategy; generate Swagger cookie auth from configuration.
- Stakeholder approval needed: Yes for posture; no for configuration consistency.
- ADR or backend change needed: Backend change required for Swagger drift; ADR if CORS/CSP changes the security boundary.

### Recommendations

#### REC-01 — Add a transport proof before Phase 1 completion

- Severity: Medium
- Evidence: `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:448` names cookie round-trip and no sensitive-header logging but does not define exact assertions; `apps/admin-web/next.config.ts:3-5` and `apps/api/src/main.ts:9-37` show no proof is currently configured.
- Why it matters: auth failures caused by proxy behavior are easy to misdiagnose as backend or frontend defects.
- Required correction: require tests for login `Set-Cookie`, cookie forwarding on `/auth/me`, `X-CSRF-Token` delivery, 204 body-less logout, error status preservation, `Cache-Control: no-store`, trusted forwarded headers, and absence of sensitive header logs.
- Stakeholder approval needed: No.
- ADR or backend change needed: Backend change only if a chosen transport requires it.

#### REC-02 — Add a negative auth/RBAC E2E matrix to the release gate

- Severity: Medium
- Evidence: `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:450-454` requires tests but `apps/admin-web/package.json:5-23` has no test script; `docs/audits/ADMIN-PORTAL-PHASE-2-READINESS-REPORT.md:177` records the missing tests.
- Why it matters: protected-route, CSRF, MFA, expiry, and cross-user defects require negative tests, not only happy-path checks.
- Required correction: add E2E cases for direct deep links, unauthenticated access, expired/revoked sessions, MFA/verification routing, CSRF rotation, forbidden access, role-version change, and cross-user denial.
- Stakeholder approval needed: No.
- ADR or backend change needed: No.

### Non-blocking improvements

#### NBI-01 — Clarify cookie `maxAge` versus server-side privileged expiry

- Severity: Low
- Evidence: `apps/api/src/auth/session.service.ts:315-323` sets cookie `maxAge` to the maximum of customer and privileged absolute TTLs; `apps/api/src/config/configuration.ts:168-171` sets customer absolute TTL to 30 days and privileged absolute TTL to 8 hours; the contract describes secure cookie behavior at `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:80` and `:88-91`.
- Why it matters: the browser cookie may outlive a privileged server-side session; server validation still enforces expiry, but the mismatch can confuse operators and client diagnostics.
- Required correction: document that server-side absolute expiry is authoritative, or align cookie lifetime by role without changing approved G4 values.
- Stakeholder approval needed: No.
- ADR or backend change needed: Backend change optional; no ADR.

## Findings that require stakeholder approval

- MD-01: select and approve the transport strategy.
- MD-02: approve the role-to-permission-to-route matrix.
- MD-03: resolve the DEC-011 operational workspace remainder.
- MD-04: decide CORS/CSP posture.
- CI-05: approve proxy/cache/header handling before treating Strategy A as ready.
- CD-06: approve notification provider ownership.

## Required contract corrections before approval

1. Correct CSRF wording to "non-public, non-exempt" and list intentional public-state-changing bypasses.
2. Add `AUTH_MFA_RECOVERY_INVALID` and `METHOD_NOT_ALLOWED` to the error table.
3. Document MFA challenge TTL, attempt ceiling, session revocation, and restart-login behavior.
4. Make server layout/component validation authoritative; middleware is only a prefilter.
5. Replace the broad proxy paragraph with an exact transport, cache, forwarded-header, request-ID, logging, and test specification.
6. Define separate browser and server API client URL/cookie behavior.
7. Keep all backend hardening defects in the separate Phase 6 track; do not fold them into frontend auth work silently.

## G1–G8 preservation check

| Gate | Approved decision                                                                        | Review treatment                                                                                    |
| ---- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| G1   | Centralized role MFA policy and step-up                                                  | MFA/status/step-up contract reviewed; no values changed; Delivery/Logistics remains configurable.   |
| G2   | Redis-backed server sessions, HttpOnly cookies, CSRF                                     | Review confirms backend model; no alternate token model proposed; CSRF wording correction required. |
| G3   | Unverified sessions limited to verification/resend                                       | Review confirms contract preserves restriction; restricted logout defect remains a backend fix.     |
| G4   | Approved Argon2id, TTL, lockout, MFA, recovery, resend, retention, no-log-secrets values | No values changed; retention worker gap identified.                                                 |
| G5   | Guest checkout with secure identity                                                      | Out of scope for Admin Portal; preserved.                                                           |
| G6   | Optional Google sign-in with explicit linking                                            | Out of scope for Admin Portal; preserved.                                                           |
| G7   | Separate Admin Portal with centralized auth and shared PostgreSQL                        | Contract preserves centralized auth; server-side validation wording needs correction.               |
| G8   | pnpm workspaces monorepo                                                                 | No dependency or workspace change made.                                                             |

Canonical evidence: `docs/requirements/SRS.md:629-642`; `docs/architecture/SYSTEM-ARCHITECTURE.md:318-331`; `docs/architecture/SECURITY-ARCHITECTURE.md:307-320`; `docs/architecture/API-DESIGN.md:503-516`.

## Decision and approval status

- This review does not approve the auth integration contract or any proposed implementation phase.
- No same-origin proxy, ingress, or CORS strategy is approved by this review.
- No role, permission, route, workspace, or "Operations" authority is created.
- DEC-011 remains unresolved.
- G1–G8 and G4 values remain unchanged.
- Backend defects must be resolved in separately approved changes before production authentication integration is considered complete.

## Git status verification

Git status was inspected after formatting. Pre-existing working-tree changes were preserved and not modified by this review. `docs/audits/ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md` is the only new file created by this task. No commit or push was performed.
