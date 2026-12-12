# Vendor Portal Implementation Report

Date: 2026-12-12
Status: PARTIAL (MVP not complete)

## Implemented and tested (this session)
- RBAC dev-data repair (tradeorbit): inserted missing permissions `vendor.notifications.read`, `vendor.profile.manage` and required role_permission mappings for SUPER_ADMIN/VENDOR_OWNER/VENDOR_STAFF only (idempotent, tx). Backup created before change. (DB change was explicitly requested earlier; no migrations/seeds/Redis.)
- Vendor notifications security tests (`apps/api/test/vendor-notifications.integration.spec.ts`): added unauthenticated 401, missing-permission 403, cross-vendor read/mark-read isolation, client-vendorId not trusted. PASS.
- Admin dashboard integration test expectation fixed to match migrated schema (real zero counts when tables exist; preserved P2021 unavailable mock case). PASS.
- Vendor-web real notification integration: bell/history use real APIs; CSRF+session auth client; sample notification workflow removed from active bell/history.
- Vendor-web auth bootstrap hardening: 8s request timeout; 12s bootstrap guard; request-generation+unmount guard to prevent stale overwrite; network error != unauthenticated; retryable error UI. Playwright smoke spec hardened.
- Playwright config added for vendor-web (real Chromium path, no reuseExistingServer by default).

## Implemented but NOT browser-verified / still failing
- Chromium smoke (`e2e/vendor-smoke.spec.ts`) latest run: **1 passed, 4 failed, 1 skipped**. Failures: invalid-login no alert shown; protected routes still stuck on "Checking vendor session..." (despite fix+rebuild). Needs fresh-server/served-bundle diagnosis; do not claim fixed.
- Authenticated MFA/notification browser flows: BLOCKED (no approved local vendor creds/MFA code).

## Not implemented (blocked or pending)
- Dashboard wired to real vendor dashboard APIs (backend endpoints exist).
- Vendor product management (CRUD/list/filter/images/category/pricing/status/publish) with ownership enforcement.
- Inventory management (real stock/reservation-safe updates).
- Vendor order management (list/detail/accept-reject/process/history) per approved rules.
- Fulfilment/shipping workflows (missing shipment/fulfilment schema/business-confirmed model).
- KYC document submission/verification (missing KYC doc model/storage; admin-only verification required).
- Vendor staff management.
- Finance/settlements (no ledger/commission/settlement models; cannot fabricate).

## Security
- Preserved MFA/CSRF/vendor context/permission guards. No client vendorId trusted. No secrets logged.

## Tests (actual)
- `apps/api` `vendor-notifications.integration.spec.ts` PASS (6 tests) after additions.
- `apps/api` `vendor-authorization.integration.spec.ts` PASS (8 tests).
- `apps/api` `admin-dashboard.integration.spec.ts` PASS (5 tests).
- `apps/api` 5-suite sequential run PASS (36 tests).
- `apps/api` typecheck/build PASS.
- `apps/vendor-web` typecheck/build PASS.
- Playwright chromium smoke: 1 pass / 4 fail / 1 skip (see report).

## Exact next steps
1. Diagnose why Playwright-served app still shows old loading behavior (confirm served JS contains guard; run with clean .next and no reused server; capture console/network).
2. Wire dashboard UI to existing `/api/v1/vendor/dashboard/*` + unread-count.
3. Implement vendor product APIs+UI on existing Product models with ownership tests.
4. Then inventory/orders/fulfilment (blocked where schema missing).
