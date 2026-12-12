# Vendor Dashboard Implementation Report (Phase 3)

Date: 2026-12-12
Scope: Vendor-scoped dashboard backend (real metrics from existing schema only). No frontend wiring added.

## 1. What was inspected
- Existing vendor foundation: `apps/api/src/vendor/vendor.controller.ts`, `vendor.module.ts`, `vendor-access.service.ts`, `vendor-profile.service.ts`.
- Existing patterns: `apps/api/src/admin/admin.service.ts` (dashboard/related vendor queries, P2021-safe handling), `apps/api/src/orders/orders.service.ts`.
- Prisma schema: `Vendor`, `Product` (vendorId/status/availability), `Order`/`OrderItem` (items->product.vendorId), enums.
- Vendor web dashboard: `apps/vendor-web/app/(portal)/dashboard/page.tsx` uses `components/dashboard/DashboardPreview.tsx` + `lib/vendor-store.tsx` sample snapshot (no real API/auth wiring).

## 2. APIs implemented
All endpoints require authenticated session + MFA (global guards) + vendor context (`VendorContextGuard`) + permission `vendor.profile.read` (existing; no new permission codes invented).

- `GET /api/v1/vendor/dashboard/overview`
- `GET /api/v1/vendor/dashboard/products`
- `GET /api/v1/vendor/dashboard/orders`
- `GET /api/v1/vendor/dashboard/activity?page=&pageSize=` (paginated)

Files:
- `apps/api/src/vendor/vendor-dashboard.service.ts`
- `apps/api/src/vendor/dto/vendor-dashboard-overview.dto.ts`
- `apps/api/src/vendor/dto/vendor-dashboard-products.dto.ts`
- `apps/api/src/vendor/dto/vendor-dashboard-orders.dto.ts`
- `apps/api/src/vendor/dto/vendor-dashboard-activity.dto.ts`
- `apps/api/src/vendor/vendor.controller.ts`
- `apps/api/src/vendor/vendor.module.ts`

## 3. Metrics (exact definitions / sources)

### Product metrics (supported)
Source: `Product` table, scoped by `vendorId = validatedVendorContext.vendorId`.
- `totalProducts` = `count(Product where vendorId)`
- `activeProducts` = `count(Product where vendorId AND status='PUBLISHED')`
- `draftProducts` = `count(Product where vendorId AND status='DRAFT')`
- `outOfStockProducts` = `count(Product where vendorId AND (status='OUT_OF_STOCK' OR availability='OUT_OF_STOCK'))`

### Order metrics (supported, vendor-scoped by owned items)
Source: `Order`/`OrderItem`/`Product` relation. Vendor scope filter: `items.some.product.vendorId = validatedVendorContext.vendorId`.
- `totalOrders` = count of orders containing at least one item for vendor
- `pendingPaymentOrders` = same + `status='PENDING_PAYMENT'`
- `confirmedOrders` = same + `status='CONFIRMED'`
- `cancelledOrExpiredOrders` = same + `status in ('CANCELLED','EXPIRED')`

### Recent order activity (supported)
Source: paginated `Order` rows matching vendor scope, ordered by `placedAt desc, id desc`.
- Loads only vendor-owned items (`items where product.vendorId = vendorId`) for each order.
- Returns safe fields only: `orderId/orderNumber/status/paymentStatus/currency/vendorItemCount/vendorSubtotalAmount/placedAt`.
- `vendorItemCount` = sum of vendor-owned item quantities.
- `vendorSubtotalAmount` = sum of vendor-owned item `lineTotal` (Decimal-safe server calc). No customer PII, no other-vendor item data.

### Explicitly unavailable (not invented)
- `revenue`, `commissions/earnings/settlements/payouts` marked `available:false` with note (no approved ledger/settlement model).

## 4. Missing-table / zero handling
- `P2021` (missing table/relation in env) is caught and returns `available:false`, `note`, and `null`/empty values.
- Real successful query returning 0 is returned as `available:true`, numeric `0` (distinguishable from unavailable).
- Test DB currently lacks Product/Order tables; dashboard endpoints therefore return unavailable-safe responses (verified by tests and expected Prisma P2021 logs).

## 5. Security
- Vendor identity only from validated `CurrentVendor` context (`VendorContextGuard` + `VendorAccessService`); no client vendorId used for authorization.
- All Prisma queries scoped by `vendorId`/`items.some.product.vendorId`.
- Cross-vendor selector attempts denied by existing vendor context guard (`AUTHZ_FORBIDDEN`).
- Safe DTOs only; no customer personal info in dashboard activity.
- Activity endpoint paginated (`page>=1`, `pageSize 1..50`).

## 6. Performance notes
- Uses Prisma aggregate/count queries (`count`) and paginated `findMany` with `select` only.
- No N+1 per metric: counts run in `$transaction` batches; activity loads one page with filtered nested item select.
- No Redis caching added (invalidation requirements not defined).

## 7. Tests (sequential --runInBand)
Added `apps/api/test/vendor-dashboard.integration.spec.ts`:
- unauthenticated denied
- customer denied
- pending/rejected vendor context denied
- approved vendor gets vendor-scoped responses
- missing Product/Order tables handled as unavailable (not fake zero) for overview/products/orders/activity
- cross-vendor selector denied
- missing permission denied

Executed:
- `cd apps/api && npm run typecheck` — PASS
- `cd apps/api && npm run build` — PASS
- `cd apps/api && npm run test -- --runInBand test/vendor-dashboard.integration.spec.ts` — PASS (4/4; expected P2021 logs from missing Product/Order tables)
- `cd apps/api && npm run test -- --runInBand test/vendor-profile.integration.spec.ts` — PASS (7/7, regression)
- `cd apps/api && npm run test -- --runInBand test/vendor-authorization.integration.spec.ts` — PASS (8/8, regression)
- `cd apps/vendor-web && npm run typecheck` — PASS
- `cd apps/vendor-web && npm run build` — PASS

Not executed (environment/data limitation):
- Real non-zero product/order count assertions against actual Product/Order tables (tables missing in local test DB). Service logic is implemented for real data and will return real counts when tables exist.

## 8. Frontend integration requirements (not implemented)
`apps/vendor-web/app/(portal)/dashboard/page.tsx` currently renders static sample `DashboardPreview` backed by `lib/vendor-store.tsx` sample data. No auth/API client.

To integrate safely:
1. Add real vendor-web auth/session flow (cookie + CSRF) first; no auth bypass.
2. Add API client methods for `/api/v1/vendor/dashboard/overview|products|orders|activity`.
3. Replace sample metrics/orders/attention with backend DTOs; render unavailable states when `available:false`.
4. Do not show revenue/commission/payout metrics as real values (backend marks unavailable).
5. Handle 401/403/MFA-required states via existing auth flow.

## 9. Permission decision / blockers
- Missing dedicated dashboard permission (`vendor.dashboard.read`) not added (per instruction). Endpoints use existing `vendor.profile.read`.
- Vendor-web has no authenticated API wiring; dashboard UI remains sample-only.
- Local test DB missing Product/Order tables; only unavailable-path integration verified.
- No migrations/DB reset/destructive Redis/seed execution performed.

## 10. Safety
- No commits/pushes.
- No migrations, no DB reset, no destructive Redis commands.
- No invented business rules or financial metrics.
- Dirty/untracked files preserved.
