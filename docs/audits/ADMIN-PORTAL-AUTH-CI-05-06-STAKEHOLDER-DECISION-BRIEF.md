# Admin Portal Auth CI-05 and CI-06 Stakeholder Decision Brief

Status: DECISION PREPARATION — ALL ITEMS PENDING — NOT AN APPROVAL

Historical status note: the project owner subsequently recorded B1–B5 in `ADMIN-PORTAL-AUTH-CI-05-06-STAKEHOLDER-ANSWER-RECORD.md`. Statements in this brief that all items are pending or that no option is selected are historical preparation context and are superseded for B1–B5 only. REC-01 and REC-02 remain `PENDING`. This note does not approve the contract, authorize implementation or Phase 2, create an ADR or role matrix, or change G1–G8, G4, G7, or DEC-011.

This brief prepares unresolved CI-05 and CI-06 decisions for human review. It does not select an option, approve the Admin Auth Contract, approve a transport strategy, resolve CORS/CSP or cookie posture, authorize Phase 2, invent owners or approvers, create role-to-route rules, modify G1–G8/G4/G7, resolve DEC-011, or authorize implementation.

## Sources checked

- `docs/audits/ADMIN-PORTAL-AUTH-CI-05-06-EVIDENCE-REVIEW.md`.
- `docs/audits/ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md`.
- `docs/audits/ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md`.
- `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md`.
- Existing Admin Portal stakeholder decision list: `docs/audits/ADMIN-STAKEHOLDER-DECISION-CLARIFICATION-PACK.md`.
- Existing Admin Portal approval pack: `docs/audits/ADMIN-P0-STAKEHOLDER-APPROVAL-PACK.md`.
- No separate Admin Portal stakeholder decision agenda file was found by repository glob; the exact located decision-list path is the clarification pack above.

## Agenda coverage and duplication check

- The existing approval pack covers `DEC-011`, `DEC-021`, `DEC-022`, `DEC-006`, and the Admin role-to-route/permission matrix: `ADMIN-P0-STAKEHOLDER-APPROVAL-PACK.md:7-13`, `:40-50`.
- The clarification pack covers those items plus `DEC-020` and Admin API/data contracts: `ADMIN-STAKEHOLDER-DECISION-CLARIFICATION-PACK.md:45`, `:117`, `:191`, `:261`, `:335`, `:406`, `:481-524`.
- No `CI-05` or `CI-06` reference exists in the existing Admin clarification pack or approval pack.
- Admin API/data contracts at `ADMIN-STAKEHOLDER-DECISION-CLARIFICATION-PACK.md:481-524` concern route-to-endpoint/schema mapping, filters, pagination, exports, error-state mapping, idempotency, and masking. They do not decide transport, proxy ownership, CORS/CSP, cache headers, browser/server API client boundaries, or trusted-proxy policy.
- This brief therefore does not duplicate `DEC-011`, DEC-020, role-to-route/permission matrix, state machines, commission/settlement rules, or Admin API/data-contract decisions.

## Existing approved decisions and unresolved proposals

### Approved or preserved

| ID       | Approved decision                                                                                             | Source                                              | Treatment in this brief                                        |
| -------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------- |
| G1–G8    | Human-approved gates resolve only the listed items and do not decide other `DEC-*` items.                     | `docs/requirements/SRS.md:629-643`                  | Preserved; no gate is reopened or reinterpreted.               |
| G2       | NestJS authentication with Redis-backed server-side sessions, secure HttpOnly cookies, and CSRF protection.   | `docs/requirements/SRS.md:636`                      | Session model remains authoritative; no alternate token model. |
| G4       | Approved auth security and retention values; no other NFR targets are decided by G4.                          | `docs/requirements/SRS.md:638`                      | No value is changed or proposed.                               |
| G7       | Separate Admin Portal with centralized auth backend and shared PostgreSQL.                                    | `docs/requirements/SRS.md:641`                      | Preserved; no portal boundary change.                          |
| Contract | All implementation phases are `PROPOSED — NOT APPROVED`; explicit approval is required before implementation. | `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:452-459` | Not approved by this brief.                                    |
| Contract | DEC-011 remains unresolved; no role-to-route matrix is invented.                                              | `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:478-479` | Not resolved by this brief.                                    |

### Unresolved proposals in scope for this brief

- `MD-01`: transport strategy remains unapproved: `ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md:204-211`.
- `MD-04`: CORS, CSP, and Swagger cookie-name drift are undecided: `ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md:231-238`.
- `CI-05`: proxy/cache/header handling is incomplete and unproven: `ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md:184-191`.
- `CI-06`: browser/server API client boundary wording is underspecified: `ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md:193-200`.
- `REC-01` and `REC-02`: transport proof and negative authentication/RBAC E2E evidence are pending: `ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:38-39`.

All above items remain `PENDING` at `ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:32-39`.

## Decision register

### 1. Transport strategy selection

- Decision ID: `MD-01` and `CI-05` (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:32`, `:34`).
- Current status: `PENDING`.
- Options requiring stakeholder selection:
  - Strategy A: same-origin reverse proxy/API forwarding through the Admin application, including Next rewrite, ingress, or reverse-proxy implementation (`ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:75-94`).
  - Strategy B: direct cross-origin API communication with credentialed CORS (`ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:96-115`).
  - Another ingress/gateway alternative explicitly approved by stakeholders (`ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md:209`; `ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:34`).
- Security and operational consequences:
  - Strategy A preserves current backend session assumptions and avoids adding CORS, but requires exact proxy ownership, TLS preservation, header/status forwarding, cache policy, forwarded-header trust, and log controls.
  - Strategy B requires exact-origin CORS, preflight handling, exposed-header rules, `credentials: "include"`, and an explicit decision on `SameSite=None`; wildcard credentialed origins are not valid (`ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:100-115`).
  - Another alternative requires architecture review and an ADR where required (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:32`, `:34`).
  - The contract’s preference for Strategy A is explicitly `PROPOSED — NOT APPROVED` (`ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:117-123`).
- Required approver: human stakeholder/security approver; exact approving authority is not specified in the existing documents (`ADMIN-P0-STAKEHOLDER-APPROVAL-PACK.md:50`; `ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:108`).
- Evidence required after approval: signed decision record, ADR where required, updated contract requirements, local/production parity evidence, and transport proof results (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:32`, `:34`, `:38`).

### 2. Proxy/gateway ownership and header-forwarding responsibilities

- Decision ID: `CI-05`; no separate ID exists (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:32`).
- Current status: `PENDING`.
- Options requiring stakeholder selection:
  - Next.js rewrite inside the Admin application.
  - Ingress or reverse proxy outside the application.
  - API gateway or another explicitly named deployment component.
  - Exact ownership and responsibility split must be selected; no owner is invented here.
- Security and operational consequences:
  - The selected component owns `/api/v1` forwarding, TLS behavior, redirects, status preservation, and cache-header behavior.
  - `Cookie`, `Set-Cookie`, `X-CSRF-Token`, `X-Request-Id`, and error/status responses must be preserved or deliberately blocked by an approved rule (`ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md:189`).
  - Unclear ownership can cause dropped cookies, CSRF failures, double header handling, redirected-auth loss, or cached identity/CSRF responses (`ADMIN-PORTAL-AUTH-CI-05-06-EVIDENCE-REVIEW.md:156-160`).
- Required approver: human stakeholder/security approver; exact authority and implementation owner remain unspecified (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:32`).
- Evidence required after approval: source-linked proxy/gateway configuration, ownership/runbook evidence, header and status assertions, redirect assertions, cache-header assertions, and log-redaction evidence (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:32`, `:38`).

### 3. Trusted-proxy and forwarded-header policy

- Decision ID: `CI-05`; no separate ID exists (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:32`).
- Current status: `PENDING`.
- Options requiring stakeholder selection:
  - Trust only the direct peer and strip untrusted forwarded headers.
  - Trust a documented proxy allowlist and normalize forwarded header values.
  - Another explicitly approved policy for `Forwarded`, `X-Forwarded-*`, and `X-Request-Id`.
- Security and operational consequences:
  - The API currently accepts a syntactically valid client `x-request-id` and derives IP from `request.ip` (`apps/api/src/common/middleware/request-context.middleware.ts:15-27`, cited at `ADMIN-PORTAL-AUTH-CI-05-06-EVIDENCE-REVIEW.md:60-61`).
  - Without a trusted-boundary policy, request IDs, IP hashes, audit attribution, and rate-limit keys can be spoofed or reflect proxy addresses (`ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md:187-188`; `ADMIN-PORTAL-AUTH-CI-05-06-EVIDENCE-REVIEW.md:158-159`).
  - The contract requires avoiding spoofed forwarded headers (`ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:94`).
- Required approver: human security/stakeholder approver; exact approving authority remains unspecified (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:32`).
- Evidence required after approval: trust-boundary configuration, forwarded-header allow/strip rules, negative spoofing tests, request-ID assertions, IP-hash attribution assertions, and log evidence (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:32`, `:38`).

### 4. CORS, CSP, cookie, cache-control, and logging requirements

- Decision ID: `MD-04` and `CI-05` (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:32`, `:37`).
- Current status: `PENDING`.
- Options requiring stakeholder selection:
  - CORS: no CORS under a same-origin strategy; exact-origin credentialed CORS under Strategy B; or another approved ingress posture. No wildcard credentialed origin is an available option (`ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:81`, `:100-115`).
  - CSP: retain the current disabled-CSP baseline or approve an Admin-specific CSP posture; exact values are not proposed here (`apps/api/src/main.ts:13`; `ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md:231-238`).
  - Cookies: preserve approved G2/G4 cookie defaults, or explicitly approve cross-site cookie changes such as `SameSite=None`; cookie-name/Swagger consistency is a separate configuration correction, not a new business decision (`ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:80`, `:103`, `:111`).
  - Cache-control: select `Cache-Control: no-store` coverage and enforcement point for auth/identity responses; no value is selected here (`ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md:189`).
  - Logging: select approved header allow/deny and redaction responsibilities for proxy, ingress, API, and client layers; sensitive headers must not be logged (`ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:94`).
- Security and operational consequences:
  - Broad CORS, wildcard credentials, or cross-site cookie relaxation weakens the centralized session boundary.
  - Unproven `no-store` behavior can expose cached identity or CSRF state.
  - Missing header redaction can expose cookies, authorization data, CSRF tokens, or session identifiers in logs.
  - CSP posture and Swagger cookie-name drift must be decided with the transport strategy (`ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md:234-238`).
- Required approver: human stakeholder/security approver for posture; exact authority remains unspecified (`ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md:237`; `ADMIN-P0-STAKEHOLDER-APPROVAL-PACK.md:50`).
- Evidence required after approval: signed posture decision, ADR where required, CORS preflight evidence if applicable, CSP posture evidence, cookie attribute assertions, `no-store` assertions, log-redaction evidence, and configuration-based Swagger cookie-auth evidence (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:37-38`).

### 5. Browser-relative and server-only API client boundaries

- Decision ID: `CI-06` (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:33`).
- Current status: `PENDING`.
- Options requiring stakeholder selection:
  - Browser client: same-origin relative `/api/v1` paths if a same-origin strategy is approved, or an explicitly approved absolute cross-origin base URL if credentialed CORS is approved.
  - Server client: server-only absolute backend base URL with explicit incoming-cookie forwarding, or another approved server boundary that does not self-proxy through the public origin.
  - CSRF lifecycle: in-memory CSRF token handling and header forwarding must match the selected transport; no browser storage model is approved here.
- Security and operational consequences:
  - Server-side `fetch` to a relative URL is not generally valid; browser cookies are not automatically available to server code; public-origin self-proxying can loop or double-handle headers (`ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md:196-198`).
  - Existing Admin source has no API client, middleware, route handler, tests, or transport configuration (`ADMIN-PORTAL-AUTH-CI-05-06-EVIDENCE-REVIEW.md:105-116`).
  - Secrets in `NEXT_PUBLIC_*` would be browser-visible; backend base URLs and sensitive configuration must remain server-side under the approved transport (`ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:376-382`).
- Required approver: no separate stakeholder decision after the transport decision; client boundary wording must be accepted before implementation. Exact reviewing authority remains unspecified (`ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md:199-200`; `ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:33`).
- Evidence required after approval: source-linked API client boundary rules, typed client unit tests, envelope and `{ error }` mapping tests, 204 body-less success handling, CSRF rotation tests, explicit cookie-forwarding proof, server deep-link tests, and public-environment negative proof (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:33`, `:39`; `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md:378-382`).

### 6. Required tests and evidence gates

- Decision ID: `REC-01` and `REC-02`; supporting findings `CI-05` and `CI-06` (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:32-33`, `:38-39`).
- Current status: `PENDING`.
- Options requiring stakeholder selection:
  - Define whether evidence is produced by automated tests, manual reviewed runs, or both; no test owner or date is invented.
  - Define release-gate placement only after transport, CI-05/CI-06 wording, and explicit Phase 2 authorization are approved.
- Security and operational consequences:
  - Without transport proof, CI-05 cannot pass because cookie round-trip, header/status preservation, `no-store`, forwarded-header handling, and log redaction remain unverified (`ADMIN-PORTAL-AUTH-CI-05-06-EVIDENCE-REVIEW.md:80-88`).
  - Without client and negative E2E evidence, CI-06 cannot pass because browser/server boundary behavior, CSRF lifecycle, envelope handling, expired/revoked sessions, and cross-user denial remain unverified (`ADMIN-PORTAL-AUTH-CI-05-06-EVIDENCE-REVIEW.md:118-126`; `ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:39`).
- Required approver: human review authority for evidence acceptance; exact approving authority is not specified (`ADMIN-P0-STAKEHOLDER-APPROVAL-PACK.md:573-579`).
- Evidence required after approval:
  - Transport proof: login `Set-Cookie`, identity cookie forwarding, CSRF header delivery, body-less 204 logout, error status preservation, cache headers, forwarded-header handling, TLS/local parity, and log redaction (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:38`).
  - CI-06 proof: typed client handling, CSRF rotation, envelope/error/204 handling, server deep-link behavior, and no public secret exposure (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:33`, `:39`).
  - Negative E2E matrix: protected deep links, unauthenticated access, expired and revoked sessions, MFA/verification routing, forbidden access, role-version change, and cross-user denial; this remains dependent on the separately unapproved role matrix and Phase 2 authorization (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:39`).

## Definition of pass after approval

- CI-05 may be reconsidered only after a signed decision record, ADR where required, exact transport/component ownership, header/status/cache/trusted-proxy/logging rules, and all transport-proof evidence are available (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:32`, `:38`).
- CI-06 may be reconsidered only after the transport decision is accepted, browser-relative and server-only boundary rules are source-linked, cookie and CSRF forwarding are proven, public-environment prohibitions are evidenced, and client tests pass (`ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:33`, `:39`).
- Neither finding is closed by this brief.

## Approval record requirements

Following the existing approval-pack rule, any human review must capture the confirming stakeholder or authority, decision date, exact selections or rules, links to affected requirements/ADRs/API contracts/acceptance criteria, and an explicit note where no value was provided (`ADMIN-P0-STAKEHOLDER-APPROVAL-PACK.md:571-579`). No such record is created by this brief.

## Boundary statement

- No decision in this brief is approved.
- No transport, proxy, gateway, CORS, CSP, cookie, cache, logging, or API-client option is selected.
- The Admin Auth Contract is not approved.
- Phase 2 and implementation are not authorized.
- G1–G8, G4 values, and G7 remain unchanged.
- DEC-011 remains unresolved; no role-to-route permission is invented.
- No application source, configuration, schema, test, ADR, or existing decision record was modified.
- No commit or push was performed.

## Formatting and Git verification

- Prettier write and check were run only on `docs/audits/ADMIN-PORTAL-AUTH-CI-05-06-STAKEHOLDER-DECISION-BRIEF.md`; both passed.
- Git status before this brief: 434 entries.
- Git status after this brief: 435 entries.
- The only status difference is `?? docs/audits/ADMIN-PORTAL-AUTH-CI-05-06-STAKEHOLDER-DECISION-BRIEF.md`.
- No existing file was changed, removed, committed, or pushed.
