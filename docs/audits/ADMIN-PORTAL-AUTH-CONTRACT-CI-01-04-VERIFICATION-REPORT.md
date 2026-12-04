# Admin Portal Auth Contract CI-01 to CI-04 Verification Report

Status: VERIFICATION REPORT — READ-ONLY AUDIT

This report verifies only the CI-01 to CI-04 corrections applied to `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md`. It does not approve the contract, approve a transport strategy, authorize Phase 2 implementation, change G1–G8 or G4 values, resolve DEC-011, or modify any existing file.

## Audit scope

- Verification target: `docs/audits/ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md`.
- Source findings: `docs/audits/ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md:148-183`.
- Resolution criteria: `docs/audits/ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:28-31`.
- Initial repository status count: 431 entries.
- Only permitted new file: this report.
- Read-only rule: no existing file was modified by this verification task.

## Verification result summary

| Check             | Result  | Summary                                                                                                      |
| ----------------- | ------- | ------------------------------------------------------------------------------------------------------------ |
| CI-01             | PARTIAL | Scope and exemptions are corrected, but one Phase 1 completion criterion still says “unsafe request”.        |
| CI-02             | PASS    | Emitted 400 and 405 codes are present; declared-but-unused codes remain separate.                            |
| CI-03             | PASS    | MFA TTL, attempt ceiling, revocation, invalidation, restart behavior, and 429 split are documented.          |
| CI-04             | PASS    | Server layout/component validation is authoritative; middleware is limited to prefilter/redirect.            |
| Preservation      | PASS    | Proposed status, G1–G8, G4, G7, DEC-011, unresolved decisions, and no-implementation boundary remain intact. |
| Overall CI-01..04 | PARTIAL | One residual documentation correction remains before CI-01..04 can be signed off.                            |

## Finding-by-finding verification

### CI-01 — CSRF scope and exemptions: PARTIAL

- Required correction: `ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:28` requires state-changing, non-public, non-exempt wording plus a public unsafe endpoint catalogue.
- Corrected locations verified:
  - `### Session and cookie baseline` at contract `:61` says CSRF applies to non-`GET`/`HEAD`/`OPTIONS`, non-public, non-exempt handlers.
  - `### Strategy A — Same-origin reverse proxy/API forwarding through the Admin application` at contract `:90` says the guard protects state-changing, non-public, non-exempt requests only and lists the bypasses.
  - `### CSRF token retrieval and refresh` at contract `:266` says to send `X-CSRF-Token` on every state-changing, non-public, non-exempt request and explicitly says it does not protect every unsafe method.
  - `### CSRF token retrieval and refresh` at contract `:268` lists the public state-changing auth endpoints treated as outside CSRF protection.
  - `### CSRF token lifecycle` at contract `:388` says to attach the token only to state-changing, non-public, non-exempt requests.
- Source evidence verified:
  - `apps/api/src/common/guards/csrf.guard.ts:21-32` bypasses `GET`, `HEAD`, `OPTIONS`, `@Public`, and `@CsrfExempt` handlers before verifying `x-csrf-token`.
  - `apps/api/src/common/decorators/auth.decorators.ts:9`, `:15` defines `CSRF_EXEMPT_KEY` and `CsrfExempt`.
  - `apps/api/src/auth/auth.controller.ts:51-188` shows the public state-changing handlers listed in contract `:268`.
  - No `@CsrfExempt` handler usage was found in `apps/api/src`.
- No old claim that all unsafe methods are protected remains.
- Remaining inconsistency:
  - `## 9. Proposed implementation sequence`, Phase 1 Transport proof row, contract `:459` says “unsafe request carries CSRF successfully”.
  - This does not reintroduce the old blanket claim, but it is not consistently scoped to a state-changing, non-public, non-exempt request and could lead to an invalid transport proof using a public endpoint.
- Remaining correction required:
  - Replace the completion criterion at contract `:459` with wording equivalent to: “Login response sets cookie, a state-changing, non-public, non-exempt request carries CSRF successfully, and no sensitive header is logged.”
- Duplicate or contradictory wording: none beyond the residual Phase 1 wording at `:459`.

### CI-02 — Error-code table: PASS

- Required correction: `ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:29` requires the emitted invalid-recovery code in the 400 row, `METHOD_NOT_ALLOWED` in a 405 row, and an accurate declared-but-unused list.
- Verified locations:
  - `### Error codes relevant to Admin auth` at contract `:177` includes `AUTH_MFA_RECOVERY_INVALID` in the 400 row.
  - Contract `:181` adds a 405 row for `METHOD_NOT_ALLOWED`.
  - Contract `:188` distinguishes emitted-code and filter-mapping evidence.
  - Contract `:190` separately lists declared-but-unused codes and states they must not be treated as available behavior.
- Source evidence verified:
  - `apps/api/src/common/errors/error-codes.ts:20` defines `AUTH_MFA_RECOVERY_INVALID`; `:33` defines `METHOD_NOT_ALLOWED`.
  - `apps/api/src/auth/mfa.service.ts:348-350` and `:377-379` emit `400 AUTH_MFA_RECOVERY_INVALID`.
  - `apps/api/src/common/filters/all-exceptions.filter.ts:86` maps HTTP 405 to `METHOD_NOT_ALLOWED`.
- Duplicate or contradictory error tables: none found; the relevant error matrix is the single table at contract `:175-186`.
- Remaining correction required: none.

### CI-03 — MFA challenge lifecycle: PASS

- Required correction: `ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:30` requires TTL, maximum attempts, revocation, challenge invalidation, restart-login behavior, and a distinction between rate-limit and attempt-ceiling failures.
- Verified locations:
  - `### MFA required` at contract `:230` documents the 10-minute TTL, invalid/expired challenge behavior, failed-code counter behavior, five-attempt default ceiling, session revocation, restart instruction, challenge consumption/deletion, and the separate generic rate-limit response.
  - Contract `:234` keeps the user in the active MFA flow only while the challenge remains valid.
  - Contract `:236` restarts login on `400 AUTH_TOKEN_INVALID`.
  - Contract `:238` labels `429 AUTH_RATE_LIMITED` as a generic temporary block with no invented retry timing.
  - Contract `:240` labels `429 AUTH_MFA_INVALID` as attempt-ceiling failure after session revocation and requires restart login.
  - Contract `:242` prevents `/mfa` from being deep-linkable proof of MFA state.
- Source evidence verified:
  - `apps/api/src/auth/interfaces/session-payload.ts:46` sets `MFA_CHALLENGE_TTL_MS` to 10 minutes.
  - `apps/api/src/auth/session.service.ts:254-263` creates the challenge with that TTL; `:293-297` deletes challenge and attempt keys; `:300-313` atomically consumes the challenge.
  - `apps/api/src/config/configuration.ts:181` defaults `AUTH_MAX_FAILED_MFA_ATTEMPTS` to five.
  - `apps/api/src/auth/mfa.service.ts:62-70` revokes the session and throws `429 AUTH_MFA_INVALID` when the ceiling is reached.
  - `apps/api/src/auth/mfa.service.ts:236-239`, `:287-297`, `:316-318`, and `:353-363` return `400 AUTH_TOKEN_INVALID` for invalid or expired challenges.
  - `apps/api/src/auth/mfa.service.ts:256-266` and `:340-350` increment failed attempts and return `400 AUTH_MFA_INVALID` or `400 AUTH_MFA_RECOVERY_INVALID`.
  - `apps/api/src/common/services/rate-limit.service.ts:47-51` throws `429 AUTH_RATE_LIMITED` and does not revoke the session.
- The generic `429` statement at contract `:210` is inside `### Login` and does not override the MFA-specific handling at `:238-240`.
- No old instruction tells the frontend to continue a revoked challenge or retry the same challenge after the attempt ceiling.
- Duplicate or contradictory wording: none found.
- Remaining correction required: none.

### CI-04 — Server route boundary: PASS

- Required correction: `ADMIN-PORTAL-AUTH-CONTRACT-FINDINGS-RESOLUTION-PLAN.md:31` requires authoritative backend session validation in a server layout or server component on every protected route, with middleware limited to prefilter/redirect.
- Verified locations:
  - `### Server-side session validation` at contract `:348` cites centralized global guards and mandatory server-side authorization.
  - Contract `:350` requires `/api/v1/auth/me` with the forwarded session cookie for server validation.
  - Contract `:354` requires authoritative validation in a server layout or server component for every protected route and says middleware must never be the authorization boundary.
  - `### Authorization boundary` at contract `:428` says backend endpoint guards and server-side route validation are the only authorization boundary.
  - `## 9. Proposed implementation sequence`, Phase 3 Server route boundary row, contract `:461` requires that direct protected URLs cannot render protected content without server-validated session state.
- Source evidence verified:
  - `docs/architecture/SECURITY-ARCHITECTURE.md:78` marks server-side authorization mandatory on every protected API/domain operation.
  - `docs/architecture/API-DESIGN.md:26` marks authentication and server-side role/permission checks mandatory on every protected operation.
  - `apps/api/src/common/security.module.ts:22-27` and `apps/api/src/common/guards/session-auth.guard.ts:26-90` show centralized backend enforcement.
  - No `apps/admin-web/**/middleware.*` file was found.
- Remaining middleware wording:
  - Contract `:461` lists `apps/admin-web/middleware.ts` among files likely to change, but the same row requires server-validated session state before protected rendering and does not make middleware authoritative.
- Duplicate or contradictory wording: none found; contract `:461` is not middleware-only wording.
- Remaining correction required: none.

## Preservation and approval-boundary checks

- PASS: contract `:3` retains `Status: PROPOSED — NOT APPROVED`.
- PASS: contract `:7` retains that no recommendation is approved by the document.
- PASS: `### Source-of-truth preservation`, contract `:13-15`, preserves G1–G8, exact G4 values, and G7 centralized authentication with a separate Admin Portal.
- PASS: contract `:16` keeps DEC-011 unresolved; `:17` invents no role-to-route matrix; `:18` states no existing files or working-tree changes are modified.
- PASS: `### Proposed recommendation`, contract `:119-123`, keeps both transport strategies proposed and unapproved.
- PASS: `## 9. Proposed implementation sequence`, contract `:454`, labels all phases `PROPOSED — NOT APPROVED`; `:458` requires explicit approval before implementation.
- PASS: contract `:468-470` keeps future business modules and DEC-011-dependent workspaces separate and disabled under this contract.
- PASS: `## 10. Validation checklist`, contract `:474-483`, retains the no-change, no-implementation, and no-commit boundary.
- PASS: UTF-8 validation counted 101 `PROPOSED — NOT APPROVED` markers in the contract.
- PASS: CI-05 remains unresolved; proxy/cache/header rules at contract `:92-94` and the Phase 1 proof at `:459` are not finalized decisions.
- PASS: CI-06 remains unresolved; API client wording at contract `:376` still does not finalize browser relative paths versus server-only absolute configuration.
- PASS: MD-01 remains unresolved at contract `:119-123`.
- PASS: MD-02 remains unresolved; contract `:17` and `:447` still state that no role-to-route matrix is approved.
- PASS: MD-03 remains unresolved at contract `:16`, `:420-424`, `:448`, and `:470`.
- PASS: MD-04 remains unresolved; CORS/CSP/Swagger drift remains visible at contract `:47-49` and `:445`.
- PASS: no stakeholder decision, ADR approval, owner, approval date, Phase 2 authorization, G4 value change, G7 boundary change, or DEC-011 resolution was introduced.

## Contradictions, duplicates, and remaining corrections

| Area         | Finding                                                                                                           | Required action                                                                                                                              |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| CI-01        | Contract `:459` uses the unscoped phrase “unsafe request carries CSRF successfully”.                              | Apply one documentation-only wording correction to require a state-changing, non-public, non-exempt request before CI-01 can be marked PASS. |
| CI-02        | No contradictory or duplicate error-code table found.                                                             | None.                                                                                                                                        |
| CI-03        | No revoked-challenge retry instruction remains.                                                                   | None.                                                                                                                                        |
| CI-04        | No middleware-only authorization wording found; contract `:461` pairs middleware with server-validated rendering. | None.                                                                                                                                        |
| Preservation | No approved decision or implementation authorization found.                                                       | None.                                                                                                                                        |

## Readiness verdict

- CI-02, CI-03, and CI-04 are internally consistent and ready for the next documentation review stage.
- CI-01 is PARTIAL because of the residual Phase 1 wording at contract `:459`.
- The contract is not fully ready for CI-01..04 sign-off until that single documentation-only correction is applied and rechecked.
- After that correction, CI-01..04 can be considered internally consistent for review purposes.
- This verdict does not make the contract ready for implementation: CI-05, CI-06, MD-01 to MD-04, backend defects, transport proof, negative E2E evidence, and explicit Phase 2 authorization remain unresolved.

## Validation record

- Existing files were read only; no existing file was modified by this verification task.
- Prettier write and check passed for this report.
- Git status count changed from 431 to 432 entries; the only new path created by this task is this verification report.
- No commit or push was performed.
