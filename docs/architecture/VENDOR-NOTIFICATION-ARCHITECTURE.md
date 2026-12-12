# Vendor Notification Architecture

Date: 2026-12-12
Status: Proposed (audit + implementation plan). No DB migration executed.

## 1. Existing infrastructure (found)

### In-app notifications
- **None.** No `Notification`/`Alert` Prisma model, no notification table, no notification controller/service/module, no unread/read persistence.
- Prisma schema (`apps/api/prisma/schema.prisma`) has no notification-related fields.

### Email / outbound notifications
- `apps/api/src/common/services/notification.service.ts` (`NotificationService`) exists.
  - Supports SMTP email delivery (Mailpit-compatible local SMTP) when `EMAIL_PROVIDER=smtp`.
  - Methods: `sendVerificationEmail`, `sendPasswordResetEmail`, `sendPhoneOtp` (SMS stub/not configured).
  - Safe behavior: no token/message-content logging; returns delivery result (`provider_not_configured` / `provider_integration_pending` / `delivery_failed` / delivered).
- Wired globally via `CoreModule` (`apps/api/src/common/core.module.ts`).
- Config in `apps/api/src/config/configuration.ts`: `EMAIL_PROVIDER`, `SMTP_HOST/PORT/SECURE`, `SMTP_FROM`, `EMAIL_FROM_NAME`, `WEB_BASE_URL`.
- `.env.example` includes Mailpit SMTP defaults/placeholders; docker-compose for Mailpit not present in repo root (but config supports local Mailpit).

### Queues / workers / events
- No Bull/BullMQ queue, no Nest event emitter, no outbox table.
- Only background worker: `apps/api/src/orders/order-expiry.service.ts` (interval + Redis lock + idempotent DB updates).
- Redis is used for sessions/rate limits/locks; no notification queue.

### Existing vendor-related business events (real)
- `VENDOR_APPLICATION_SUBMITTED` audit (`AuthService.registerVendorApplication`).
- `ADMIN_VENDOR_APPROVED` audit + session revocation (`AdminService.approveVendor`).
- `ADMIN_VENDOR_REJECTED` audit + session revocation (`AdminService.rejectVendor`).
- `VENDOR_PROFILE_UPDATED` audit (`VendorProfileService.updateProfile`).

### Frontend (vendor-web)
- Sample-only notifications: `apps/vendor-web/lib/vendor-sample-data.ts`, `lib/vendor-store.tsx` (local read state), `components/notifications/NotificationList.tsx`, bell link in `components/portal/VendorPortalHeader.tsx`, page `app/(portal)/notifications/page.tsx`.
- No real notification API client/auth wiring.

## 2. Gaps (blocking complete implementation)
1. **No persistence model** for in-app notifications (required for list/unread-count/read/read-all, multi-user vendor staff visibility, dedupe).
2. **No vendor notification API** endpoints.
3. **No event/dispatch pipeline** for domain notifications (only audit logs and direct email in auth flows).
4. **No vendor-web auth/API session wiring** (login is placeholder) so real protected calls cannot be end-to-end authenticated yet.
5. **No email templates/events for vendor business notifications** (only verification/reset/phone OTP stub).

## 3. Proposed schema (requires approval before migration)

```prisma
enum VendorNotificationType {
  VENDOR_APPLICATION_APPROVED
  VENDOR_APPLICATION_REJECTED
  VENDOR_PROFILE_UPDATED
  // Add only when underlying workflow exists (order/product/KYC/payout/etc.)
}

enum NotificationSeverity {
  INFO
  SUCCESS
  WARNING
  CRITICAL
}

model VendorNotification {
  id          String                 @id @default(uuid()) @db.Uuid
  vendorId    String                 @db.Uuid
  type        VendorNotificationType
  severity    NotificationSeverity   @default(INFO)
  title       String
  body        String
  href        String?                // vendor-portal relative path only
  dedupeKey   String?                // prevents duplicates on retries
  metadata    Json?                  // safe non-PII metadata only
  createdAt   DateTime               @default(now())
  readAt      DateTime?              // null = unread (per notification record)
  readByUserId String?               @db.Uuid

  vendor      Vendor                 @relation(fields: [vendorId], references: [id], onDelete: Cascade)
  readByUser  User?                  @relation(fields: [readByUserId], references: [id], onDelete: SetNull)

  @@index([vendorId, createdAt])
  @@index([vendorId, readAt, createdAt])
  @@unique([vendorId, dedupeKey]) // only when dedupeKey is set (Postgres allows multiple NULLs)
}
```

### Design notes
- **Ownership:** every row has `vendorId`; all queries filter by `vendorId` from validated `VendorContext`.
- **Recipient visibility:** vendor-owner and vendor-staff users with vendor access can see notifications for that vendor (same vendor scope). If per-user read state is required later, add `VendorNotificationReceipt` join table.
- **Dedupe:** `dedupeKey` (e.g. `vendor:<id>:application:approved:<applicationId>`) unique per vendor for retry-safe creation.
- **Safe content:** no passwords/tokens/KYC docs/PAN/customer secrets; metadata JSON must be redacted/minimal.
- **Retention:** add cleanup job later (policy decision required).

## 4. Proposed migration plan (approval required)
1. Approve schema and enum names.
2. Create Prisma migration: `npx prisma migrate dev --name add_vendor_notifications` (DEV ONLY after approval).
3. Generate client: `npx prisma generate`.
4. Do **not** run on prod without reviewed deploy migration (`prisma migrate deploy`).
5. No data reset; additive table/index/enum only.

## 5. Proposed APIs (after schema exists)
- `GET /api/v1/vendor/notifications?page=&pageSize=` - list vendor-scoped notifications (newest first). Requires auth+MFA+vendor context+`vendor.profile.read` (or dedicated `vendor.notifications.read` after approval).
- `GET /api/v1/vendor/notifications/unread-count` - `{ unreadCount }`.
- `PATCH /api/v1/vendor/notifications/:id/read` - mark one read (ownership checked by vendorId+id). CSRF required.
- `PATCH /api/v1/vendor/notifications/read-all` - mark all unread for vendor. CSRF required.

Security rules:
- VendorContextGuard required; vendorId from context only.
- No frontend vendorId accepted.
- 404/403 for cross-vendor access (do not leak existence).
- Pagination max cap; safe DTOs only.

## 6. Event catalogue (supported now vs future)

| Event | Current source exists | Notification support now | Notes |
|---|---|---|---|
| Vendor application approved | Yes (`AdminService.approveVendor`) | Can emit after schema | Dedupe by vendor+application/status. Recipient: vendor owner/staff. Email possible via existing NotificationService (needs template/method). |
| Vendor application rejected | Yes (`AdminService.rejectVendor`) | Can emit after schema | Same as above. |
| Vendor profile updated | Yes (`VendorProfileService.updateProfile`) | Can emit after schema | Low-risk in-app notification; avoid noisy duplicates. |
| Vendor application submitted | Yes | Internal/admin only; not vendor-facing needed | Applicant has no active vendor portal access yet. |
| New vendor order / order status changes | Order model exists partially; no vendor order workflow | Not implemented | Do not invent; current order flow is customer checkout, no vendor fulfillment transitions. |
| Product approved/rejected | No workflow in backend | Not implemented | No moderation endpoints/state machine. |
| Inventory stock warnings | No threshold model/job | Not implemented | No threshold config; do not invent thresholds. |
| KYC submitted/approved/rejected | No KYC model/workflow | Not implemented | Excluded by rules. |
| Vendor account status changes | Admin approve/reject exists; suspend/reactivate/terminate not implemented | Partial later | Only approved/rejected currently real. |
| Settlement/payout updates | No finance models | Not implemented | No settlement/payout records. |

## 7. Delivery lifecycle (proposed)
1. Business action succeeds (DB transaction).
2. Create `VendorNotification` with dedupeKey (same transaction where safe).
3. Optional email dispatch after commit using existing `NotificationService` (best effort; failure logged/audited, no token leakage). No external emails in tests.
4. Vendor web polls/fetches list + unread count; mark read/read-all via PATCH.

## 8. Frontend integration status (this phase)
- Vendor-web will be updated to use real API-shaped client/components and graceful states.
- Real end-to-end requires: approved migration + backend endpoints + vendor-web auth/session wiring.

## 9. Security / privacy
- No PII/secrets/KYC docs/tokens in notifications.
- Vendor ownership enforced server-side.
- CSRF for PATCH.
- Audit sensitive admin/vendor actions already exists; notification creation can also be audited.

## 10. Approval required
- Approve Prisma schema addition and migration name/timing.
- Approve notification permission code if separating from `vendor.profile.read` (proposed: `vendor.notifications.read/manage`).
- Approve email templates/event triggers before sending vendor business emails.
