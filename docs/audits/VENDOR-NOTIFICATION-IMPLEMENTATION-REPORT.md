# Vendor Notification Implementation Report

Date: 2026-12-12
Scope: Phase 1 deep audit + Phase 2 architecture proposal + safe frontend/API-client groundwork (no fake live integration).

## 1. Existing notification infrastructure

### Backend
- **In-app notification persistence/API:** none.
- **Email service exists:** `apps/api/src/common/services/notification.service.ts` (`NotificationService`, SMTP/Mailpit-capable).
  - Used by auth/verification flows: verification email, password reset email; SMS OTP stub.
  - Configured via `config/configuration.ts` and `.env.example` (`EMAIL_PROVIDER`, SMTP host/port/secure/from).
- **Queue/worker/event bus:** no Bull/BullMQ, no domain event emitter/outbox. Only `orders/order-expiry.service.ts` interval worker (Redis lock + idempotent DB updates).
- **Redis:** available for sessions/rate-limits/locks.
- **Audit events (real, reusable as notification sources):**
  - `VENDOR_APPLICATION_SUBMITTED` (`AuthService.registerVendorApplication`)
  - `ADMIN_VENDOR_APPROVED` / `ADMIN_VENDOR_REJECTED` (`AdminService`)
  - `VENDOR_PROFILE_UPDATED` (`VendorProfileService`)

### Vendor web
- Notification UI existed as sample-only:
  - `app/(portal)/notifications/page.tsx`
  - `components/notifications/NotificationList.tsx`
  - bell in `components/portal/VendorPortalHeader.tsx`
  - local sample state in `lib/vendor-store.tsx` / `lib/vendor-sample-data.ts`

### Admin web
- No notification center; only generic alert/toast-like UI states unrelated to vendor notifications.

## 2. Missing infrastructure (blocking)
- Prisma model/table for notifications (and migration approval).
- Vendor notification service/controller/DTO/module endpoints.
- Domain event dispatch/outbox/dedupe persistence.
- Vendor-web authenticated API/session wiring (login currently placeholder/no real auth context).
- Vendor business email templates/events (approve/reject/order/product/KYC/payout) not implemented.

## 3. APIs implemented
- **None (backend).** Blocked because no notification persistence model exists and migration requires approval.
- Proposed (not implemented): `GET /api/v1/vendor/notifications`, `GET /api/v1/vendor/notifications/unread-count`, `PATCH /api/v1/vendor/notifications/:id/read`, `PATCH /api/v1/vendor/notifications/read-all`.

## 4. Frontend components integrated
Updated vendor-web to a real-API-ready notification center (no mock data in connected components; no auth bypass):

- `apps/vendor-web/lib/vendor-notifications-api.ts` - real API client functions (`GET /notifications`, `GET /notifications/unread-count`, `PATCH /:id/read`, `POST/PATCH read-all` path shape handling TBD by backend), safe error parsing.
- `apps/vendor-web/components/notifications/NotificationCenter.tsx` - full page UI with loading/empty/error/retry, mark one read, mark all read, pagination/load more, deep-link button.
- `apps/vendor-web/components/notifications/NotificationBell.tsx` - header bell with unread-count fetch, dropdown preview, mark-read action, refresh/retry, link to full history.
- `apps/vendor-web/app/(portal)/notifications/page.tsx` - now renders real `NotificationCenter`.
- `apps/vendor-web/components/portal/VendorPortalHeader.tsx` - now uses real `NotificationBell`.
- `apps/vendor-web/components/portal/SampleDataNotice.tsx` - removed "notifications are sample" wording.

Not removed (still used by other sample portal areas): sample notification data in `vendor-sample-data.ts` / `vendor-store.tsx` for legacy sample widgets not yet migrated. The notification page and header bell no longer use them.

## 5. Business events connected
- **None connected to notification persistence/delivery** (no notification model/service).
- Real candidate events identified (existing only): vendor application approved/rejected, vendor profile updated.

## 6. Email support
- Existing SMTP/Mailpit support reused only by auth flows already.
- No new vendor notification emails sent.
- No external email sending in tests.

## 7. Tests
- No new notification integration tests added because backend notification APIs/model do not exist.
- Existing tests not rerun in this notification audit-only/documentation/UI-groundwork pass (no backend logic changed).

## 8. Migration / approval requirements
- Approve notification schema + migration (see `docs/architecture/VENDOR-NOTIFICATION-ARCHITECTURE.md`).
- Approve permission code (`vendor.notifications.read/manage` or reuse existing read permission).
- Approve email trigger policy/templates.
- Apply migration only after approval (no migration executed).

## 9. Remaining blockers
- Cannot implement complete backend notification center end-to-end without approved DB model/migration.
- Vendor-web cannot complete real authenticated integration without real vendor auth/session/CSRF bootstrap (login is placeholder).
- Event bus/outbox absent; dedupe requires DB uniqueness or outbox design.
- Order/product/KYC/settlement notifications not supportable until those workflows/models exist.
