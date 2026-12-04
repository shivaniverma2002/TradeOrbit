# Admin Portal Auth CI-05 / CI-06 Project Owner Decision Handoff

## Purpose

This document summarizes the project-owner decisions recorded in [the answer record](./ADMIN-PORTAL-AUTH-CI-05-06-STAKEHOLDER-ANSWER-RECORD.md). It replaces the earlier external-stakeholder handoff workflow for CI-05/CI-06 decisions with a practical implementation-planning reference.

This handoff adds no new decision. It does not authorize implementation, Phase 2 work, ADR creation, contract approval, role-to-route permissions, evidence acceptance, production release, or any source, environment, schema, API, or application-configuration change.

## Current status

- B1–B5: `DECIDED` by the project owner on 2026-11-29.
- B6 `REC-01`: `PENDING`; no transport evidence supplied or accepted.
- B7 `REC-02`: `PENDING`; no negative authentication/RBAC E2E evidence supplied or accepted.
- CI-05 transport evidence remains `UNVERIFIED` where the evidence review is about actual proof; CI-06 current implementation conformance remains `FAIL`. The decisions do not change those evidence verdicts.
- G1–G8, G4, and G7 remain unchanged; `DEC-011` remains unresolved; no role-to-route matrix is created.

## Project-owner decisions

| ID            | Status    | Decision                                                                                                                                                                                                  |
| ------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MD-01` — B1  | `DECIDED` | Strategy A: browser calls same-origin `/api/v1`; backend remains NestJS.                                                                                                                                  |
| `CI-05` — B2  | `DECIDED` | Next.js rewrite in `apps/admin-web` is the initial forwarding mechanism.                                                                                                                                  |
| `CI-05` — B3  | `DECIDED` | Direct-peer-only trust; client-supplied `Forwarded`, `X-Forwarded-*`, `X-Real-IP`, and `X-Request-Id` are not trusted.                                                                                    |
| `MD-04` — B4  | `DECIDED` | Same-origin CORS only; strict nonce-based Admin CSP; preserve G2/G4 cookies; `Cache-Control: no-store` for authenticated/identity-sensitive responses; redact sensitive logging.                          |
| `CI-06` — B5  | `DECIDED` | Browser uses relative `/api/v1`; server uses server-only absolute backend URL; cookies and CSRF are forwarded explicitly; CSRF stays in memory; no secrets in `NEXT_PUBLIC_*`; envelopes and 204 handled. |
| `REC-01` — B6 | `PENDING` | Transport proof gate; no evidence supplied or accepted.                                                                                                                                                   |
| `REC-02` — B7 | `PENDING` | Negative auth/RBAC E2E gate; no evidence supplied or accepted.                                                                                                                                            |

## Recorded rules by decision

### B1 — Transport

- Browser requests use the same-origin `/api/v1` path.
- No browser CORS grant is selected; direct cross-origin credentialed calls are outside this decision.
- Existing NestJS `/api/v1` prefix and centralized auth under G2/G7 remain authoritative.

### B2 — Forwarding

- Owning component: `apps/admin-web` Next.js rewrite.
- Target source: server-only `API_BASE_URL`; exact deployment value is not recorded here.
- Preserve request headers: `Cookie`, `X-CSRF-Token`, `Content-Type`, and `Accept`.
- Preserve response state: `Set-Cookie`, `Cache-Control`, `X-Request-Id`, status, and body.
- Strip client-supplied `Forwarded`, `X-Forwarded-*`, `X-Real-IP`, and `X-Request-Id`.
- Preserve backend status and envelopes; do not convert API failures into browser redirects that lose cookies or CSRF headers.
- Ingress configuration validation and header/status proof remain release evidence, not completed work.

### B3 — Trust boundary

- Derive IP metadata from the direct peer only.
- API generates and echoes request ID; client-supplied request IDs are not used for correlation, audit, or rate-limit keys.
- No proxy allowlist is selected; any later allowlist requires a separate decision with exact sources and normalization rules.
- Negative spoofing tests are required and currently `PENDING`.

### B4 — Hardening

- CORS: same-origin only; no `app.enableCors(...)` change and no wildcard credentialed origin.
- API CSP baseline at `apps/api/src/main.ts:13` is not weakened.
- Admin frontend CSP target: enforcing nonce-based policy with `default-src 'self'`, `connect-src 'self'`, `form-action 'self'`, `base-uri 'none'`, `frame-ancestors 'none'`, `object-src 'none'`, strict nonce script/style rules, no `unsafe-inline`, no `unsafe-eval`, and no wildcard sources.
- Existing inline style at `apps/admin-web/app/preview/dashboard/page.tsx:191` must be refactored rather than allowed by an unsafe CSP directive.
- Cookies: preserve configured `SESSION_COOKIE_NAME`, HttpOnly, Secure, SameSite `lax`, path `/`, configured domain, and G4-derived max age.
- Cross-site cookies and `SameSite=None` are `BLOCKED`.
- Swagger cookie-auth generation from configured cookie name is a configuration-correction evidence item, not a new cookie value.
- `Cache-Control: no-store` applies to authenticated and identity-sensitive responses; API emits it and the rewrite preserves it.
- API and forwarding logs must redact passwords, OTPs, raw tokens, cookies, `Set-Cookie`, `Authorization`, `X-CSRF-Token`, session identifiers, and recovery codes.

### B5 — API-client boundary

- Browser calls use relative `/api/v1` URLs only.
- Server calls use a server-only absolute backend URL; no backend secret or absolute URL is exposed via `NEXT_PUBLIC_*`.
- Server code explicitly forwards incoming `Cookie` and `X-CSRF-Token` headers when required.
- CSRF tokens remain in memory and are sent in `X-CSRF-Token` on state-changing, non-public, non-exempt requests.
- Success envelope `{ data, meta }`, error envelope `{ error }`, and body-less HTTP 204 logout handling are required client contract behavior.
- Protected server routes require authoritative backend session validation; middleware is only a prefilter.

## Evidence gates and dependencies

| Gate     | Status    | Required before `PASSED`                                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `REC-01` | `PENDING` | Source-linked rewrite configuration; login `Set-Cookie`; cookie and CSRF forwarding; body-less 204; error status preservation; envelope mapping; typed client tests; browser/server URL proof; direct-peer spoofing rejection; `no-store`; TLS/local parity; log redaction; ADR where required; backend fixes.                                                                                                                                  |
| `REC-02` | `PENDING` | Negative E2E for protected deep links, unauthenticated access, expired/revoked sessions, MFA/verification routing, CSRF rotation/rejection, forbidden/role-mismatch denial, role-version changes, cross-user denial, envelope/204 handling, no public secret exposure, test isolation, and release-gate report. Also requires approved role-to-route matrix, frontend integration, backend fixes, `REC-01`, and explicit Phase 2 authorization. |

Evidence acceptance confirms only that evidence is sufficient. It does not approve the transport, security posture, role matrix, Phase 2 work, implementation, or contract.

## Unresolved and blocked dependencies

- Cross-site cookies remain `BLOCKED`; changing G4 requires a separate project-owner/security decision.
- `ADR where required` remains a release dependency; no ADR file exists or was created by this documentation update.
- Backend fixes from the findings plan remain pending and are not authorized here.
- `DEC-011` remains unresolved.
- The Admin role-to-route/permission matrix remains unresolved; no permissions are inferred.
- Explicit Phase 2 authorization does not exist.
- `REC-01` and `REC-02` must not be marked `PASSED` without actual evidence.

## Implementation evidence inspected for these decisions

- `apps/admin-web/next.config.ts:3-5`: no rewrite, proxy, header, cache, or redirect configuration exists yet.
- `apps/admin-web/package.json:5-23`: no API-client or test setup exists yet.
- `apps/admin-web/app/layout.tsx:13-18`: no auth provider or session context.
- `apps/admin-web/components/auth/AdminLoginForm.tsx:20-49`, `MfaForm.tsx:25-39`, `ForgotPasswordForm.tsx:17-45`: local simulations only.
- `apps/api/src/main.ts:12-33`: `/api/v1` prefix, Helmet CSP disabled, cookie parser, Swagger with hardcoded cookie auth and `X-CSRF-Token`.
- `apps/api/src/config/configuration.ts:99-120`, `:162-172`: secure-cookie policy and configured cookie defaults.
- `apps/api/src/auth/session.service.ts:315-348`: cookie set/clear behavior and Redis-backed session persistence.
- `apps/api/src/common/guards/csrf.guard.ts:21-31`: CSRF enforcement and 403 `AUTH_CSRF_INVALID`.
- `apps/api/src/common/middleware/request-context.middleware.ts:15-27`: current request-ID and IP handling that B3 must change.
- `apps/api/src/common/interceptors/response-envelope.interceptor.ts:5-26` and `apps/api/src/common/filters/all-exceptions.filter.ts:15-47`: success and error envelopes.
- `apps/api/src/common/services/audit.service.ts:21-38`: existing redaction baseline.
- `.env.example:18-30` and `apps/api/.env.example:4-20`: environment variable names only; no values are recorded here.

## Source documents

- [Project owner decision record](./ADMIN-PORTAL-AUTH-CI-05-06-STAKEHOLDER-ANSWER-RECORD.md) — current decision source.
- [Final answer record verification](./ADMIN-PORTAL-AUTH-CI-05-06-FINAL-ANSWER-RECORD-VERIFICATION.md) — historical structural verification; superseded where it says all fields are blank.
- [Decision brief](./ADMIN-PORTAL-AUTH-CI-05-06-STAKEHOLDER-DECISION-BRIEF.md) — historical preparation material; superseded for B1–B5 decisions.
- [CI-05/CI-06 evidence review](./ADMIN-PORTAL-AUTH-CI-05-06-EVIDENCE-REVIEW.md) — current evidence gaps; decision status does not close them.
- [Integration contract](./ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md) — design artifact; project-owner decisions select Strategy A without approving the contract.
- [Findings resolution plan](./ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md) — dependency and release-gate source.
- [Pre-approval readiness audit](./ADMIN-PORTAL-AUTH-PRE-APPROVAL-READINESS-AUDIT.md) — historical readiness audit.
- [P0 approval pack](./ADMIN-P0-STAKEHOLDER-APPROVAL-PACK.md) — role-to-route matrix and DEC-011 dependencies.
- [SRS](../requirements/SRS.md), [ACCEPTANCE-CRITERIA](../requirements/ACCEPTANCE-CRITERIA.md), [SECURITY-ARCHITECTURE](../architecture/SECURITY-ARCHITECTURE.md), [API-DESIGN](../architecture/API-DESIGN.md), [DATABASE-ERD](../architecture/DATABASE-ERD.md), and [SYSTEM-ARCHITECTURE](../architecture/SYSTEM-ARCHITECTURE.md) — approved constraints and traceability.

## Formatting and Git verification

- Prettier write/check: passed for all 10 changed Markdown files.
- Git status baseline before this project-owner decision update: 440 entries (`git status --porcelain -uall`).
- Final Git status: 440 entries; `status_difference=none` against `C:\Users\hp\AppData\Local\Temp\opencode\project_owner_decisions_status_before.txt`.
- All 10 changed documentation files were already untracked; no tracked source, environment, database schema, application configuration, or other file was edited by this task.
- No commit, stage, or push was performed.
