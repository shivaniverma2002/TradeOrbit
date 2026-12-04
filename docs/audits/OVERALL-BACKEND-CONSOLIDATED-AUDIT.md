# Overall Backend Consolidated Audit

**Date:** 2026-12-03
**Repository:** D:\Github\TradeOrbit
**Audit type:** READ-ONLY assessment (no application code, Prisma schema/migrations, env files, DB, or destructive tests changed)
**Scope:** backend/API, Prisma, migrations, Redis/config, Docker, env templates, tests/helpers, AGENTS, architecture/requirements docs, decision records, audits.

## 1. Executive Summary

TradeOrbit backend is an **early NestJS modular monolith** with a meaningful IAM/authentication foundation and minimal admin/vendor-application/customer-profile surfaces. The repository is **not a complete marketplace backend**. Core commerce domains (catalogue, cart, checkout, payments, orders, inventory, shipping, returns, notifications, reporting, media, jobs) are mostly unimplemented in pps/api.

**Overall status:** Partial / Foundation-only.
**Implementation readiness:** **Not ready for full marketplace implementation**; ready only for carefully scoped foundation-aligned stages after decision gates.

### High-level totals
| Area | Count | Evidence |
|---|---:|---|
| Backend Nest modules (*.module.ts) | 12 | pps/api/src/**/*.module.ts |
| Controllers | 5 | dmin, uth, customer-profile, health, endor-application |
| Services (non-spec, src) | 14 | pps/api/src/**/*.service.ts |
| DTO files | 19 | pps/api/src/**/dto/*.ts |
| Guards | 6 | pps/api/src/common/guards/*.guard.ts |
| Prisma models | 14 | pps/api/prisma/schema.prisma |
| Prisma enums | 12 | pps/api/prisma/schema.prisma |
| Migrations | 1 init migration | pps/api/prisma/migrations/20261123160457_init/migration.sql |
| API integration/unit test files | 6 spec + helpers/setup | pps/api/test/*.spec.ts, helpers.ts, setup-env.ts |
| Actual HTTP routes discovered | 30 | controller scan below |

## 2. Actual Backend Architecture

### Repository structure (actual)
- Monorepo pnpm workspaces: pps/*, packages/* (pnpm-workspace.yaml, root package.json).
- Apps present: pps/api, pps/customer-web, pps/vendor-web, pps/admin-web.
- API stack: NestJS 12, TypeScript, Prisma 6/PostgreSQL, ioredis/Redis, Argon2, class-validator, Swagger/OpenAPI setup in main.ts.
- Infra: infrastructure/docker/docker-compose.yml (Postgres 16, Redis 7). No app Dockerfiles/CI workflows observed under infrastructure/ or .github/workflows beyond repo metadata; root has .github/ dir only.
- Docs: extensive docs/requirements, docs/architecture, docs/audits, docs/design, docs/beginner-guide.

### Runtime architecture (actual)
- Entry: pps/api/src/main.ts - global prefix pi/v1, Helmet, cookie-parser, global ValidationPipe (whitelist, orbidNonWhitelisted, orbidUnknownValues, 	ransform), shutdown hooks, Swagger at /api/docs.
- App module: pps/api/src/app.module.ts imports Config, Prisma, Redis, Core, Session, Identity, Security, Auth, CustomerProfile, Admin, Vendor, Health; global AllExceptionsFilter.
- Core module: request context middleware, audit/crypto/csrf/notification/rate-limit/request-context/token-hash services, global response envelope interceptor.
- Security module: global guards in order SessionAuth -> CSRF -> MFA -> Roles -> Permissions -> StepUp.
- Auth model: opaque Redis-backed session cookie (	radeorbit_session), CSRF token hash, Argon2id, MFA TOTP/recovery, step-up, audit logging. G1-G8 decisions reflected in docs/config comments; implementation partially aligned (no Google OAuth endpoints found).

### API contract conventions
- Success envelope: {data, meta:{requestId,timestamp}} (ResponseEnvelopeInterceptor).
- Error envelope: {error:{code,message,details?,requestId,timestamp}} (AllExceptionsFilter).
- Validation: Nest ValidationPipe + DTOs; forbid non-whitelisted fields.
- AuthZ: @Public, @Permissions, @Roles, @RequireStepUp, @AllowRestricted, @AllowMfaEnrollment, @CsrfExempt decorators.

## 3. Domain-by-Domain Implementation Inventory

| Domain | Feature | Evidence/file paths | Current status | Missing work | Dependencies | Decision blockers | Recommended next action |
|---|---|---|---|---|---|---|---|
| Shared platform | NestJS modular monolith, global prefix/versioning, validation, Swagger, shutdown hooks | pps/api/src/main.ts, pp.module.ts, common/* | Implemented (foundation) | CORS config from env, API versioning strategy beyond prefix, request logging/metrics/tracing, config module hardening | Config/env, observability | None critical | Harden config/CORS/logging before external exposure |
| Shared platform | PostgreSQL + Prisma | pps/api/prisma/schema.prisma, prisma.service.ts, migration 20261123160457_init | Implemented (limited schema) | Domain models for catalogue/cart/order/payment/inventory/shipping/returns/etc.; migration strategy; seed governance | Business domain decisions | DEC-003/004/005/006/016/021 impact model | Add domain schemas by approved stage only |
| Shared platform | Redis |
edis.module.ts,
edis.service.ts, session.service.ts,
ate-limit.service.ts, test helpers | Implemented | Queue/BullMQ, cache policies, key namespacing standards, prod TLS/config | Infra/env | DEC-020 perf targets | Add BullMQ/queues when async domain needed |
| Shared platform | Config/env management | config/configuration.ts, .env.example, 	est/setup-env.ts | Partial | Runtime env validation completeness, secrets management, env loading per app, test env isolation docs/fixes | Infra | DEC-018/020 | Fix test env isolation and document required vars |
| Shared platform | Logging/exception handling | ll-exceptions.filter.ts, request-context middleware/service | Partial | Structured logger, redaction policy audit, correlation propagation to logs, external sink | Observability | None | Add structured logging/observability module |
| Shared platform | Health/readiness | health/health.controller.ts | Implemented (basic) | Detailed readiness (migrations, queue, dependencies), liveness/readiness separation for k8s, auth/public policy review | Infra | None | Extend health checks for deploy readiness |
| AuthN/AuthZ | Registration/login/logout/sessions | uth.controller.ts, uth.service.ts, session.service.ts, session guards | Implemented | Account lockout policy review, session listing metadata, device mgmt UX/API completeness | Identity | G1-G8 preserved | Regression-test and harden existing flows |
| AuthN/AuthZ | Password reset/change/email verification/phone OTP | uth.service.ts, erification.service.ts, DTOs | Partial | Real email/SMS providers; phone verification policy; token abuse protections review | Notification providers | DEC-017/020, provider selection | Integrate providers behind NotificationService |
| AuthN/AuthZ | MFA TOTP/recovery/step-up | mfa.service.ts, guards, DTOs, tests | Implemented (core) | MFA policy administration, backup UX, audit completeness, key rotation ops | Crypto/key mgmt | G4/G1 | Verify with isolated integration env |
| AuthN/AuthZ | RBAC/permissions |
oles.guard.ts, permissions.guard.ts, identity.service.ts, seed roles | Partial | Full permission catalog, admin/vendor/customer permission matrix, resource ownership guards per domain | Domain models | DEC-011/021 | Define permission registry per domain before build |
| AuthN/AuthZ | CSRF/rate limiting | csrf.guard.ts,
ate-limit.service.ts, security module | Implemented (baseline) | Distributed rate limit policies per endpoint, captcha/risk controls, CSRF rollout for all state-changing routes | Redis | None | Add endpoint-specific policies |
| AuthN/AuthZ | Audit logs | udit.service.ts, AuditLog model, admin audit endpoint | Partial | Immutable audit strategy, retention jobs, broader coverage, PII redaction review | Compliance | DEC-020 retention | Expand audit events + retention policy |
| AuthN/AuthZ | Google OAuth (G6 optional) | Docs mention; no controller/service/routes found | Missing | OAuth start/callback/link/unlink, state/PKCE, account linking rules | Auth, legal/privacy | G6 approved but provider/config prerequisites | Implement only after secure config/prereqs |
| Customer | Profile read (GET /api/v1/me) | customer-profile.controller.ts/service.ts, integration test | Implemented but verification pending | Profile update, preferences, communication consent, security settings per FR-CUS-002 | Auth/Consent model | DEC-020 privacy/retention; contract clarity | Verify isolated tests; then stage FR-CUS-002 contract |
| Customer | Addresses | No module/model/routes | Missing | Address CRUD, validation, default address, ownership | User/profile | DEC-007 address rules | Block until address schema/contract approved |
| Customer | Catalogue/search/product details/wishlist/compare/recently viewed | No backend modules; customer-web has mock/catalog UI | Missing (backend) | Product/catalog/search APIs, persistence, search index | Catalog schema, search | DEC-015/016/023 | Design catalog domain first |
| Customer | Cart/checkout/orders/returns | No backend modules/models | Missing | Cart, reservation, quote, order, payment, return workflows | Catalog, inventory, payments | DEC-004/005/006/012/021 | Blocked by major decisions |
| Vendor | Onboarding/application submit | endor-application.controller.ts, AuthService.registerVendorApplication, Vendor/VendorApplication models | Partial | KYC docs, verification workflow, admin review APIs, vendor profile/store mgmt | Admin/vendor domain | DEC-002/011/021 | Complete vendor onboarding workflow |
| Vendor | Staff/permissions/products/inventory/orders/fulfilment/reports | No modules/controllers beyond application | Missing | Full vendor domain | RBAC, catalog, inventory, orders | DEC-002/006/011/016/021 | Stage after shared commerce foundations |
| Admin | User/role/session/audit admin endpoints | dmin.controller.ts/service.ts | Partial | Customer/vendor/product/order/payment management, dashboard, moderation, disputes, settings | All domains | DEC-011/021 | Extend by domain-specific admin slices |
| Admin | Dashboard/customers/vendors/products/categories/inventory/orders/payments/moderation/disputes/fraud/settings/support | No corresponding modules/routes | Missing | Almost all admin business domains | Domain services | Multiple DECs | Build after domain APIs exist |
| Shared commerce | Catalog/variants/inventory/reservations/pricing/promotions/checkout/payments/webhooks/reconciliation/orders/fulfilment/shipping/returns/refunds | No models/modules/routes; only docs | Missing | End-to-end commerce implementation | All core domains | DEC-003/004/005/006/012/016/021/022/023 | Do not start before decision gates |
| Supporting | Notifications |
otification.service.ts placeholder returns provider pending/not configured | Partial/placeholder | Provider adapters, templates, queue, consent/audit | Redis/BullMQ | provider/DEC-017/020 | Implement provider-agnostic adapter + queue |
| Supporting | Background jobs | BullMQ dependency absent in API package; no worker modules | Missing | Queue infra, retries/DLQ, job observability | Redis | DEC-020 | Add BullMQ when first async use case approved |
| Supporting | Reporting/analytics | No modules | Missing | Aggregations, exports, dashboards | Domain data | DEC-024 | Defer until data domains exist |
| Supporting | File/media management | No modules; no object storage integration | Missing | Secure upload, storage, signed URLs, scanning | Infra/provider | DEC-013/020/security | Add when product/vendor docs needed |
| Supporting | Monitoring/observability | Basic health only | Missing | Metrics, traces, structured logs, alerts | Infra | DEC-020 | Add OpenTelemetry/logging baseline |


## 4. Existing API Inventory

| Method | Path | Controller/Handler | Auth/Guards | Status | Notes |
|---|---|---|---|---|---|
| POST | /api/v1/auth/register | AuthController.register | @Public; ValidationPipe | Implemented | Creates customer, pending verification, consent record |
| POST | /api/v1/auth/login | login | @Public | Implemented | Session cookie + CSRF; restricted/MFA flows |
| POST | /api/v1/auth/logout | logout | session.manage + CSRF | Implemented | Revokes session |
| GET | /api/v1/auth/csrf | csrf | session.manage | Implemented | Returns CSRF token |
| GET | /api/v1/auth/me | me | profile.read | Implemented | Identity/roles/permissions/vendorIds |
| POST | /api/v1/auth/email/verify | verifyEmail | @Public | Implemented | Token verification |
| POST | /api/v1/auth/email/resend | resendVerification | @Public | Implemented | Resend flow |
| POST | /api/v1/auth/phone/verification/request | requestPhoneOtp | profile.update + CSRF | Implemented | OTP request |
| POST | /api/v1/auth/phone/verification/verify | verifyPhoneOtp | profile.update + CSRF | Implemented | OTP verify |
| POST | /api/v1/auth/password-reset/request | requestPasswordReset | @Public | Implemented | Reset request |
| POST | /api/v1/auth/password-reset/confirm | confirmPasswordReset | @Public | Implemented | Reset confirm |
| POST | /api/v1/auth/mfa/enrollment | startMfaEnrollment | profile.update, AllowMfaEnrollment | Implemented | TOTP enroll |
| POST | /api/v1/auth/mfa/enrollment/confirm | confirmMfaEnrollment | profile.update, AllowMfaEnrollment | Implemented | Confirm MFA |
| POST | /api/v1/auth/mfa/verify | verifyMfa | @Public | Implemented | MFA challenge verify |
| POST | /api/v1/auth/mfa/recovery | recoverMfa | @Public | Implemented | Recovery code |
| DELETE | /api/v1/auth/mfa | disableMfa | profile.update, RequireStepUp | Implemented | Disable MFA |
| POST | /api/v1/auth/step-up | stepUp | session.manage + CSRF | Implemented | Fresh auth window |
| PATCH | /api/v1/auth/password | changePassword | profile.update + CSRF | Implemented | Change password |
| GET | /api/v1/auth/sessions | sessions | session.manage | Implemented | List sessions |
| DELETE | /api/v1/auth/sessions/:id | revokeSession | session.manage + CSRF | Implemented | Revoke one |
| POST | /api/v1/auth/sessions/revoke-all | revokeAllSessions | session.manage + CSRF | Implemented | Revoke all |
| GET | /api/v1/me | getMe | profile.read | Implemented, verification pending | Read-only customer profile + consent records |
| POST | /api/v1/vendor/applications | apply | @Public | Partial | Submits application; no admin review/approval workflow API |
| POST | /api/v1/admin/users/:id/roles | assignRole | admin.roles.manage + RequireStepUp | Partial | Role assignment; limited domain |
| PATCH | /api/v1/admin/users/:id/status | updateStatus | admin.users.manage + RequireStepUp | Partial | User status |
| PATCH | /api/v1/admin/role-assignments/:id | updateAssignment | admin.roles.manage + RequireStepUp | Partial | Assignment status |
| POST | /api/v1/admin/users/:id/sessions/revoke | revokeSessions | admin.sessions.revoke + RequireStepUp | Partial | Revoke sessions |
| GET | /api/v1/admin/audit | audit | admin.audit.read + RequireStepUp | Partial | Audit query, limited filters |
| GET | /api/v1/health | live | @Public | Implemented | Liveness |
| GET | /api/v1/health/ready | ready | @Public | Implemented | DB+Redis readiness |

**Inventory gap:** No endpoints for addresses, catalogue, products, categories, search, wishlist, cart, checkout, orders, payments, webhooks, inventory, shipping, returns, refunds, vendor profile/products/orders, admin customer/vendor/product/order/payment/support/reporting/settings.

## 5. Prisma Model and Migration Inventory

### Models (14)
| Model | Purpose | Key relations/notes | Coverage gap |
|---|---|---|---|
| User | Identity/account | roles, sessions, tokens, consent, audit, MFA, vendor | Missing profile/preferences/address separation |
| Role | RBAC role | permissions, userRoles; scope/mfaPolicy | No domain-specific permission seeding coverage |
| Permission | RBAC permission | rolePermissions | Limited codes |
| RolePermission | Role-permission join | cascade | OK |
| UserRole | Assignment | user/role/vendor/scope/status | Vendor scope partial |
| Session | Server-side session metadata | user/device, hashes/status/expiry | Redis is primary session store; DB metadata present |
| VerificationToken | Email/phone/password tokens | purpose/expiry/consumed | OK for current auth |
| ConsentRecord | Consent records | user/purpose/channel/status | No full privacy workflow models |
| AuditLog | Security/audit events | actor/outcome/metadata | Retention/archive policy unimplemented |
| MfaEnrollment | TOTP enrollment | encrypted secret, key id/version | Key rotation ops incomplete |
| MfaRecoveryCode | Recovery codes | hash/masked/used | OK |
| Device | Device metadata | sessions/login history linkage limited | Partial |
| LoginHistory | Login outcomes | user/email hash/ip hash | Retention job missing |
| Vendor | Vendor entity | owner, status | Missing KYC/profile/store/staff/docs |
| VendorApplication | Vendor application | applicant/reviewer/status/metadata | Missing review workflow APIs |

### Enums (12)
`UserStatus, RoleScope, RoleStatus, MfaPolicy, UserRoleStatus, TokenPurpose, MfaStatus, SessionStatus, LoginOutcome, AuditOutcome, ConsentStatus, VendorStatus`.

### Migrations
- `apps/api/prisma/migrations/20261123160457_init/migration.sql` - initial IAM/vendor baseline.
- `migration_lock.toml` present.
- No domain migrations for commerce.

## 6. Frontend-to-Backend Integration Status

| App | Evidence | Integration status | Notes |
|---|---|---|---|
| customer-web | Next.js app/pages for account/cart/search/wishlist/compare/products; `lib/api-client.ts`, `customer-auth.tsx`, `auth-client.ts` exist (untracked/modified in worktree) | Partial/UI-heavy | Many flows appear client/mock-backed; backend endpoints mostly missing except auth/profile readiness. Do not mark complete from screens. |
| vendor-web | Portal routes under `app/(portal)/*`, onboarding/login/register | Partial/UI scaffold | Backend has only vendor application submit; no vendor products/inventory/orders APIs. |
| admin-web | Extensive preview pages/components, login/MFA/unauthorized screens | Partial/UI scaffold/preview | Backend admin APIs only for role/status/session/audit subset; most admin domains no backend. |

## 7. Authentication and RBAC Assessment

- **Strengths:** Argon2id password hashing, opaque session cookie, CSRF guard for unsafe methods, MFA enrollment/challenge/recovery, step-up guard, RBAC permission/role guards, audit logging, validation pipe, no JWT browser auth.
- **G1-G8:** docs indicate approval; config has G4 defaults and G1 delivery policy configurable. G6 Google OAuth endpoints/configured flow not implemented in API routes. G5 guest checkout not implemented in backend. G7 separate admin portal exists as frontend app; backend remains centralized.
- **Gaps:** permission catalog narrow; no object-level authorization helpers across future domains; RolesGuard returns false without throwing explicit forbidden (inconsistent with PermissionsGuard); audit coverage incomplete; notification providers stubbed; session fixation/rotation/reuse tests exist partially but full verification pending env; no key rotation process.

## 8. Testing and Quality Assessment

| Area | Evidence | Status | Actual executed in this audit |
|---|---|---|---|
| Unit/spec | `cookie-config.spec.ts`, `protected-endpoints.spec.ts` | Present | Not executed |
| Integration | `auth.integration.spec.ts`, `authorization.integration.spec.ts`, `mfa.integration.spec.ts`, `customer-profile.integration.spec.ts` | Present | Not executed (DB/Redis env previously failed; env isolation work pending approval) |
| E2E | No backend E2E; Playwright not configured in API | Missing | N/A |
| AuthZ tests | authorization/protected-endpoints specs | Partial | Not executed |
| Validation tests | DTOs + ValidationPipe; some integration coverage | Partial | Not executed |
| Regression tests | existing auth/mfa/authorization suites | Partial | Not executed |
| Test DB/Redis isolation | `test/setup-env.ts` supports TEST_DATABASE_URL/TEST_REDIS_URL; default Redis now /15; helpers now guard reset (uncommitted changes) | Improved but verification pending | No destructive tests run |
| Build/typecheck scripts | API scripts: build/typecheck/test*; no lint script in API; root lint/format scripts exist | Partial | Not executed in this audit |
| Security/dependency checks | no dedicated audit script/pipeline evidence | Missing | Not executed |

**Policy note:** Prior Stage 1 run reported typecheck/build pass for targeted API changes; integration blocked by env/credentials and Jest arg pattern. This audit did not rerun tests.

## 9. Unresolved Business Decisions and Blockers

| DEC | Area | Observed impact | Classification for affected features |
|---|---|---|---|
| DEC-001 | Launch country/tax/legal | Tax, invoices, compliance, privacy | Blocked pending decision |
| DEC-002 | Marketplace model | Vendor onboarding/approval rules | Blocked |
| DEC-003 | Product types | Catalog, inventory, fulfilment, tax | Blocked |
| DEC-004 | Payments/COD/settlement provider | Checkout, payments, refunds, webhooks | Blocked |
| DEC-005 | Shipping model/provider | Shipping, labels, tracking, returns logistics | Blocked |
| DEC-006 | Commission/settlement/reserve | Finance, payouts, disputes | Blocked |
| DEC-007 | Localization/currency/tax regions | Pricing/display/address formats | Blocked |
| DEC-008 | Volumes/SLO/capacity | NFR targets/load tests | Blocked |
| DEC-009 | Hosting/failover topology | Deployment/SLO | Blocked |
| DEC-010 | ORM selection | Already Prisma in codebase (practical direction) | Ready with documented assumption (Prisma already used; confirm formally) |
| DEC-011 | Support/warehouse/delivery/finance workspaces | Admin/operations decomposition | Partly resolved by G7; operations workspaces blocked |
| DEC-012 | Guest checkout | Cart/checkout identity | Resolved by G5 policy direction, eligibility details blocked |
| DEC-013 | Prisma vs TypeORM | Data access | Ready with documented assumption (Prisma in use) |
| DEC-014 | Realtime transport | Notifications/order status | Blocked pending decision |
| DEC-015 | Search engine/index | Catalog search | Blocked |
| DEC-016 | Optional feature scope | Mobile/B2B/loyalty/affiliate/multi-warehouse etc. | Partly resolved (G6 social sign-in) otherwise blocked |
| DEC-017 | Live chat/blog | Support/content scope | Blocked |
| DEC-018 | PCI responsibility boundary | Payment security/compliance | Blocked |
| DEC-019 | Load balancer/auto-scaling/failover | Production readiness | Blocked |
| DEC-020 | Numeric NFRs/retention/breakpoints | SLOs, retention jobs, tests | Partly resolved for auth (G4); rest blocked |
| DEC-021 | State machines | Orders/payments/refunds/returns/shipments/vendors/products | Blocked |
| DEC-022 | Duplicate listing/tax/commission/reconciliation rules | Catalog/finance behavior | Blocked |
| DEC-023 | Search quality targets | Search acceptance | Blocked |
| DEC-024 | Day-one mandatory subset | MVP scope | Blocked |

## 10. Missing Backend Functionality

- Complete customer commerce: addresses, catalogue, search, cart, checkout, orders, returns, wishlist/compare persistence.
- Complete vendor domain: KYC/review workflow, vendor profile/store, staff, products, inventory, fulfilment, settlements/reports.
- Complete admin domain: dashboard, customer/vendor management UI APIs, catalogue moderation, order/payment/return/dispute/fraud/support/settings management.
- Shared commerce services: product/variant model, pricing/promotions/tax engine, inventory reservations, order state machine, payment/webhook/reconciliation, shipping, refunds.
- Supporting: real notifications, BullMQ jobs, file/media storage, reporting/analytics, observability, OpenAPI generation artifact/CI.

## 11. Dependency Map

```mermaid
flowchart TD
  A[Foundation: config/env/logging/health/test env] --> B[Identity/RBAC hardening]
  B --> C[Customer profile/addresses/consent]
  B --> D[Vendor onboarding/KYC review]
  C --> E[Catalog/Product/Media]
  D --> E
  E --> F[Inventory/Warehouse/Reservations]
  E --> G[Pricing/Promotions/Tax]
  F --> H[Cart/Checkout Quote]
  G --> H
  H --> I[Orders/State Machine]
  I --> J[Payments/Webhooks/Reconciliation]
  I --> K[Shipping/Fulfilment]
  J --> L[Refunds/Returns/Disputes]
  K --> L
  I --> M[Notifications/Jobs]
  J --> M
  K --> M
  L --> M
  M --> N[Admin Ops/Reporting/Observability]
```

**Critical path:** Foundation -> Identity/RBAC -> Catalog -> Inventory/Pricing -> Cart/Checkout -> Orders -> Payments/Shipping -> Returns/Refunds.
**Parallelizable after foundations:** media service, notification adapter, observability, admin read models, reporting skeletons (with mock/empty data constraints).

## 12. Security and Production-Readiness Gaps

- No CORS allowlist enforcement in `main.ts` (helmet/cookies configured; CORS not explicitly set).
- Notification service stubbed; email/SMS provider integration pending.
- No background job retry/DLQ/idempotency framework.
- No rate-limit coverage audit per endpoint; global/per-route policies incomplete.
- Audit log retention/purge/legal hold unimplemented.
- No object storage malware scanning/signed URL policy.
- No secrets manager/key rotation runbook in code.
- Health readiness is basic; no migration/version checks.
- No CI/CD workflows, security scanning, dependency audit gate, or SAST/DAST evidence.
- Test env isolation improved in worktree but not validated; prior integration run blocked by DB credentials/port conflict.
- RolesGuard behavior may return false instead of explicit 403 in some paths (review needed).

## 13. Documentation Conflict Note

- Requested outputs: `docs/audits/OVERALL-BACKEND-CONSOLIDATED-AUDIT.md` and `docs/roadmap/OVERALL-BACKEND-IMPLEMENTATION-ROADMAP.md`. Both **did not exist** before this audit; created now. No duplicate equivalent found.
- Existing related docs: `docs/audits/COMPLETE-PROJECT-AUDIT.md`, auth/admin audits, requirements/architecture docs - these remain authoritative/historical as applicable; this report is a backend consolidated snapshot dated 2026-12-03.

## 14. Audit Completion Status

- **Audit completed:** Yes (read-only, evidence-based).
- **Not executed:** integration/unit/build/test commands, DB migrations, destructive tests, external provider checks.
- **Preserved:** all pre-existing uncommitted changes; no stage/commit/push; no app source/schema/migrations/env modified by this audit except new documentation files created.


## 15. S0/S1 Verification Update (2026-12-04)

### Environment actions (safe)
- Applied Docker Postgres host binding change in `infrastructure/docker/docker-compose.yml`: `127.0.0.1:5433:5432` (Postgres only). Redis unchanged.
- Command: `docker compose -p docker -f infrastructure/docker/docker-compose.yml up -d --force-recreate tradeorbit-postgres`
- Result: only `tradeorbit-postgres` recreated; `tradeorbit-redis` remained running. Windows PostgreSQL 18 not stopped.

### DB/Redis verification
- Container: `tradeorbit-postgres` Up healthy, `127.0.0.1:5433->5432/tcp`, image `postgres:16-alpine`.
- Volume preserved: mount `docker_postgres-data` -> `/var/lib/postgresql/data` (same named volume).
- Host-side Postgres auth/connectivity (psql, port 5433): `current_database()=tradeorbit_test`, `current_user=tradeorbit`.
- Prisma connectivity (TEST_DATABASE_URL -> 127.0.0.1:5433/tradeorbit_test): OK (`db=tradeorbit_test, usr=tradeorbit`).
- Redis test DB: `PING=PONG`, client DB index `15` when using `TEST_REDIS_URL=redis://:local-dev-password@127.0.0.1:6379/15`.
- Guard checks (no destructive reset executed):
  - `assertIsolatedRedisDatabase` rejected DB 0: "Refusing test reset: Redis DB index 0 is not allowed for integration tests."
  - `assertIsolatedTestDatabase` rejected DB `tradeorbit`: "Refusing test reset: expected database "tradeorbit_test" but connected to "tradeorbit"."

### Actual test results (executed)
All commands run with:
`TEST_DATABASE_URL=postgresql://tradeorbit:local-dev-password@127.0.0.1:5433/tradeorbit_test?schema=public`
`TEST_REDIS_URL=redis://:local-dev-password@127.0.0.1:6379/15`

| Command (Jest runTestsByPath) | Suites | Tests total | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|---:|
| `test/customer-profile.integration.spec.ts` | 1 | 4 | 4 | 0 | 0 |
| `test/auth.integration.spec.ts test/authorization.integration.spec.ts` | 2 | 15 | 15 | 0 | 0 |
| `test/mfa.integration.spec.ts` | 1 | 13 | 13 | 0 | 0 |
| `test/cookie-config.spec.ts test/protected-endpoints.spec.ts` | 2 | 19 | 19 | 0 | 0 |
| **Total executed** | **6** | **51** | **51** | **0** | **0** |

### S0/S1 status
- **S0 baseline verification:** Completed for targeted baseline (Docker Postgres port conflict resolved; test DB/Redis isolation verified; customer-profile + auth/session regression executed).
- **S1 verification evidence:** Existing auth/RBAC/session/MFA/customer-profile targeted tests pass in isolated env. Broader S1 hardening items remain (CORS allowlist, RolesGuard consistency review, endpoint rate-limit audit, provider integration, observability).
- **Update (2026-12-04):** `apps/api/test/setup-env.ts` default DB URL aligned to `127.0.0.1:5433/tradeorbit_test`; Redis default remains DB 15. The same 6 specs (51 tests) passed with no manual TEST_DATABASE_URL/TEST_REDIS_URL. Guard checks still reject Redis DB 0 and non-tradeorbit_test DB.
- **Remaining blockers:** broader commerce domains still blocked by DEC decisions per roadmap; S2 not started.

### Safety/quality confirmations
- No destructive operations against development data. No `docker compose down -v`. Windows PG18 untouched.
- No tests weakened.
- New handwritten codebase functions in this task: **0** (compose config + docs updates only). Function-comment audit count: **0/0/0** (total/documented/undocumented) for this task.
- Existing uncommitted changes preserved; nothing staged/committed/pushed.
