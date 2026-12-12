# Vendor Authorization Implementation Report (Phase 1)

Date: 2026-12-12
Scope: Vendor Portal authentication/authorization foundation only (`apps/api`). No unrelated product/order/inventory/finance features added.

## 1. Existing mechanisms reused
- Session/auth identity: `SessionAuthGuard` + `SessionService` + `IdentityService` (existing). No new auth system.
- Global security guards: `SessionAuthGuard`, `CsrfGuard`, `MfaGuard`, `RolesGuard`, `PermissionsGuard`, `StepUpGuard` (`apps/api/src/common/security.module.ts`).
- Existing RBAC model/data: `Role`, `Permission`, `UserRole` (vendorId/scopeKey/status/expiry), `Vendor` status; `@Permissions()` / permission codes.
- Existing vendor domain pieces: `VendorModule` + `VendorApplicationController` + `AuthService.registerVendorApplication()`; admin vendor approval/rejection flows.
- Existing test harness/safety: `apps/api/test/helpers.ts` isolated Postgres test DB (`tradeorbit_test`) + Redis DB15 on 6380, `resetState()` guard checks, sequential `--runInBand`.

## 2. New APIs and files
- `GET /api/v1/vendor/me` (protected): returns safe current vendor context.
- `apps/api/src/vendor/vendor.controller.ts` - vendor foundation controller (`/vendor/me`, requires `vendor.profile.read`, uses vendor context guard).
- `apps/api/src/vendor/vendor-access.service.ts` - reusable vendor identity/context resolution + DB validation.
- `apps/api/src/vendor/guards/vendor-context.guard.ts` - reusable guard that resolves/attaches validated vendor context.
- `apps/api/src/vendor/decorators/current-vendor.decorator.ts` - controller param decorator for validated vendor context.
- `apps/api/src/vendor/dto/vendor-current-context.dto.ts` - safe response DTO (no secrets/customer PII).
- `apps/api/src/vendor/vendor.module.ts` - wired controller/providers/exports.
- `apps/api/test/vendor-authorization.integration.spec.ts` - integration tests.
- `docs/architecture/VENDOR-AUTHORIZATION-ARCHITECTURE.md` - architecture doc.
- `docs/audits/VENDOR-AUTHORIZATION-IMPLEMENTATION-REPORT.md` - this report.

No migrations. No seed changes. No Redis/DB destructive commands.

## 3. Vendor identity resolution behavior
`VendorAccessService.resolveCurrentVendorContext(principal, requestedVendorId?)`:
- Requires authenticated principal.
- Candidate vendor: explicit `requestedVendorId` (route/query selector only) or sole `principal.vendorIds` entry.
- Fails closed when no vendor context or multiple vendor IDs with no explicit selector (no new role-selection mechanism invented).
- Rejects if candidate not in `principal.vendorIds` (effective approved vendor scopes).
- DB re-checks active/non-expired VENDOR-scope role assignment for same user+vendor; requires role active and vendor exists + `APPROVED`.
- Rejects pending/rejected/suspended/not-approved vendor, missing/revoked/inactive/pending role assignment, or invalid scope.
- Returns safe summary only: vendorId, businessName, status, approvedAt, ownerUserId, isOwner, roleCodes, permissions.

## 4. Permission decisions
Reused existing permission code:
- `vendor.profile.read` for `GET /api/v1/vendor/me` (already in seed and VENDOR_OWNER/VENDOR_STAFF).

Missing permissions (not invented/seeded; approval required before model/seed change):
- `vendor.dashboard.read` (dashboard)
- `vendor.profile.update` (vendor profile update; distinct from global `profile.update`)
- `vendor.staff.read` (staff read; manage exists as `vendor.users.manage`)
- `vendor.products.read`, `vendor.products.manage`
- `vendor.inventory.read`, `vendor.inventory.manage`
- `vendor.orders.read`, `vendor.orders.manage`

## 5. Cross-vendor security tests
`apps/api/test/vendor-authorization.integration.spec.ts` covers:
- unauthenticated request denied (`401 AUTH_SESSION_INVALID`)
- customer account denied (`403 AUTHZ_FORBIDDEN`)
- pending vendor denied; rejected vendor denied
- approved vendor owner allowed; safe DTO returned (no password/session/MFA secret fields)
- vendor without required permission denied (`403 AUTHZ_FORBIDDEN`) after MFA
- Vendor A cannot access Vendor B context (`?vendorId=` selector, denied)
- revoked vendor role denied; pending/non-active role denied
- MFA restrictions preserved (`403 AUTH_MFA_REQUIRED` before MFA satisfaction)
- CSRF enforced on state-changing request (existing step-up POST without CSRF token -> `403 AUTH_CSRF_INVALID`) as foundation proof (no vendor state-changing endpoint added in Phase 1)

## 6. Exact test/typecheck/build results
- `cd apps/api && npm run typecheck` (after fix) — PASS
- `cd apps/api && npm run build` — PASS
- `cd apps/api && npm run test -- --runInBand test/vendor-authorization.integration.spec.ts` — PASS (1 suite, 8 tests)
- `cd apps/api && npm run test -- --runInBand test/authorization.integration.spec.ts` — PASS (1 suite, 7 tests)
- `cd apps/api && npm run test -- --runInBand test/admin-vendors.integration.spec.ts` — PASS (1 suite, 4 tests; expected P2021 logs because Product/Order tables missing in test DB; endpoint returns safe unavailable responses)
- `cd apps/api && npm run test -- --runInBand test/vendor-application-rate-limit.spec.ts` — PASS (1 suite, 4 tests)

## 7. Remaining blockers / notes
- No vendor state-changing endpoint exists yet; CSRF was verified via existing protected state-changing endpoint (`/api/v1/auth/step-up`) with valid vendor session. Add CSRF-negative/positive tests when first vendor mutation endpoint is introduced.
- Missing vendor permission codes (dashboard/profile update/staff read/products/inventory/orders) require approval before seed/model updates.
- Multi-vendor active context selection is intentionally fail-closed when ambiguous; no existing role-selection mechanism was found/invented.
- Business-rule gaps remain (from audit): vendor lifecycle beyond approve/reject, KYC/bank/tax/profile schema, order fulfilment split, finance/settlement models.
- Dirty/untracked pre-existing workspace files were preserved (including existing admin-web dirty files; vendor changes are limited to listed files).
