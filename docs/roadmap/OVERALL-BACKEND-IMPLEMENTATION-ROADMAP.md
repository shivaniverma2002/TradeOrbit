# Overall Backend Implementation Roadmap

**Date:** 2026-12-03
**Basis:** `docs/audits/OVERALL-BACKEND-CONSOLIDATED-AUDIT.md` (read-only evidence audit)
**Rule:** This roadmap is evidence-derived. No stage forces a predetermined count. G1-G8 decisions preserved. No business rule invention.

## Status Legend
- **Already implemented and verified:** implemented + tests/verification evidence executed.
- **Implemented but verification pending:** code exists; required tests/verification not executed or blocked by env.
- **Partially implemented:** meaningful code exists but major scope missing.
- **Not started:** no meaningful implementation evidence.
- **Blocked:** cannot safely implement without approved decision/contract.

## Stage Summary

| Stage | Name | Status | Depends On | Key Blockers |
|---|---|---|---|---|
| S0 | Baseline Audit & Safety Controls | Already implemented (audit artifacts) / verification pending for env | None | Docker Postgres host-port conflict; test creds |
| S1 | Auth/IAM Hardening & Test Isolation | Partially implemented | S0 | None major; env approval for Docker port remap |
| S2 | Customer Profile & Consent (FR-CUS-002 slice) | Partially implemented | S1 | Contract clarity for preferences/security settings/consent mutation |
| S3 | Vendor Onboarding & Admin Review Workflow | Partially implemented | S1 | DEC-002, DEC-011, DEC-021 |
| S4 | Catalog, Media, Search Foundation | Not started | S1,S2 | DEC-003, DEC-015, DEC-016, DEC-023 |
| S5 | Inventory, Pricing, Promotions, Tax | Not started | S4 | DEC-003, DEC-006, DEC-007, DEC-021, DEC-022 |
| S6 | Cart, Checkout, Guest Checkout | Not started | S4,S5 | DEC-012 details, DEC-021 |
| S7 | Orders, Payments, Webhooks, Reconciliation | Not started | S6 | DEC-004, DEC-006, DEC-018, DEC-021, DEC-022 |
| S8 | Shipping, Fulfilment, Returns, Refunds | Not started | S7 | DEC-005, DEC-021 |
| S9 | Notifications, Background Jobs, Observability | Not started/partial | S1 | DEC-017/020/provider choices |
| S10 | Admin/Vendor Operations, Reporting, Production Readiness | Not started | S3-S9 | DEC-011, DEC-019, DEC-020, DEC-024 |

## Detailed Stages

### S0 ? Baseline Audit & Safety Controls
- **Status:** Audit docs created; env hardening partially uncommitted.
- **Exact features:** backend inventory, decision/blocker map, test env isolation guards, Docker port-conflict diagnosis.
- **Required modules/files:** `docs/audits/OVERALL-BACKEND-CONSOLIDATED-AUDIT.md`, `docs/roadmap/OVERALL-BACKEND-IMPLEMENTATION-ROADMAP.md`, `apps/api/test/setup-env.ts`, `apps/api/test/helpers.ts`, `infrastructure/docker/docker-compose.yml` (port binding change pending approval).
- **Dependencies:** none.
- **Business decision requirements:** none; operational approval needed for Docker recreate/port remap.
- **Implementation tasks:** approve 5433 remap; verify host-side `tradeorbit_test` connection; run isolated customer-profile integration.
- **Acceptance criteria:** host connects to Docker Postgres `tradeorbit_test`; Redis test client uses DB 15; resetState refuses DB0/`tradeorbit`.
- **Testing:** targeted integration for customer-profile; then affected auth regression suite.
- **Security checks:** no secrets in logs; no destructive ops on dev DB/Redis.
- **Definition of done:** isolated tests pass and evidence recorded.

### S1 ? Auth/IAM Hardening & Test Isolation
- **Status:** Partially implemented.
- **Features:** stabilize existing auth/RBAC/CSRF/MFA/step-up/audit; env-safe integration execution; permission guard consistency; CORS config.
- **Modules/files:** `apps/api/src/auth/*`, `common/guards/*`, `common/services/*`, `config/configuration.ts`, `main.ts`, `test/*.spec.ts`.
- **Dependencies:** S0.
- **Decisions:** G1-G8 preserved; no new auth decisions.
- **Tasks:** add explicit CORS allowlist from env; fix RolesGuard 403 behavior if needed; audit endpoint rate limits; ensure all state-changing endpoints CSRF-protected; provider-agnostic notification interface tests.
- **Acceptance criteria:** all existing auth integration specs pass in isolated env; no regression in session/CSRF/MFA.
- **Testing:** unit for guards/services; integration auth/authorization/mfa/customer-profile; regression affected suites.
- **Security checks:** OWASP auth/session/CSRF/rate-limit checks; secret redaction.
- **DoD:** tests pass, typecheck/build pass, audit events verified.

### S2 ? Customer Profile & Consent (Approved Contract Slices)
- **Status:** Partially implemented (read-only GET /me).
- **Features:** verify S1 read-only profile; then implement approved FR-CUS-002 slices (profile update/preferences/consent/security settings) only with explicit contracts.
- **Modules/files:** `customer-profile/*`, possibly `auth/*`, Prisma schema/migrations only after approval.
- **Dependencies:** S1.
- **Decisions:** FR-CUS-002 contract needed; DEC-020 retention/privacy details; consent workflow specifics.
- **Tasks:** confirm field-level contracts; add DTO validation; ownership checks; audit logs; migration if approved.
- **Acceptance criteria:** approved fields only; unauthorized/forbidden/cross-user blocked; consent changes auditable.
- **Testing:** unit DTO/service; integration authZ/data isolation/validation; regression auth/me.
- **Security checks:** mass assignment prevention, PII minimization, no sensitive fields.
- **DoD:** contract-approved, tested, documented.

### S3 ? Vendor Onboarding & Admin Review Workflow
- **Status:** Partially implemented.
- **Features:** vendor application submission exists; add KYC/document/profile review, approve/reject/suspend flows, vendor staff RBAC.
- **Modules/files:** `vendor/*`, `admin/*`, Prisma Vendor* models, file/media service later.
- **Dependencies:** S1.
- **Decisions:** DEC-002, DEC-011, DEC-021 vendor states; media/KYC requirements.
- **Tasks:** define state machine; admin review endpoints; audit events; vendor profile read model.
- **Acceptance criteria:** pending vendor cannot access vendor-only capabilities; approvals audited; state transitions valid.
- **Testing:** unit state machine; integration RBAC/workflow; regression admin/auth.
- **Security checks:** document access control, PII handling, step-up for sensitive actions.
- **DoD:** approved workflow implemented with tests.

### S4 ? Catalog, Media, Search Foundation
- **Status:** Not started.
- **Features:** categories/brands/products/variants/media/moderation/read APIs.
- **Modules/files:** new `catalog/*`, `media/*`, search adapter.
- **Dependencies:** S1,S2.
- **Decisions:** DEC-003, DEC-015, DEC-016, DEC-023.
- **Tasks:** schema design; CRUD/moderation APIs; media upload/signed URLs; search indexing abstraction.
- **Acceptance criteria:** product lifecycle valid; public read-only published catalog; vendor/admin authorization enforced.
- **Testing:** unit validators/state; integration APIs; E2E catalog publish path later.
- **Security checks:** file validation, malware scanning hook, authorization.
- **DoD:** minimum publishable catalog slice verified.

### S5 ? Inventory, Pricing, Promotions, Tax
- **Status:** Not started.
- **Dependencies:** S4. **Blockers:** DEC-003/006/007/021/022.
- **Features:** stock ledger/reservations, price books, promotions/coupons, tax calculation abstraction.
- **Acceptance criteria:** deterministic server-side totals; reservation integrity; no negative stock violations.

### S6 ? Cart, Checkout, Guest Checkout
- **Status:** Not started.
- **Dependencies:** S4,S5. **Blockers:** G5 details, DEC-012/021.
- **Features:** cart, quote, guest identity, checkout idempotency, address/shipping selection.
- **Acceptance criteria:** idempotent checkout quote/order intent; ownership enforced; guest flow policy-compliant.

### S7 ? Orders, Payments, Webhooks, Reconciliation
- **Status:** Not started.
- **Dependencies:** S6. **Blockers:** DEC-004/006/018/021/022.
- **Features:** order state machine, payment intents, webhook verification/idempotency, reconciliation ledger.

### S8 ? Shipping, Fulfilment, Returns, Refunds
- **Status:** Not started.
- **Dependencies:** S7. **Blockers:** DEC-005/021.

### S9 ? Notifications, Background Jobs, Observability
- **Status:** Partial placeholder (notifications) / not started.
- **Dependencies:** S1. Can parallelize after domain events exist.
- **Features:** provider adapters, BullMQ queues, retries/DLQ, metrics/traces/logging.

### S10 ? Admin/Vendor Operations, Reporting, Production Readiness
- **Status:** Not started.
- **Dependencies:** S3-S9.
- **Blockers:** DEC-011/019/020/024.
- **Features:** dashboards, management APIs, exports, hardening, CI/CD, DR/runbooks.

## Cross-Cutting Mandatory Rules (all future stages)
- Read relevant docs before coding; no invented business rules.
- Every newly handwritten function/callback/test helper must have beginner-friendly comments (purpose, inputs, steps, output, errors/limitations/side effects). AST audit + manual review; target 0 undocumented.
- Tests required: unit + integration + authZ/validation; regression for affected modules; E2E for major journeys at milestones. Never claim pass without execution.
- Security: validation, server-side authZ, ownership checks, rate limits, CSRF, no secrets/PII logging, transactions for critical flows.
- Git: preserve uncommitted changes; never stage/commit/push without explicit approval.

## S0/S1 Verification Update (2026-12-04)
- Docker Postgres remap applied (approved): host `127.0.0.1:5433->5432`, project `docker`, only `tradeorbit-postgres` recreated, `docker_postgres-data` preserved.
- Verified: host psql + Prisma connect to `tradeorbit_test` on 5433; Redis test DB 15; guard rejects Redis DB 0 and non-`tradeorbit_test` DB.
- Tests executed (isolated env): customer-profile 4/4 pass; auth+authorization 15/15 pass; mfa 13/13 pass; cookie-config+protected-endpoints 19/19 pass. Total 51 passed, 0 failed, 0 skipped.
- S0: completed for targeted baseline. S1: existing targeted auth/session/profile verification green; hardening backlog remains.

## First Recommended Next Stage
**S1 hardening follow-up (no S2 yet):** `apps/api/test/setup-env.ts` default DB aligned to 127.0.0.1:5433/tradeorbit_test (Redis DB 15 unchanged); 6 suites/51 tests pass without manual TEST_* env vars. Next: add/confirm CORS allowlist; review RolesGuard forbidden behavior; run remaining relevant suites if present; then proceed to S2 only with approved FR-CUS-002 contract.
