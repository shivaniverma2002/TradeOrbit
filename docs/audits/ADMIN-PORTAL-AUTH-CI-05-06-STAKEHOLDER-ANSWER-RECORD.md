# Admin Portal Auth CI-05 / CI-06 Project Owner Decision Record

Status: B1–B5 `DECIDED` by the project owner; B6–B7 `PENDING` evidence gates.

Purpose: replace the external-stakeholder approval workflow with a practical decision record for the unresolved Admin Portal auth transport, forwarding, trust, hardening, and client-boundary items. This is the current decision source for CI-05, CI-06, MD-01, MD-04, REC-01, and REC-02.

Historical replacement note: the previous version of this file was a blank handoff that waited for an authorized external stakeholder. That workflow is superseded for these items by the project-owner decisions recorded below. Earlier audit and readiness reports remain historical evidence; where they say these items are pending or unapproved, this record is the superseding status source.

This record does not authorize implementation, Phase 2 work, ADR creation, contract approval, role-to-route permissions, evidence acceptance, production release, or any change to G1–G8, G4, G7, DEC-011, database schema, API behavior, source code, environment values, or application configuration.

## Authority and record metadata

| Field                  | Value                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------- |
| Decision authority     | Project owner (solo owner; no named external stakeholder)                                         |
| Decision date recorded | 2026-11-29                                                                                        |
| Decision basis         | Project-owner acceptance of directions B1–B5 in the current documentation task                    |
| Confirming stakeholder | Not applicable; external stakeholder confirmation is not required for these project-owner choices |
| Implementation owner   | Not assigned                                                                                      |
| Evidence / test owner  | Not assigned                                                                                      |
| Scope                  | `MD-01`, `CI-05`, `MD-04`, `CI-06`, `REC-01`, and `REC-02` only                                   |
| Overall record status  | B1–B5 `DECIDED`; B6–B7 `PENDING`                                                                  |

Status values used in this record:

| Status    | Meaning                                                                          |
| --------- | -------------------------------------------------------------------------------- |
| `DECIDED` | Project owner has accepted the engineering direction; implementation is not done |
| `PENDING` | Required evidence has not been supplied or accepted                              |
| `BLOCKED` | Not selectable here because it conflicts with an approved preservation boundary  |

## Source documents and traceability baseline

- [SRS](../requirements/SRS.md): `FR-COMP-001` at `:319`, `FR-COMP-004` at `:322`, `TEC-003` at `:398`, `TEC-004` at `:399`, `API-001` at `:478`, `DEC-011` at `:614`, G1–G8 at `:629-642`, `SEC-005` at `:509`.
- [ACCEPTANCE-CRITERIA](../requirements/ACCEPTANCE-CRITERIA.md): admin RBAC `AC-009-01`–`AC-009-02` at `:125-126`, API quality `AC-QA-003` at `:156`, security quality `AC-QA-006` at `:159`, auth `AC-AUTH-002` at `:281`, `AC-AUTH-004` at `:283`, `AC-AUTH-007` at `:286`.
- [SYSTEM-ARCHITECTURE](../architecture/SYSTEM-ARCHITECTURE.md): ADR process at `:261-268`, initial ADR candidates at `:270-282`, approved G1–G8 addendum at `:318-331`.
- [SECURITY-ARCHITECTURE](../architecture/SECURITY-ARCHITECTURE.md): application controls at `:104-117`, transport security at `:120-129`, data-protection controls at `:131-148`, approved G1–G8 addendum at `:307-320`.
- [API-DESIGN](../architecture/API-DESIGN.md): `API-009` at `:31`, approved G1–G8 addendum at `:503-516`.
- [DATABASE-ERD](../architecture/DATABASE-ERD.md): retention constraints at `:881-891`, approved G1–G8 data-model addendum at `:911-924`.
- [Authentication implementation plan](./AUTHENTICATION-IMPLEMENTATION-PLAN.md): approved G1–G8 values at `:11-26`; G4 exact values at `:20`.
- [Integration contract](./ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md): strategies at `:73-123`, API-client boundary at `:374-382`, CSRF lifecycle at `:384-390`.
- [Contract review report](./ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md): CI-05 at `:184-191`, CI-06 at `:193-200`, MD-01 at `:204-211`, MD-04 at `:231-238`.
- [Findings resolution plan](./ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md): CI/MD/REC rows at `:28-40`, ADR sequence at `:52-54`, preservation constraints at `:100-110`.
- [CI-05/CI-06 evidence review](./ADMIN-PORTAL-AUTH-CI-05-06-EVIDENCE-REVIEW.md): current source evidence at `:50-68`, unresolved questions at `:183-190`, required evidence at `:192-207`.
- [P0 approval pack](./ADMIN-P0-STAKEHOLDER-APPROVAL-PACK.md): approval-record rule at `:571-579`; role-to-route matrix scope at `:561-567`.
- No ADR file was found by glob `**/*ADR*.md`, and no ADR is created by this documentation update.

## Decision summary

| Section | Item                                       | Status    | Project-owner decision                                                                    |
| ------- | ------------------------------------------ | --------- | ----------------------------------------------------------------------------------------- |
| B1      | `MD-01` browser-to-API transport           | `DECIDED` | Strategy A: same-origin `/api/v1`; backend remains NestJS                                 |
| B2      | `CI-05` proxy/gateway ownership            | `DECIDED` | Next.js rewrite is the initial forwarding mechanism                                       |
| B3      | `CI-05` trusted-proxy policy               | `DECIDED` | Direct-peer-only trust; no arbitrary client-supplied forwarded headers                    |
| B4      | `MD-04` browser/API hardening              | `DECIDED` | Same-origin CORS, strict Admin CSP, preserved G2/G4 cookies, `no-store`, redacted logging |
| B5      | `CI-06` browser/server API-client boundary | `DECIDED` | Relative browser URLs, server-only backend URL, explicit cookies, in-memory CSRF          |
| B6      | `REC-01` transport proof gate              | `PENDING` | No transport evidence supplied or accepted                                                |
| B7      | `REC-02` negative E2E evidence gate        | `PENDING` | No negative auth/RBAC E2E evidence supplied or accepted                                   |

## B1. `MD-01` — Browser-to-API transport strategy

| Field                                    | Value                                                                                                                                                                                                          |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status                                   | `DECIDED`                                                                                                                                                                                                      |
| Decision owner                           | Project owner                                                                                                                                                                                                  |
| Implementation owner where applicable    | Not assigned                                                                                                                                                                                                   |
| Affected requirements/SRS IDs            | `SRS-PORTAL-003`, `API-001`, `API-009`, `TEC-003`, `TEC-004`, `TEC-005`, `FR-COMP-001`, `FR-COMP-004`, `G2`, `G7`, `SEC-005`, `SEC-TLS-001`                                                                    |
| ADR requirement trigger/no-ADR rationale | Significant transport/topology boundary under `ARC-ADR-001` and `ARC-ADR-004`; no ADR file exists or is created here. A future ADR remains a separate release dependency where repository process requires it. |
| API contract links                       | `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:73-94`, `:117-123`; `apps/api/src/main.ts:12`                                                                                                                       |
| Acceptance criteria links                | `AC-AUTH-002`, `AC-AUTH-004`, `AC-AUTH-007`, `AC-QA-003`, `AC-QA-006`                                                                                                                                          |
| Database/entity links where relevant     | `DATABASE-ERD.md:911-924`; no schema change. Redis-backed active sessions and PostgreSQL history/revocation metadata remain under G2/G4.                                                                       |
| Selected option                          | `Strategy A` — same-origin forwarded API path                                                                                                                                                                  |

Exact selected rules:

- Browser code calls the same-origin path `/api/v1`; no browser code calls a separate absolute API origin.
- The browser path crosses to the NestJS backend through the forwarding layer selected in B2.
- The backend remains NestJS with the existing `/api/v1` global prefix.
- No browser CORS grant is selected. Cross-origin credentialed calls remain outside this decision.
- Existing G2/G4 session and cookie behavior and G7 portal separation are unchanged.

Rationale:

- It preserves the centralized backend session model and secure HttpOnly cookie assumptions under G2/G4.
- It avoids adding credentialed CORS and cross-site cookie posture to the browser boundary.
- It keeps the Admin Portal as a separate frontend consuming centralized auth under G7.
- It reduces the browser-visible configuration surface and matches the existing API prefix source.

Source evidence:

- `apps/api/src/main.ts:12` sets the global prefix to `api/v1`.
- `apps/api/src/main.ts:9-37` contains no `enableCors` call.
- `apps/api/src/config/configuration.ts:162-171` preserves the existing session cookie defaults.
- `apps/admin-web/next.config.ts:3-5` currently has no rewrite; this decision selects the direction, not an implemented config.

Verification evidence: `REC-01` remains `PENDING`; no transport proof is claimed by this decision.

## B2. `CI-05` — Proxy or gateway ownership

| Field                                    | Value                                                                                                                                                                 |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status                                   | `DECIDED`                                                                                                                                                             |
| Decision owner                           | Project owner                                                                                                                                                         |
| Implementation owner where applicable    | Not assigned                                                                                                                                                          |
| Owning component                         | `apps/admin-web` Next.js application owns the initial `/api/v1` rewrite/forwarding configuration                                                                      |
| Affected requirements/SRS IDs            | `API-001`, `API-009`, `TEC-003`, `FR-COMP-004`, `SEC-005`, `SEC-APP-003`, `SEC-TLS-001`, `G2`, `G7`                                                                   |
| ADR requirement trigger/no-ADR rationale | Forwarding ownership and security boundary are significant; no ADR file exists or is created here. A future ADR remains a separate release dependency where required. |
| API contract links                       | `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:84-94`, `:117-123`; `apps/api/src/main.ts:12`                                                                              |
| Acceptance criteria links                | `AC-AUTH-002`, `AC-AUTH-007`, `AC-QA-003`, `AC-QA-006`                                                                                                                |
| Database/entity links where relevant     | None; no schema change                                                                                                                                                |
| Selected option                          | Next.js rewrite inside the Admin application as the initial forwarding mechanism                                                                                      |

Exact forwarding rules:

| Area                              | Project-owner rule                                                                                                                                                                                                                                  |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Path prefix                       | Match only `/api/v1` and forward to the NestJS backend.                                                                                                                                                                                             |
| Backend target source             | Server-only environment configuration using the declared `API_BASE_URL` name. Exact deployment values are not recorded here.                                                                                                                        |
| Request-header allow-list         | Preserve only required API headers: `Cookie`, `X-CSRF-Token`, `Content-Type`, and `Accept`.                                                                                                                                                         |
| Request-header deny-list          | Strip client-supplied `Forwarded`, `X-Forwarded-*`, `X-Real-IP`, and `X-Request-Id`. Do not synthesize trusted forwarded headers.                                                                                                                   |
| Response-header and body handling | Preserve `Set-Cookie`, `Cache-Control`, `X-Request-Id`, response status, and response body. Do not replace API envelopes or error bodies.                                                                                                           |
| Cookie forwarding                 | Forward incoming `Cookie` headers to the backend and preserve backend `Set-Cookie` headers back to the browser. JavaScript must not read the HttpOnly session cookie.                                                                               |
| CSRF forwarding                   | Forward `X-CSRF-Token` on state-changing requests and preserve `x-csrf-token` response delivery.                                                                                                                                                    |
| HTTP status preservation          | Preserve NestJS status codes exactly; do not convert protected API failures into successful application responses.                                                                                                                                  |
| Forwarded-header handling         | Direct-peer-only trust under B3; no arbitrary client-supplied forwarded header is trusted or normalized.                                                                                                                                            |
| Request-ID handling               | Client-supplied `X-Request-Id` is stripped. The API generates the request ID and echoes it in `x-request-id`. Any future trusted-ingress source requires a separate explicit trust decision and validation rules.                                   |
| Ingress configuration validation  | Implementation tests must assert that the rewrite targets only `/api/v1`, uses server-only target configuration, strips the deny-list, preserves the allow-list and response headers, and has no wildcard destination. No such config exists today. |
| TLS termination                   | Use HTTPS/TLS everywhere. TLS termination is deployment-owned; preserve Secure cookies and avoid downgrade or redirect loops.                                                                                                                       |
| Redirect handling                 | Do not follow or rewrite API error/status responses into browser redirects that drop cookies, CSRF headers, or bodies. Application-level navigation remains separate from API forwarding.                                                           |
| Cache-header enforcement          | Preserve API `Cache-Control: no-store` on authenticated and identity-sensitive responses; the rewrite must not cache or override those responses.                                                                                                   |
| Logging ownership and redaction   | The Admin rewrite owns its forwarding logs; the API owns audit/error logs. Neither may log cookies, `Set-Cookie`, `Authorization`, `X-CSRF-Token`, passwords, OTPs, raw tokens, or other sensitive request/response values.                         |
| Named owner                       | Owning component is `apps/admin-web`; no person or team name is assigned.                                                                                                                                                                           |

Rationale:

- Next.js rewrite is the smallest initial change that preserves same-origin browser behavior under B1.
- Explicit allow/deny rules minimize the chance of dropped cookies, CSRF failures, header spoofing, or cached identity responses.
- Backend status, envelopes, and cookies remain authoritative.

Source evidence:

- `apps/admin-web/next.config.ts:3-5` currently contains only `reactStrictMode: true`; no rewrite is implemented.
- `apps/api/src/main.ts:12` provides the `/api/v1` prefix.
- `.env.example:18` and `apps/api/.env.example:17` declare `API_BASE_URL`; no value is recorded here.
- `ADMIN-PORTAL-AUTH-CI-05-06-EVIDENCE-REVIEW.md:68` records the absence of rewrite, proxy, header, cache, and security-header configuration.

Verification evidence: `REC-01` remains `PENDING`; no forwarding proof is claimed by this decision.

## B3. `CI-05` — Trusted-proxy and forwarded-header policy

| Field                                    | Value                                                                                                                                             |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status                                   | `DECIDED`                                                                                                                                         |
| Decision owner                           | Project owner                                                                                                                                     |
| Implementation owner where applicable    | Not assigned                                                                                                                                      |
| Affected requirements/SRS IDs            | `FR-COMP-004`, `SEC-005`, `SEC-APP-002`, `SEC-DATA-005`, `API-009`, `G4`                                                                          |
| ADR requirement trigger/no-ADR rationale | Security trust boundary is significant; no ADR file exists or is created here. A future ADR remains a separate release dependency where required. |
| API contract links                       | `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:84-94`; `ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md:184-191`                                          |
| Acceptance criteria links                | `AC-QA-003`, `AC-QA-006`, `AC-AUTH-004`                                                                                                           |
| Database/entity links where relevant     | `DATABASE-ERD.md:881-891`; audit and revocation retention remain under G4; no schema change                                                       |
| Selected option                          | Direct-peer-only trust                                                                                                                            |

Exact trust rules:

- Do not trust client-supplied `Forwarded`, `X-Forwarded-*`, or `X-Real-IP` headers.
- Do not trust client-supplied `X-Request-Id`; the rewrite strips it and the API generates a fresh request ID.
- Derive client IP metadata from the direct peer only. `request.ip` may be used only as a direct-peer value; no allowlisted proxy normalization is selected.
- Do not use untrusted forwarded values for audit attribution, rate-limit keys, IP hashes, session metadata, or security decisions.
- Ingress/rewrite configuration must be validated to enforce the deny-list before the request reaches NestJS.
- An allowlisted-proxy trust model is not selected. It would require a separate explicit decision with exact source addresses or ranges and normalization rules.

Required negative spoofing assertions, all currently `PENDING` evidence:

- Client `Forwarded`, `X-Forwarded-For`, `X-Forwarded-Proto`, `X-Forwarded-Host`, `X-Real-IP`, and `X-Request-Id` values do not affect request ID, IP hash, audit attribution, rate-limit keys, or logs.
- The request ID returned by the API is generated by the trusted API path, not copied from a client-supplied header.
- Direct-peer IP handling is asserted in local and production-parity environments.
- No sensitive header value is written to logs.

Source evidence:

- `apps/api/src/common/middleware/request-context.middleware.ts:15-19` currently accepts a syntactically valid client `x-request-id` and derives IP from `request.ip` or the socket address.
- `ADMIN-PORTAL-AUTH-CI-05-06-EVIDENCE-REVIEW.md:30`, `:60-61`, and `:185` record the current gap.

Rationale: direct-peer-only trust avoids inventing proxy allowlists and prevents spoofed forwarded metadata from contaminating audit or security controls.

Verification evidence: `REC-01` remains `PENDING`; no spoofing test result is claimed by this decision.

## B4. `MD-04` — Browser and API contract hardening

| Field                                    | Value                                                                                                                                                                                                                   |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status                                   | `DECIDED`                                                                                                                                                                                                               |
| Decision owner                           | Project owner                                                                                                                                                                                                           |
| Implementation owner where applicable    | Not assigned                                                                                                                                                                                                            |
| Affected requirements/SRS IDs            | `FR-COMP-004`, `SEC-001`, `SEC-005`, `SEC-APP-002`, `SEC-APP-003`, `SEC-TLS-001`, `SEC-DATA-005`, `API-009`, `G2`, `G4`, `G7`                                                                                           |
| ADR requirement trigger/no-ADR rationale | Security posture is significant; no ADR file exists or is created here. This decision does not change G4/G7 and does not create a cross-site cookie posture. A future ADR remains a separate dependency where required. |
| API contract links                       | `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:75-94`, `:117-123`; `apps/api/src/main.ts:13-33`; `apps/api/src/config/configuration.ts:99-120`, `:162-172`                                                                  |
| Acceptance criteria links                | `AC-AUTH-002`, `AC-AUTH-004`, `AC-AUTH-007`, `AC-QA-003`, `AC-QA-006`                                                                                                                                                   |
| Database/entity links where relevant     | `DATABASE-ERD.md:881-891`, `:911-924`; no schema or retention-value change                                                                                                                                              |
| Selected posture                         | Same-origin CORS only; strict Admin frontend CSP; preserved G2/G4 cookies; authenticated/identity-sensitive `no-store`; redacted API and forwarding logs                                                                |

### CORS posture

- Selected: same-origin only; no browser CORS grant and no `app.enableCors(...)` change.
- Strategy B credentialed CORS is not selected.
- Wildcard credentialed origins remain prohibited.
- Exact-origin CORS would require a separate project-owner decision because it changes the selected transport boundary.

### CSP posture

- Existing API baseline remains unchanged: `apps/api/src/main.ts:13` disables Helmet CSP and cross-origin resource policy for the API; this decision does not weaken that baseline.
- The Admin frontend must use a strict, enforcing, nonce-based CSP generated per response. The policy is a target, not an implemented state.

| Directive                   | Decision target                                  |
| --------------------------- | ------------------------------------------------ |
| `default-src`               | `'self'`                                         |
| `script-src`                | `'self' 'nonce-{per-response}' 'strict-dynamic'` |
| `script-src-attr`           | `'none'`                                         |
| `style-src`                 | `'self' 'nonce-{per-response}'`                  |
| `style-src-attr`            | `'none'`                                         |
| `img-src`                   | `'self'`                                         |
| `font-src`                  | `'self'`                                         |
| `connect-src`               | `'self'`                                         |
| `form-action`               | `'self'`                                         |
| `base-uri`                  | `'none'`                                         |
| `frame-src`                 | `'none'`                                         |
| `frame-ancestors`           | `'none'`                                         |
| `object-src`                | `'none'`                                         |
| `upgrade-insecure-requests` | Enabled                                          |

- The nonce must be generated server-side per response with at least 128 bits of entropy and applied to Next.js inline scripts/styles that require it.
- No `unsafe-inline`, `unsafe-eval`, `data:` script source, wildcard source, or static nonce is approved.
- The existing inline style at `apps/admin-web/app/preview/dashboard/page.tsx:191` must be refactored before strict `style-src-attr 'none'` enforcement; this record does not approve an unsafe style allowance.
- Any future need for `data:` images, external scripts, frames, or third-party styles requires a separate reviewed decision.

### Cookie posture

- Selected: preserve existing G2/G4 cookie defaults exactly.
- Cookie name source: configured `SESSION_COOKIE_NAME`; current configured default is `tradeorbit_session`.
- Preserved attributes: `HttpOnly`, `Secure`, `SameSite=lax`, path `/`, configured optional domain, and configured max age derived from approved G4 absolute lifetime values.
- G4 values remain those in `AUTHENTICATION-IMPLEMENTATION-PLAN.md:20` and `SRS.md:638`; no TTL, lockout, MFA, recovery-code, resend, retention, hashing, or no-secret-logging value is changed.
- Cross-site cookies are `BLOCKED`; no `SameSite=None` change and no cross-site cookie requirement is selected.
- Swagger cookie-auth generation from configured `SESSION_COOKIE_NAME` is a configuration-correction evidence item, not a cookie-name or G4 value decision. Current source hardcodes `tradeorbit_session` at `apps/api/src/main.ts:30`.

### Cache-control posture

- API is the authoritative emitter of `Cache-Control: no-store` for authenticated and identity-sensitive responses.
- The Next.js rewrite must preserve `Cache-Control` and must not cache or override those responses.
- Response scope includes login, session/identity, CSRF, MFA, verification, password-reset, logout, and any other `/api/v1` response produced for an authenticated or identity-sensitive request.
- Public catalogue responses are not changed by this decision.

### Logging and redaction posture

- API audit/error logging retains its current redaction baseline; `apps/api/src/common/services/audit.service.ts:21-38` already redacts sensitive metadata keys.
- The Admin forwarding layer must not log request or response bodies, and must not log `Cookie`, `Set-Cookie`, `Authorization`, `X-CSRF-Token`, passwords, OTPs, raw tokens, session identifiers, recovery codes, or other sensitive headers/values.
- Both layers must use correlation metadata without embedding secrets in logs.
- G4's never-log-secrets rule remains unchanged.

Rationale: same-origin CORS, strict Admin-only CSP, preserved cookies, `no-store`, and redaction preserve the centralized auth boundary while reducing browser-visible and log-sensitive surface.

Source evidence:

- `apps/api/src/main.ts:13` shows the current API Helmet baseline.
- `apps/api/src/config/configuration.ts:162-172` and `apps/api/src/auth/session.service.ts:315-334` show current cookie implementation.
- `apps/api/src/common/services/audit.service.ts:21-38` shows current redaction.
- `apps/admin-web/app/preview/dashboard/page.tsx:191` shows the inline style that strict CSP must handle without unsafe allowances.

Verification evidence: `REC-01` remains `PENDING`; no CSP, cache-header, cookie-attribute, CORS, or log-redaction test result is claimed by this decision.

## B5. `CI-06` — Browser and server API-client boundary

| Field                                    | Value                                                                                                                                                                                       |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status                                   | `DECIDED`                                                                                                                                                                                   |
| Decision owner                           | Project owner                                                                                                                                                                               |
| Implementation owner where applicable    | Not assigned                                                                                                                                                                                |
| Affected requirements/SRS IDs            | `API-001`, `API-009`, `TEC-003`, `TEC-004`, `FR-COMP-001`, `FR-COMP-004`, `G2`, `G7`, `SRS-PORTAL-003`                                                                                      |
| ADR requirement trigger/no-ADR rationale | No independent ADR trigger. Wording is derived from B1 and does not create another transport path; no ADR is created here.                                                                  |
| API contract links                       | `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:374-390`; `apps/api/src/common/interceptors/response-envelope.interceptor.ts:5-26`; `apps/api/src/common/filters/all-exceptions.filter.ts:15-47` |
| Acceptance criteria links                | `AC-AUTH-002`, `AC-AUTH-007`, `AC-QA-003`, `AC-QA-006`                                                                                                                                      |
| Database/entity links where relevant     | `DATABASE-ERD.md:911-924`; no schema change                                                                                                                                                 |
| Accepted wording option                  | Strategy A wording derived from approved B1                                                                                                                                                 |

Exact accepted wording:

- Browser-side API calls use same-origin relative `/api/v1` URLs only.
- Browser-side calls do not use an absolute backend origin and do not expose secrets through `NEXT_PUBLIC_*`.
- Server-side API calls use a server-only absolute backend URL from environment configuration; the value is not recorded in browser-exposed variables.
- Server-side calls explicitly forward incoming `Cookie` and `X-CSRF-Token` headers when required; browser cookies are not implicitly available to server code.
- CSRF tokens remain in memory only. They are not stored in `localStorage`, `sessionStorage`, or browser-readable cookies, and are sent in `X-CSRF-Token` on state-changing, non-public, non-exempt requests.
- Success envelopes are parsed as `{ data, meta: { requestId, timestamp } }`.
- Error envelopes are parsed as `{ error: { code, message, details?, requestId, timestamp } }`.
- Logout with HTTP 204 is treated as body-less success.
- API calls remain outside UI components where practical, with transport, auth state, and presentation separated.
- Protected server routes require authoritative backend session validation; middleware is only an early prefilter, never the authorization authority.

Rationale: this wording makes B1 operational without adding a second transport path, keeps cookies and CSRF inside the approved G2 boundary, and prevents public environment leakage.

Required CI-06 proof before acceptance, all currently `PENDING`:

| Proof category                                                                  | Status    |
| ------------------------------------------------------------------------------- | --------- |
| Typed API-client unit tests                                                     | `PENDING` |
| Success `{ data, meta }` and error `{ error }` envelope mapping                 | `PENDING` |
| Body-less `204` logout handling                                                 | `PENDING` |
| Browser-relative URL proof                                                      | `PENDING` |
| Server-only absolute backend URL configuration proof                            | `PENDING` |
| Incoming cookie forwarding proof                                                | `PENDING` |
| In-memory CSRF token and header forwarding proof                                | `PENDING` |
| CSRF rotation/rejection proof                                                   | `PENDING` |
| Server-side protected deep-link proof                                           | `PENDING` |
| Public-environment negative proof that no secret is exposed via `NEXT_PUBLIC_*` | `PENDING` |

Source evidence:

- `apps/admin-web/next.config.ts:3-5` and `apps/admin-web/package.json:5-23` show no current API client or test setup.
- `apps/admin-web/app/layout.tsx:13-18` has no auth provider or session context.
- `apps/admin-web/components/auth/AdminLoginForm.tsx:20-49`, `MfaForm.tsx:25-39`, and `ForgotPasswordForm.tsx:17-45` are local simulations only.
- No Admin `middleware.ts`, route handler, API client, `fetch`, `Cookie` read, or `Set-Cookie` forwarding was found.

## B6. `REC-01` — Transport proof acceptance gate

Role: evidence sufficiency gate only; not architecture, security, contract, implementation, Phase 2, or evidence approval.

Current status: `PENDING`. No artifact links or accepted evidence are recorded.

| Field                                    | Value                                                                        |
| ---------------------------------------- | ---------------------------------------------------------------------------- |
| Evidence / test owner                    | Not assigned                                                                 |
| Affected requirements/SRS IDs            | `API-009`, `FR-COMP-004`, `SEC-005`, `SEC-TLS-001`, `AC-QA-003`, `AC-QA-006` |
| ADR requirement trigger/no-ADR rationale | ADR where required remains a release dependency; no ADR is created here      |
| API contract links                       | `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:73-123`, `:374-390`               |
| Acceptance criteria links                | `AC-AUTH-002`, `AC-AUTH-004`, `AC-QA-003`, `AC-QA-006`                       |
| Database/entity links where relevant     | `DATABASE-ERD.md:881-891`, `:911-924`; no schema change                      |
| Evidence mode                            | Not selected                                                                 |
| Exact pass/fail criteria                 | Not fabricated; must be defined and linked before acceptance                 |
| Evidence accepting authority             | Not assigned                                                                 |
| Date                                     | Not recorded                                                                 |

Dependencies: B1–B5 are recorded, but source-linked transport configuration, ADR where required, backend fixes, negative spoofing assertions, and evidence artifacts are not present. This record alone does not create them.

Required evidence categories, all currently `PENDING`:

- Login `Set-Cookie` behavior.
- Identity cookie forwarding.
- CSRF header delivery.
- Body-less `204` logout.
- API error status preservation.
- Success `{ data, meta }` and error `{ error }` mapping.
- Typed API-client unit tests.
- Browser-relative URL proof.
- Server-only absolute backend configuration proof.
- Incoming cookie and CSRF header forwarding proof.
- Server-side protected deep-link proof.
- Public-environment negative proof that no secret is exposed through `NEXT_PUBLIC_*`.
- `Cache-Control: no-store` headers on authenticated/identity-sensitive responses.
- Direct-peer trust, forwarded-header stripping, and client request-ID rejection behavior.
- TLS and local/production parity.
- Log redaction for API and forwarding layers.

`REC-01` must not be marked `PASSED` without supplied, reviewed evidence.

## B7. `REC-02` — Negative E2E evidence acceptance gate

Role: evidence sufficiency gate only; not architecture, security, contract, implementation, Phase 2, role-matrix, or evidence approval.

Current status: `PENDING`. No artifact links or accepted evidence are recorded.

| Field                                    | Value                                                                                                |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Evidence / test owner                    | Not assigned                                                                                         |
| Affected requirements/SRS IDs            | `FR-COMP-004`, `SEC-005`, `AC-009-01`, `AC-009-02`, `AC-AUTH-002`, `AC-AUTH-004`, `AC-QA-006`        |
| ADR requirement trigger/no-ADR rationale | ADR where required remains a separate dependency; no ADR is created here                             |
| API contract links                       | `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:374-390`; `ADMIN-P0-STAKEHOLDER-APPROVAL-PACK.md:561-567` |
| Acceptance criteria links                | `AC-009-01`, `AC-009-02`, `AC-AUTH-002`, `AC-AUTH-004`, `AC-QA-003`, `AC-QA-006`                     |
| Database/entity links where relevant     | `DATABASE-ERD.md:881-891`, `:911-924`; no schema change                                              |
| Evidence mode                            | Not selected                                                                                         |
| Exact pass/fail criteria                 | Not fabricated; must be defined and linked before acceptance                                         |
| Evidence accepting authority             | Not assigned                                                                                         |
| Date                                     | Not recorded                                                                                         |

Dependencies: B1–B5 are recorded, but the role-to-route/permission matrix remains unresolved, explicit Phase 2 authorization does not exist, frontend integration and backend fixes are not done, and `REC-01` remains `PENDING`. This record does not authorize Phase 2.

Required evidence categories, all currently `PENDING`:

- Protected deep-link access with identity cookie.
- Unauthenticated access denial.
- Expired or revoked session denial.
- MFA or verification routing.
- CSRF rotation and rejection.
- Forbidden or role-mismatch denial.
- Role-version change behavior.
- Cross-user denial.
- Success `{ data, meta }` and error `{ error }` handling.
- Body-less `204` logout handling.
- Public-environment negative proof that no secret is exposed through `NEXT_PUBLIC_*`.
- Test data isolation and release-gate report.

`REC-02` must not be marked `PASSED` without supplied, reviewed evidence and the separately approved role matrix and Phase 2 authorization.

## C. Ambiguity removal

- B1 records only the browser-to-API transport strategy; B2 separately records the forwarding component.
- B5 is derived from B1 and does not define an independent architecture path.
- B4 states explicit same-origin CORS, strict Admin CSP, preserved G2/G4 cookie rules, `no-store` scope, and redaction rules.
- Cross-site cookies are `BLOCKED`; reconsidering them requires a separate G4/security-authority decision.
- Swagger cookie-auth generation from configured `SESSION_COOKIE_NAME` is a configuration-correction evidence item, not a new cookie value.
- B2 assigns HTTP status preservation, `Set-Cookie` forwarding, and header allow/deny responsibilities to the Next.js rewrite.
- B3 assigns request-ID rejection, direct-peer IP handling, and negative spoofing assertions.
- REC-01 and REC-02 are evidence gates only and remain `PENDING`.
- REC dependencies remain visible: ADR where required, backend fixes, transport proof, frontend integration, role matrix, Phase 2 authorization, and release-gate placement where applicable.
- No catch-all option is used; any future alternative requires a written technical decision.

## D. Preservation and decision boundary

- G1 through G8 are unchanged.
- G4 values are unchanged; the full approved values remain in `AUTHENTICATION-IMPLEMENTATION-PLAN.md:20`.
- G2/G4 cookie defaults are preserved; cross-site cookies are `BLOCKED`.
- G7 remains intact: separate Admin Portal with centralized auth and shared PostgreSQL.
- `DEC-011` remains unresolved.
- No role-to-route matrix, permission code, step-up map, or workspace placement is created.
- No Phase 2 implementation, source change, environment-value change, schema change, API behavior change, ADR, artifact publication, commit, or push is authorized.
- Existing P0 decisions are neither duplicated nor amended by these CI-05/CI-06 decisions.
- No stakeholder names, external approvals, test results, evidence artifacts, or implementation completion claims are invented.

## Verification

- Prettier write/check: passed for all 10 changed Markdown files.
- Git status baseline before this project-owner decision update: 440 entries (`git status --porcelain -uall`).
- Final Git status: 440 entries; `status_difference=none` against `C:\Users\hp\AppData\Local\Temp\opencode\project_owner_decisions_status_before.txt`.
- All 10 changed documentation files were already untracked; no tracked source, environment, database schema, application configuration, or other file was edited by this task.
- No commit, stage, or push was performed.
