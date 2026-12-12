# Vendor Portal Completion Plan (MVP)

Date: 2026-12-12
Status: In-progress (not complete). This plan reflects actual repo inspection + work done in this session.

## Constraints / safety
- No migrations/seeds/DB modifications/Redis resets performed.
- No commits/push. Dirty/untracked files preserved.
- No credentials/MFA secrets invented or stored.

## Phase 0 — Audit summary (actual)

| Module | Existing | Missing | DB/models | Backend | Frontend | Security/tests |
|---|---|---|---|---|---|---|
| Auth/session/MFA/CSRF | Real backend auth (`/api/v1/auth/login|me|csrf|logout|mfa/*`), cookie session, CSRF guard, MFA guards; vendor-web now has real auth provider/login/MFA/logout/guard | Stable browser bootstrap under API-unavailable; authenticated browser E2E with approved creds | User/Session/MfaEnrollment etc exist | Exists | Partially integrated (notifications/profile guarded) | Needs reliable Playwright; API tests exist for auth/notifications/authz |
| Dashboard | Backend endpoints exist: `/api/v1/vendor/dashboard/overview|products|orders|activity` (real DB, vendor-scoped) | Wire vendor-web dashboard UI to real APIs; remove sample metrics | Product/Order/OrderItem exist | Exists | Sample UI only | Add API+UI tests |
| Products | Prisma Product/ProductImage/Category/Brand exist; public catalog endpoints exist | Vendor-owned product CRUD/list/filter APIs + vendor-web UI | Models exist; need vendor ownership rules/DTOs | Missing vendor product management API | Sample UI | Ownership/permission/validation/audit tests required |
| Inventory | Product.stockQuantity + InventoryReservation model exist | Vendor inventory API/UI; safe stock update with reservation awareness; no ledger model | No inventory history/ledger model | Missing | Sample UI | Concurrency/ownership/negative-stock tests |
| Orders | Order/OrderItem/InventoryReservation exist; customer order endpoints exist | Vendor-scoped order list/detail/actions per approved rules | Models exist; no explicit vendor-fulfilment state model beyond order status | Missing vendor order API | Sample UI | Cross-vendor isolation + status-transition tests |
| Fulfilment/Shipping | Order/OrderItem/InventoryReservation only | Approved fulfilment/shipment models/workflows unclear | **Missing shipment/fulfilment models** | Missing | Sample UI | BLOCKED pending schema/business decision |
| KYC/verification | VendorApplication/Vendor status exist; docs mention KYC | Document model/upload/storage/review workflow | **No KYC document model/storage** | Missing | Sample UI | BLOCKED pending design/approved storage |
| Staff management | Role/Permission/UserRole/vendor role assignments exist | Vendor staff list/invite/role assign/revoke APIs + UI | Models exist | Missing | Sample UI | Must prevent admin-role grant/self-privilege escalation |
| Finance/settlements | No settlement/commission/payout ledger models found | Read-only views only if real data exists | **Missing** | Missing | Sample UI | BLOCKED (no fabricated balances) |
| Notifications | Real backend vendor notifications (list/unread/read/read-all), dedupe, vendor-scoped; vendor-web bell+history wired to real API | More business events (limited), browser E2E with auth | Notification model exists | Exists | Integrated | API negative-security tests added/passing |

## Blockers / decisions required
- Fulfilment/shipment schema & status transitions (no model). 
- KYC document storage/model + admin review workflow (no model/storage). 
- Finance ledger/commission/settlement model (absent; cannot show real balances). 
- Approved local vendor test account + MFA code for authenticated Playwright.
- Playwright workspace install/lockfile update: `pnpm-lock.yaml` already dirty; installing deps will change lockfile (needs careful/approved handling).

## Priority execution (remaining)
1. Stabilize auth bootstrap + Playwright (in progress).
2. Wire dashboard to real APIs.
3. Vendor product management (API + UI + tests) using existing Product schema.
4. Inventory (stock/reservations) using existing models.
5. Vendor orders (list/detail/allowed actions) using existing models.
6. Fulfilment/KYC/Staff/Finance: only where schema/rules already support; otherwise design proposal.
