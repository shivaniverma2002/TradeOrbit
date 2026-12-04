# Admin Portal Auth Contract Findings Resolution Plan

Historical status note: CI-05, CI-06, MD-01, and MD-04 were subsequently decided for B1–B5 by the project owner in `ADMIN-PORTAL-AUTH-CI-05-06-STAKEHOLDER-ANSWER-RECORD.md`. The `PENDING` and stakeholder-decision wording in the matrix is preserved as historical planning context and is superseded for those items only. REC-01 and REC-02 remain `PENDING`; the role matrix, DEC-011, ADR where required, backend fixes, Phase 2 authorization, and implementation remain unresolved or unauthorized. This note does not modify the contract or approve implementation.

## Planning boundary

This document is a planning-only resolution plan for the findings in `docs/audits/ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md`. It does not fix findings, modify the existing contract, approve an implementation phase, or authorize Phase 2 work.

The only file created by this task is this plan. No source code, Prisma schema, SRS, ADR, business rule, existing audit report, existing contract, or other existing document is modified.

## Resolution categories

- **A. Documentation-only corrections** — source-backed wording corrections that do not approve architecture or change behavior.
- **B. Stakeholder/security decisions** — decisions that must be made by stakeholders or security owners before architecture, configuration, or implementation can proceed.
- **C. Backend fixes** — separately reviewed API changes required to correct confirmed defects or enforce approved rules.
- **D. Testing and release readiness** — proof, negative testing, release-gate, and non-blocking clarification work.

## Main resolution matrix

| Finding ID and severity                   | Short description                                                        | Resolution category               | Proposed correction                                                                                                                                                                                                                                         | Required evidence/tests                                                                                                                                                                               | Dependencies                                                                                                                               | Stakeholder approval required | ADR required | Implementation owner         | Status  |
| ----------------------------------------- | ------------------------------------------------------------------------ | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------- | ------------ | ---------------------------- | ------- |
| CD-01 — Medium                            | Restricted sessions cannot log out.                                      | C. Backend fixes                  | Allow logout from restricted sessions through an explicit backend exemption while still revoking the session hash, clearing the cookie, and auditing the event.                                                                                             | Integration test proving restricted logout revokes the session, clears the cookie, and emits audit history; negative tests proving other restricted endpoints remain blocked.                         | Backend logout and restricted-session guard review; no G3 change.                                                                          | No                            | No           | Unspecified (not documented) | PENDING |
| CD-02 — Medium                            | Password reset revokes sessions but does not clear the browser cookie.   | C. Backend fixes                  | Pass the response through password-reset confirmation and clear the session cookie atomically with session revocation.                                                                                                                                      | Integration test asserting revoked sessions, cleared cookie attributes, generic response, and audit record; regression test for normal logout cookie clearing.                                        | Backend reset-flow review; notification provider decision is separate.                                                                     | No                            | No           | Unspecified (not documented) | PENDING |
| CD-03 — Medium                            | Plain error is mapped to 500 instead of 401.                             | C. Backend fixes                  | Replace plain errors in principal helpers with `AppException(401, ErrorCode.AUTH_SESSION_INVALID, ...)`.                                                                                                                                                    | Unit and integration tests proving terminal 401 `AUTH_SESSION_INVALID` responses with generic messages and no stack traces.                                                                           | Backend error-mapping review.                                                                                                              | No                            | No           | Unspecified (not documented) | PENDING |
| CD-04 — Low                               | Rate-limit responses do not emit `Retry-After`.                          | C. Backend fixes                  | Attach `Retry-After` to 429 responses and document the unit.                                                                                                                                                                                                | Tests asserting 429 status, `AUTH_RATE_LIMITED` envelope, valid `Retry-After`, and no sensitive data disclosure.                                                                                      | Backend rate-limit review; frontend handling of generic retry messaging.                                                                   | No                            | No           | Unspecified (not documented) | PENDING |
| CD-05 — Medium                            | G4 retention values are configured but no cleanup worker exists.         | C. Backend fixes                  | Implement approved retention jobs for login history, audit events, and revoked sessions without changing G4 values.                                                                                                                                         | Integration tests for retention cutoffs, idempotent cleanup, audited job execution, and no deletion outside approved retention classes; operational monitoring evidence.                              | Approved G4 values; deployment/scheduler ownership.                                                                                        | No                            | No           | Unspecified (not documented) | PENDING |
| CD-06 — High for production flows         | Notification delivery is stubbed.                                        | C. Backend fixes                  | Integrate an approved notification provider using environment-based credentials with no token/code logging and with delivery/failure handling.                                                                                                              | Integration tests for verification and password-reset delivery, failure states, provider absence, and redaction checks; operational runbook evidence.                                                 | Stakeholder decision on provider and operational ownership; ADR if provider boundary changes architecture.                                 | Yes                           | No           | Unspecified (not documented) | PENDING |
| CD-07 — High for implementation readiness | Admin Portal has no real auth transport, server guard, or test setup.    | D. Testing and release readiness  | Add typed server/browser API clients, CSRF lifecycle, server-side route validation, and unit/E2E tests after explicit authorization and after transport decisions.                                                                                          | Typed client unit tests, CSRF rotation tests, server deep-link tests, build/typecheck evidence, and E2E coverage for auth states.                                                                     | Stakeholder transport decision, ADR if required, contract corrections, backend fixes, transport proof, and explicit Phase 2 authorization. | Yes                           | No           | Unspecified (not documented) | PENDING |
| CD-08 — High for later Admin modules      | Admin API and ownership enforcement coverage is incomplete.              | C. Backend fixes                  | Implement endpoint-specific permissions, step-up where required, ownership checks, audit records, and negative cross-user tests per module.                                                                                                                 | Endpoint authorization matrix evidence, cross-user denial tests, step-up tests, audit assertions, and validation tests proving clients cannot grant permissions.                                      | Approved role-to-permission-to-route matrix; no DEC-011 workspace expansion.                                                               | Yes                           | No           | Unspecified (not documented) | PENDING |
| CI-01 — Medium                            | CSRF wording is broader than backend behavior.                           | A. Documentation-only corrections | Correct wording to state that CSRF applies to all state-changing, non-public, non-exempt requests and explicitly list public unsafe endpoints that bypass CSRF.                                                                                             | Source-linked review of guard exemptions, public endpoint catalogue, and accepted-risk note; no implementation test required for this documentation correction.                                       | Guard source evidence and public endpoint catalogue.                                                                                       | No                            | No           | Unspecified (not documented) | PENDING |
| CI-02 — Medium                            | Error-code table omits emitted codes.                                    | A. Documentation-only corrections | Add the emitted invalid-recovery code to the 400 row and the method-not-allowed code to a 405 row while keeping the declared-but-unused list accurate.                                                                                                      | Source-linked review of error-code definitions, thrown codes, and filter mapping; no behavior change.                                                                                                 | Error-code source evidence.                                                                                                                | No                            | No           | Unspecified (not documented) | PENDING |
| CI-03 — Medium                            | MFA challenge lifecycle is incomplete and 429 handling is misleading.    | A. Documentation-only corrections | Document challenge TTL, maximum attempts, session revocation, challenge invalidation, restart-login behavior, and the distinction between rate-limit and attempt-ceiling failures.                                                                          | Source-linked review of challenge TTL, attempt ceiling, token rotation, and invalid/expired responses; no behavior change.                                                                            | MFA source evidence.                                                                                                                       | No                            | No           | Unspecified (not documented) | PENDING |
| CI-04 — High                              | Server route protection wording permits middleware-only authorization.   | A. Documentation-only corrections | Require authoritative backend session validation in a server layout or server component on every protected route and describe middleware only as an early prefilter or redirect layer.                                                                      | Source-linked review against mandatory server-side authorization standards and direct-deep-link test requirements; no behavior change.                                                                | Architecture/security source evidence.                                                                                                     | No                            | No           | Unspecified (not documented) | PENDING |
| CI-05 — High                              | Proxy/cache/header section is incomplete and unproven.                   | B. Stakeholder/security decisions | Select the exact transport component and approve explicit rules for Cookie and Set-Cookie forwarding, status/header preservation, `Cache-Control: no-store`, trusted proxies, forwarded headers, request-ID trust, redirects, and sensitive-header logging. | Signed decision record, ADR where required, transport proof results, header/status assertions, no-store assertions, and log-redaction evidence.                                                       | Transport strategy decision, CORS/CSP posture, deployment topology, and backend change if selected transport requires it.                  | Yes                           | Yes          | Unspecified (not documented) | PENDING |
| CI-06 — Medium                            | Server-side API client wording is underspecified.                        | A. Documentation-only corrections | Specify that browser clients use same-origin relative API paths while server code uses server-only absolute backend configuration and explicitly forwards incoming cookies; prohibit secrets in public environment variables.                               | Source-linked review of Next configuration, API bootstrap, and client boundary rules; no behavior change.                                                                                             | Transport decision before final wording is accepted.                                                                                       | No                            | No           | Unspecified (not documented) | PENDING |
| MD-01 — High                              | Transport strategy remains unapproved.                                   | B. Stakeholder/security decisions | Obtain an explicit decision for same-origin proxy, credentialed CORS, or an ingress alternative; record the decision and update the contract only after approval.                                                                                           | Stakeholder decision record, ADR, updated contract requirements, and local/production parity evidence.                                                                                                | Security boundary review and proxy/cache decision.                                                                                         | Yes                           | Yes          | Unspecified (not documented) | PENDING |
| MD-02 — High                              | No approved role-to-permission-to-route matrix exists.                   | B. Stakeholder/security decisions | Obtain stakeholder approval for the matrix before enabling permission-aware navigation or future Admin modules; keep backend endpoints authoritative.                                                                                                       | Approved matrix artifact, backend endpoint coverage plan, advisory-only UI notes, and negative authorization tests per route.                                                                         | DEC-011 boundary and endpoint implementation scope.                                                                                        | Yes                           | No           | Unspecified (not documented) | PENDING |
| MD-03 — Medium                            | DEC-011 operational workspace remainder is unresolved.                   | B. Stakeholder/security decisions | Keep affected areas non-interactive and non-navigable until stakeholders decide operational workspace placement and portal-access rules.                                                                                                                    | Decision record or evidence that placeholders remain non-interactive; review of navigation and route inventory.                                                                                       | Stakeholder decision; no role, permission, workspace, or authoritative Operations label created by this plan.                              | Yes                           | No           | Unspecified (not documented) | PENDING |
| MD-04 — Low                               | CORS, CSP, and Swagger cookie-name drift are undecided.                  | B. Stakeholder/security decisions | Decide CORS and CSP posture with the transport strategy and generate Swagger cookie auth from configured cookie-name settings.                                                                                                                              | Decision record, configuration-based Swagger evidence, CORS preflight evidence if applicable, CSP posture evidence, and no wildcard credentialed origins.                                             | Transport strategy decision and backend configuration review.                                                                              | Yes                           | Yes          | Unspecified (not documented) | PENDING |
| REC-01 — Medium                           | Proxy transport proof is not defined.                                    | D. Testing and release readiness  | Define and run a transport proof for cookie round-trip, header/status preservation, no-store behavior, trusted forwarded headers, and absence of sensitive header logs.                                                                                     | Automated tests for login Set-Cookie, identity cookie forwarding, CSRF header delivery, body-less 204 logout, error status preservation, cache headers, forwarded-header handling, and log redaction. | Selected transport, ADR where required, proxy/cache/header decision, and backend changes if required by the selected transport.            | No                            | No           | Unspecified (not documented) | PENDING |
| REC-02 — Medium                           | Negative authentication/RBAC E2E matrix is absent from the release gate. | D. Testing and release readiness  | Add negative E2E cases for protected deep links, unauthenticated access, expired and revoked sessions, MFA and verification routing, CSRF rotation, forbidden access, role-version change, and cross-user denial.                                           | E2E suite results, CI evidence, test data isolation, and release-gate report covering all negative cases.                                                                                             | Frontend auth integration, backend fixes, approved role matrix, and transport proof.                                                       | No                            | No           | Unspecified (not documented) | PENDING |
| NBI-01 — Low                              | Cookie `maxAge` may outlive server-side privileged expiry.               | D. Testing and release readiness  | Clarify that server-side absolute expiry is authoritative, or align cookie lifetime by role without changing approved G4 values.                                                                                                                            | Documentation note or optional backend change evidence; tests proving server-side privileged expiry remains enforced.                                                                                 | Backend session review and preservation of G4 values.                                                                                      | No                            | No           | Unspecified (not documented) | PENDING |

## Safe execution order

1. **Source-backed documentation corrections**
   - Apply only the corrections that are fully backed by current source evidence and do not approve architecture.
   - Do not finalize proxy, cache, CORS, CSP, role matrix, DEC-011, or notification-provider decisions in this step.

2. **Stakeholder and security decisions**
   - Obtain explicit decisions for transport strategy, proxy/cache/header/trusted-proxy policy, CORS/CSP posture, role-to-permission-to-route matrix, DEC-011 operational workspace remainder, and notification provider ownership.
   - Record decisions without treating any pending decision as already made.

3. **ADR and boundary record**
   - Record an ADR when the selected transport or security boundary requires one.
   - Keep G7 centralized authentication and separate Admin Portal intact; do not approve a second auth authority.

4. **Backend fixes in separate reviewed changes**
   - Resolve confirmed backend defects and enforcement gaps in independently reviewed changes.
   - Do not bundle backend hardening into silent frontend auth work.
   - Do not change G4 values while implementing retention or session fixes.

5. **Selected transport proof**
   - Prove the selected transport end to end before frontend integration depends on it.
   - Verify cookies, headers, status codes, no-store behavior, trusted forwarded headers, redirects, and log redaction.

6. **Admin frontend auth integration**
   - Implement only after decisions, contract corrections, transport proof, and explicit authorization exist.
   - Keep backend validation authoritative and frontend permissions advisory only.
   - Keep DEC-011-dependent areas non-interactive unless stakeholders decide otherwise.

7. **Security and negative E2E tests**
   - Run the negative auth/RBAC E2E matrix and backend integration tests before release consideration.
   - Include expired, revoked, restricted, MFA, step-up, CSRF-rotated, forbidden, and cross-user cases.

8. **Production readiness review**
   - Review test evidence, decision records, ADRs, operational ownership, and retained working-tree changes.
   - Confirm no unresolved mandatory blocker remains and no DEC-011-dependent surface is exposed.

## Mandatory blockers

- All source-backed documentation corrections that define enforceable contract behavior.
- Stakeholder decision on transport strategy.
- Stakeholder/security decision on proxy, cache, header, trusted-proxy, request-ID, and logging policy.
- Stakeholder/security decision on CORS and CSP posture.
- Approved role-to-permission-to-route matrix before permission-aware navigation or future modules.
- DEC-011 operational workspace remainder or continued non-interactive placeholders.
- Notification provider ownership and production delivery capability.
- ADR where the selected transport or security boundary requires one.
- Backend fixes that affect restricted logout, password-reset cookie clearing, invalid-session mapping, retention enforcement, notification delivery, and endpoint/ownership enforcement.
- Transport proof before frontend integration depends on the selected transport.
- Negative authentication/RBAC E2E matrix before production release.

Low severity does not automatically make an item non-blocking; release impact determines blocker status.

## Non-blocking improvements

- Cookie `maxAge` versus server-side privileged expiry may be clarified as documentation without blocking transport or implementation decisions.
- If stakeholders later choose backend alignment instead of documentation-only clarification, it must be a separate reviewed change and must not change approved G4 values.
- No other pending item in this plan is classified as non-blocking for production release without an explicit decision.

## Preservation constraints

- Preserve G1–G8 exactly.
- Do not change G4 values.
- Preserve G7 centralized authentication and separate Admin Portal.
- DEC-011 remains unresolved until stakeholders decide.
- Do not invent role-to-route mappings.
- Do not select same-origin proxy, ingress, or CORS on behalf of stakeholders.
- Do not invent owners, approval dates, decisions, or sign-offs.
- Do not authorize Phase 2 implementation.
- No new stakeholder decision is recorded as approved by this plan.

## Explicit exclusions

This plan does not:

- Modify `ADMIN-PORTAL-AUTH-INTEGRATION-CONTRACT.md`.
- Modify `ADMIN-PORTAL-AUTH-CONTRACT-REVIEW-REPORT.md`.
- Modify source code, Prisma schema, SRS, ADRs, or business rules.
- Implement backend fixes or frontend authentication.
- Create roles, permissions, or routes.
- Commit or push.

All existing working-tree changes remain preserved.

## Validation and completion criteria

Before this plan is accepted as complete:

- Local Prettier write and check must pass for this plan.
- The main matrix must contain all 21 findings from the review report exactly once.
- No finding may be silently omitted.
- No stakeholder decision may be marked approved.
- No owner or approval date may be invented.
- G1–G8 and G4 values must remain unchanged.
- Git status must show only this resolution-plan file as newly created by this task.

## Validation record

Validation completed after formatting and repository checks:

- Prettier write and check passed.
- Matrix coverage confirmed: all 21 findings appear exactly once globally and exactly once in the main matrix.
- Status values confirmed: 21 `PENDING` entries and 21 unspecified owners; no owner or approval date was invented.
- No stakeholder decision was marked approved, no G1–G8 or G4 value was changed, and no Phase 2 implementation was authorized.
- Git status count changed from 430 to 431 entries; the only new path is this resolution-plan file.
