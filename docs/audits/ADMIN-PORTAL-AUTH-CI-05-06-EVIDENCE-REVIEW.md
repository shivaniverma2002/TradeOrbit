# Admin Portal Auth Contract CI-05 and CI-06 Evidence Review

Status: EVIDENCE REVIEW — DOCUMENTATION ONLY — NOT AN APPROVAL

Current status note: decision questions in this review are now answered for B1–B5 by `ADMIN-PORTAL-AUTH-CI-05-06-STAKEHOLDER-ANSWER-RECORD.md`. The source evidence, CI-05 `UNVERIFIED` result, CI-06 `FAIL` result, and required evidence categories remain current; no decision status changes those evidence verdicts. REC-01 and REC-02 remain `PENDING`.

This report reviews CI-05 and CI-06 against the current repository evidence. It does not approve the contract, select a transport strategy, resolve CORS/CSP or cookie-name decisions, authorize Phase 2, approve role-to-route rules, or authorize any source change. It records what is proven by source, what is assumed, and what remains unverified.

## Audit scope

- Contract: `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md`.
- Review findings: `docs/audits/ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md:184-198`.
- Resolution criteria: `docs/audits/ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:32-33`.
- Prior unresolved-state evidence: `docs/audits/ADMIN-PORTAL-AUTH-CONTRACT-CI-01-04-FINAL-VERIFICATION.md:126-128`.
- Git status baseline before this report: 433 entries; target report absent.
- Existing files were inspected read-only; no source, test, config, schema, ADR, SRS, business rule, or application behavior was changed.
- Generated `.next` build artifacts were not treated as source-of-truth.

## Status definitions

- `PASS`: source evidence proves the described behavior or explicitly proves the finding is closed.
- `PARTIAL`: some source-backed baseline exists, but required proof is incomplete.
- `FAIL`: current source contradicts the required conformance target or the required behavior is absent.
- `UNVERIFIED`: evidence is insufficient to prove the required behavior; missing proof is not treated as approval.

## Result summary

| Check                                   | Result     | Summary                                                                                                                                |
| --------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| CI-05 baseline API boundary             | PASS       | API prefix, Helmet, cookie parser, Swagger security declarations, cookie defaults, and no backend `enableCors` are source-backed.      |
| CI-05 proxy/cache/header proof          | UNVERIFIED | No Admin rewrite, proxy, header, cache, or security-header configuration exists; no transport proof, no-store assertion, or log proof. |
| CI-05 request-ID/forwarded trust proof  | UNVERIFIED | API accepts a valid client `x-request-id` and uses `request.ip`; no trusted-proxy or forwarded-header policy is present.               |
| CI-05 overall                           | UNVERIFIED | CI-05 remains unresolved; baseline facts are proven, but the required transport and header behavior is not.                            |
| CI-06 no-client baseline                | PASS       | Contract baseline “no API client” is still true in Admin source.                                                                       |
| CI-06 browser-relative URL behavior     | FAIL       | No Admin browser client, `/api/v1` relative call, `fetch`, or credentials handling exists.                                             |
| CI-06 server-only absolute URL behavior | FAIL       | No Admin server client, route handler, middleware, or server-only backend configuration exists.                                        |
| CI-06 cookie forwarding and header use  | FAIL       | No `cookies()` read, `Cookie` forwarding, `x-csrf-token` forwarding, or envelope handling exists in Admin source.                      |
| CI-06 overall                           | FAIL       | Current Admin source cannot demonstrate CI-06 conformance; absence is evidence of a gap, not authorization to implement.               |

## CI-05 — proxy/cache/header evidence

### Contract and prior finding

- Strategy A is explicitly proposed, not approved: `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:75-94`.
- The contract states the API is mounted at `/api/v1`: `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:79`; source: `apps/api/src/main.ts:12`.
- The contract states the same-origin proxy forwards `/api/v1` while preserving `Cookie`, `Set-Cookie`, `X-CSRF-Token`, and request-ID headers: `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:92`.
- The contract requires TLS preservation, no sensitive-header logging, and avoidance of spoofed forwarded headers: `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:94`.
- CI-05 says the mechanism is not defined and requires an exact transport component, status preservation, `Cache-Control: no-store`, trusted proxies, forwarded-header stripping, request-ID trust, redirect rules, and log-redaction evidence: `docs/audits/ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md:184-191`.
- CI-05 requires signed decision/ADR evidence, transport proof, header/status assertions, no-store assertions, and log-redaction evidence: `docs/audits/ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:32`.
- Prior verification confirms CI-05 remains unresolved: `docs/audits/ADMIN-PORTAL-AUTH-CONTRACT-CI-01-04-FINAL-VERIFICATION.md:127`.

### Actual source evidence

- `apps/api/src/main.ts:12` sets the global prefix to `api/v1`.
- `apps/api/src/main.ts:13` installs Helmet with `contentSecurityPolicy: false` and `crossOriginResourcePolicy: false`.
- `apps/api/src/main.ts:14` installs `cookieParser`.
- `apps/api/src/main.ts:26-33` configures Swagger with `addCookieAuth('tradeorbit_session')` and API-key security for `X-CSRF-Token`.
- `apps/api/src/main.ts:9-37` contains no `enableCors`, no trusted-proxy configuration, no proxy middleware, and no cache-control policy.
- `apps/api/src/config/configuration.ts:163-167` defines cookie name, path, SameSite, Secure, and optional domain defaults.
- `apps/api/src/auth/session.service.ts:315-323` sets the session cookie with `httpOnly`, `secure`, `sameSite`, `path`, optional `domain`, and max age.
- `apps/api/src/auth/auth.controller.ts:65` and `:83` set `x-csrf-token` on login and CSRF responses.
- `apps/api/src/common/middleware/request-context.middleware.ts:15-18` accepts a client `x-request-id` matching `/^[A-Za-z0-9._-]{8,64}$/`; otherwise it generates a UUID.
- `apps/api/src/common/middleware/request-context.middleware.ts:19` derives IP from `request.ip` or `request.socket.remoteAddress`; `:22` emits `x-request-id`; `:26-27` hashes IP and user agent.
- `apps/api/src/common/interceptors/response-envelope.interceptor.ts:19-24` wraps success responses as `{ data, meta }`.
- `apps/api/src/common/filters/all-exceptions.filter.ts:34-41` maps exceptions to status and returns `{ error: body }`; `:37-39` logs only method and path for 5xx failures.
- `apps/api/src/common/services/audit.service.ts:21-34` redacts sensitive metadata keys including password, token, secret, credential, cookie, authorization, csrf, otp, recovery, card number, and CVV.
- A source grep over `apps/api/src` found no `enableCors`, `trust proxy`, `X-Forwarded`, `Forwarded`, `Cache-Control`, or `no-store` implementation.
- `apps/api/test/helpers.ts:191-228` proves API-level test helpers can extract `Set-Cookie` and send `Cookie` plus `x-csrf-token` directly to the API; this is not proxy proof.
- `apps/api/test/helpers.ts:90-104` creates a Nest application in tests with prefix and cookie parser only; it does not add CORS, proxy, or cache policy.
- `apps/admin-web/next.config.ts:3-5` contains only `reactStrictMode: true`; there are no rewrites, headers, redirects, proxy settings, cache settings, or security-header settings.
- `apps/admin-web/components/auth/AdminLoginForm.tsx:32-33` simulates a local busy/ready state; `:45-48` explicitly says authentication is not connected and no session was created.
- `apps/admin-web/components/auth/MfaForm.tsx:37-38` only simulates a local busy/ready state.
- `apps/admin-web/components/auth/ForgotPasswordForm.tsx:28-29` simulates a local busy/ready state; `:41-44` explicitly says recovery is not connected and no account state changed.
- `apps/admin-web/app/layout.tsx:13-18` is a plain layout with no route guard, cookie read, fetch client, or header handling.
- `apps/admin-web/app/page.tsx:3-4` only redirects to `/login`.
- Glob checks found no Admin `middleware.*`, `route.*`, `.env*`, API client directory, test file, or spec file under `apps/admin-web`.
- A source grep over `apps/admin-web` found no `fetch`, `axios`, `credentials`, `cookies()`, `headers()`, `Set-Cookie`, `Cookie`, `x-csrf-token`, `Cache-Control`, `no-store`, `localStorage`, `sessionStorage`, `console.*`, or `NEXT_PUBLIC_*` usage.
- `infrastructure/docker/docker-compose.yml:1-38` defines only PostgreSQL and Redis services; it does not define an Admin, API, ingress, nginx, or proxy service.
- `.env.example:18-24` documents API/admin/public URL variables and CORS origins; `:30-35` documents cookie defaults. These are templates, not runtime proxy proof.
- `apps/api/.env.example:17-20` lists local URLs and CORS origins; the API source does not read `CORS_ALLOWED_ORIGINS`.

### CI-05 determination

- `UNVERIFIED`: the API-side baseline is proven, but no selected transport component or end-to-end proof exists.
- No evidence proves that `Cookie`, `Set-Cookie`, `X-CSRF-Token`, `x-request-id`, or HTTP statuses are preserved across an Admin-to-API boundary.
- No evidence proves `Cache-Control: no-store` on auth/identity responses.
- No evidence proves TLS preservation, trusted-proxy behavior, forwarded-header stripping, redirect behavior, or proxy log redaction.
- API-only evidence shows careful local error logging and audit redaction, but it does not cover proxy or ingress logging.
- The client-supplied request ID at `request-context.middleware.ts:15-18` is validated syntactically, but no trusted-proxy or forwarded-header policy proves source trustworthiness.
- CI-05 must remain unresolved until the evidence listed at `ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:32` is provided and approved.

## CI-06 — server/browser API client evidence

### Contract and prior finding

- Contract baseline states there is no existing Admin API client, `fetch` call, or cookie read: `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:68`, `:71`.
- The proposed client requirement calls for separate server/browser clients: `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:376`.
- The proposed envelope requirement requires `{ data, meta }` and `{ error }` handling: `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:378`; source baseline: `apps/api/src/common/interceptors/response-envelope.interceptor.ts:5-11` and `apps/api/src/common/filters/all-exceptions.filter.ts:41`.
- CSRF header handling is proposed: `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:380`; API baseline: `apps/api/src/auth/auth.controller.ts:65`, `:83`.
- 204 logout handling is proposed: `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:382`; API baseline: `apps/api/src/auth/auth.controller.ts:71-75`.
- CI-06 says server-side API client wording is underspecified: `docs/audits/ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md:193-198`.
- CI-06 requires browser-relative paths, server-only absolute backend configuration, explicit incoming-cookie forwarding, and no secrets in public environment variables: `docs/audits/ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:33`.
- Prior verification confirms CI-06 remains unresolved: `docs/audits/ADMIN-PORTAL-AUTH-CONTRACT-CI-01-04-FINAL-VERIFICATION.md:128`.

### Actual source evidence

- `apps/admin-web/lib/validation.ts:1-10` contains local field validation only.
- Glob check for `apps/admin-web/lib/api/**` returned no files.
- Glob checks found no Admin `middleware.*`, `route.*`, test file, spec file, or `.env*` file.
- Source grep over `apps/admin-web` found no `fetch`, `axios`, `credentials`, `cookies()`, `headers()`, `Cookie`, `x-csrf-token`, `localStorage`, `sessionStorage`, `console.*`, or `NEXT_PUBLIC_*` usage.
- `apps/admin-web/package.json:5-9` has only `dev`, `build`, `start`, and `typecheck` scripts; there is no Admin test or lint script.
- `apps/admin-web/package.json:11-23` includes only Next.js, React, React DOM, Tailwind, TypeScript, and type packages; there is no API, auth, CORS, or testing dependency.
- `apps/admin-web/components/auth/AdminLoginForm.tsx:32-33`, `MfaForm.tsx:37-38`, and `ForgotPasswordForm.tsx:28-29` only simulate local state.
- `apps/admin-web/components/auth/AdminLoginForm.tsx:45-48` and `ForgotPasswordForm.tsx:41-44` explicitly state that authentication/recovery is not connected and no session or account state changed.
- `apps/admin-web/app/layout.tsx:13-18` contains no server-side client construction or cookie forwarding.
- `apps/admin-web/next.config.ts:3-5` contains no API base URL, rewrite, env, or server-client configuration.
- `.env.example:8-12` documents that frontend applications may expose only browser-safe `NEXT_PUBLIC_*` variables and backend secrets must remain server-only; no Admin source consumes such a variable.
- `apps/customer-web/lib/auth-client.ts:105-139` is a customer-web client and is not referenced by Admin source; it is not evidence of Admin implementation.

### CI-06 determination

- `FAIL` for current implementation conformance: browser-relative calls, server-only absolute configuration, cookie forwarding, header forwarding, envelope handling, and logout handling are absent from Admin source.
- The original baseline claim that no Admin API client exists remains `PASS`: absence is consistent with contract `:68` and `:71`.
- No evidence proves that a browser client would use same-origin relative paths.
- No evidence proves that a server client would use server-only absolute backend configuration.
- No evidence proves that incoming cookies would be forwarded by server code.
- No evidence proves that secrets would be excluded from public environment variables at runtime; only the root template documents that rule.
- CI-06 must remain unresolved until the source-linked boundary rules and test evidence at `ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:33` are accepted after the transport decision.

## Proven behavior versus assumptions and missing evidence

### Proven behavior

- The API has a global `/api/v1` prefix: `apps/api/src/main.ts:12`.
- The API installs Helmet and cookie parser but does not enable CORS in source: `apps/api/src/main.ts:13-14`, `:9-37`.
- The API exposes Swagger cookie and CSRF security declarations: `apps/api/src/main.ts:26-33`.
- Session cookie defaults exist in configuration and are applied in the session service: `apps/api/src/config/configuration.ts:163-167`, `apps/api/src/auth/session.service.ts:315-323`.
- Login and CSRF responses set `x-csrf-token`: `apps/api/src/auth/auth.controller.ts:65`, `:83`.
- Request context accepts a syntactically valid client request ID and hashes IP/user agent: `apps/api/src/common/middleware/request-context.middleware.ts:15-27`.
- API success/error envelopes are implemented: `apps/api/src/common/interceptors/response-envelope.interceptor.ts:19-24`, `apps/api/src/common/filters/all-exceptions.filter.ts:41`.
- API error logging records only method and path for 5xx failures: `apps/api/src/common/filters/all-exceptions.filter.ts:37-39`.
- Audit metadata redaction exists for sensitive keys: `apps/api/src/common/services/audit.service.ts:21-34`.
- Admin has no API client, no transport code, no proxy config, no middleware/route handler, no tests, and no Admin `.env*`.

### Assumptions and missing evidence

- Assumption: Strategy A can forward cookies, CSRF headers, request IDs, and statuses correctly. Missing: selected component and transport proof.
- Assumption: proxy or ingress will set `Cache-Control: no-store` on auth/identity responses. Missing: header assertions.
- Assumption: forwarded headers will not be trusted from clients. Missing: trusted-proxy policy and negative tests.
- Assumption: sensitive headers will not be logged. Missing: proxy/ingress log-redaction evidence.
- Assumption: browser clients can use same-origin relative paths. Missing: Admin client source and tests.
- Assumption: server clients can use server-only absolute backend URLs and forward cookies. Missing: Admin server client, route handler, or middleware and tests.
- Assumption: public env vars will not carry secrets. Missing: Admin env consumption test or source-linked rule.
- Assumption: Helmet produces the intended production headers. Missing: runtime header assertions; source only proves configuration choices.

## Security implications

- Cookie forwarding is unproven. A missing or altered `Set-Cookie`/`Cookie` path could break session continuity or cause unsafe cross-origin fallbacks.
- CSRF header forwarding is unproven. Dropping `x-csrf-token` would break protected requests; exposing it in logs would weaken CSRF defenses.
- Request-ID trust is unresolved. Accepting a client-provided ID without a trusted boundary policy can allow correlation poisoning unless the transport strips or validates forwarded metadata.
- IP attribution depends on `request.ip` at `request-context.middleware.ts:19`; behavior behind a proxy is unverified and can misattribute audit records.
- Cached auth or identity responses are not proven to be `no-store`; caching could expose cookie-bound state or stale CSRF/session data.
- CORS remains undecided. `CORS_ALLOWED_ORIGINS` appears in environment templates but is not read in API source, so no credentialed cross-origin posture is proven.
- CSP is explicitly disabled at `apps/api/src/main.ts:13`; this is a documented baseline, not a resolved Admin CSP posture.
- Public environment handling is documented but not proven in Admin source; secrets in `NEXT_PUBLIC_*` would be browser-visible.
- Absence of an Admin client means no current client-side token storage risk is proven, but also no client-side error, envelope, CSRF, or 204 handling is proven.
- Role-to-route authorization must not be inferred from the absence of route guards; DEC-011 remains unresolved and Phase 2 is not authorized.

## Dependencies and unresolved decisions

- Transport strategy decision and ADR where required: unresolved at `ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:32`.
- CORS/CSP posture, deployment topology, and cookie/SameSite/Secure behavior: unresolved.
- Exact proxy/cache/header rules, trusted proxies, forwarded headers, redirect rules, and log redaction: unresolved.
- Transport proof results, header/status assertions, no-store assertions, and redaction evidence: not found.
- Admin browser/server client boundary rules: unresolved and dependent on the transport decision: `ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:33`.
- Phase 1 proof wording remains proposed: `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:458-459`.
- G1–G8, G4 values, G7, DEC-011, and no-implementation status remain preserved: `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:472-483`.
- No signed CI-05/CI-06 decision or ADR was found; repository grep found CI-05/CI-06 only in the review, resolution plan, and earlier verification documents.
- Owner for CI-05 and CI-06 remains unspecified: `ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:32-33`.
- No commit or push was performed.

## Questions requiring stakeholder or architecture approval

1. Which transport is approved: Strategy A same-origin proxy/rewrite, Strategy B credentialed CORS, or another ingress/gateway mechanism?
2. If Strategy A is approved, what exact component owns `/api/v1` forwarding, TLS preservation, redirect handling, status preservation, and cache-control policy?
3. Which request and response headers are explicitly allowed, preserved, stripped, exposed, and logged? The list must cover `Cookie`, `Set-Cookie`, `X-CSRF-Token`, `x-request-id`, forwarded headers, and authorization data.
4. Which upstreams are trusted for `x-request-id`, `request.ip`, and forwarded header values, and what negative tests prove spoofed values are rejected or normalized?
5. What CORS and CSP posture is approved for Admin origins, methods, headers, exposed headers, credentials, and `SameSite=None` if cross-site access is ever allowed?
6. Should Swagger cookie-name generation read the configured cookie name instead of the hardcoded value at `apps/api/src/main.ts:30`, given `apps/api/src/config/configuration.ts:163`?
7. For the Admin client boundary, what exact source supplies browser-relative paths, server-only absolute backend URLs, incoming-cookie forwarding, in-memory CSRF header handling, and public-environment prohibitions?
8. What tests and runtime assertions are required before CI-05 or CI-06 can be marked PASS?
9. Who owns the decisions and evidence review, given that current owners are unspecified?

## Required evidence before either finding can be closed

- CI-05:
  - Signed decision record and ADR where required.
  - Source-linked transport configuration.
  - End-to-end header and status assertions for cookie, Set-Cookie, CSRF token, request ID, redirects, and errors.
  - `Cache-Control: no-store` assertions for auth/identity responses.
  - Trusted-proxy and forwarded-header negative tests.
  - Log-redaction evidence for proxy, ingress, API, and client layers.
- CI-06:
  - Source-linked browser/server client boundary rules after the transport decision.
  - Browser-relative URL proof.
  - Server-only absolute backend configuration proof.
  - Incoming-cookie and CSRF-header forwarding proof.
  - Envelope, `{ error }`, and 204 logout handling proof.
  - Public-environment negative proof showing no secrets in browser-exposed variables.

## Formatting and Git verification

- Prettier write and check were run only on `docs/audits/ADMIN-PORTAL-AUTH-CI-05-06-EVIDENCE-REVIEW.md`; both passed.
- Git status before this report: 433 entries.
- Git status after this report: 434 entries.
- The only status difference is `?? docs/audits/ADMIN-PORTAL-AUTH-CI-05-06-EVIDENCE-REVIEW.md`.
- No existing file was changed, removed, committed, or pushed.

## Conclusion

- CI-05: `UNVERIFIED` — no transport, cache, header, trusted-proxy, or log-redaction proof; the B1–B5 project-owner decision status is recorded, while ADR where required, evidence ownership, configuration, and proof artifacts remain required.
- CI-06: `FAIL` — current Admin source has no API client and cannot demonstrate browser-relative, server-only absolute, cookie-forwarding, or sensitive-header behavior.
- This review is documentation-only evidence analysis. It is not implementation approval, architecture approval, Phase 2 authorization, or permission to change application behavior.
