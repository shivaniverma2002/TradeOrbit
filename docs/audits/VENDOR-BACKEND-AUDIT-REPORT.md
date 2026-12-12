# Vendor Backend Audit Report

Date: 2026-12-12
Scope: Backend audit only (`apps/api`) for Vendor domain readiness.
Constraint: No application source code modified. No migrations/resets. No destructive Redis operations. No permission/security rule changes. No tests run.

## 1. Existing vendor APIs

### 1.1 Public vendor application API

| Method | Path (actual) | Controller | Guards / access | Purpose (simple English) | Main service method |
|---|---|---|---|---|---|
| POST | `/api/v1/vendor/applications` | `apps/api/src/vendor/vendor-application.controller.ts` -> `VendorApplicationController.apply()` | `@Public()` (no session auth required). Global security stack still applies except public routes skip auth/permission checks by guard design; CSRF guard skips non-cookie/public as configured by guard metadata. DTO validation applies. | Lets a person submit a vendor application. It creates the owner account/application records and starts email verification; it does **not** grant vendor access. | `AuthService.registerVendorApplication()` |

Notes:
- The controller is thin. It only accepts the request body and calls `AuthService`.
- There is no other vendor-facing controller (no `/vendor/me`, no vendor products/orders/dashboard/finance endpoints).

### 1.2 Admin APIs that manage/view vendors

All are in `apps/api/src/admin/admin.controller.ts` (`AdminController`, base `/api/v1/admin`).
Class-level access: `@UseGuards(ThrottlerGuard)` + `@Permissions('admin.users.read')`.
Global guards (from `SecurityModule`) also enforce session auth, CSRF for unsafe methods, MFA, roles/permissions, step-up where declared.

| Method | Path (actual) | Access | Purpose (simple English) |
|---|---|---|---|
| GET | `/api/v1/admin/vendors` | `admin.users.read` + authenticated admin session + MFA satisfied | Lists vendors for admin review with pagination/search/status filter. |
| GET | `/api/v1/admin/vendors/:id` | `admin.users.read` | Shows one vendor's details (owner info, status, latest application). |
| GET | `/api/v1/admin/vendors/:id/products` | `admin.users.read` | Lists products for a vendor (admin view). Returns safe "unavailable" response when Product table is missing (P2021). |
| GET | `/api/v1/admin/vendors/:id/orders` | `admin.users.read` | Lists orders that contain that vendor's products (admin view). Returns safe "unavailable" response when Order/Product tables are missing (P2021). |
| POST | `/api/v1/admin/vendors/:id/approve` | `admin.vendors.approve` + `@RequireStepUp()` + CSRF | Approves a vendor application after sensitive-action re-authentication (step-up). |
| POST | `/api/v1/admin/vendors/:id/reject` | `admin.vendors.approve` + `@RequireStepUp()` + CSRF | Rejects a vendor application after step-up. |

## 2. Existing vendor services

### 2.1 `VendorApplicationController` (`apps/api/src/vendor/vendor-application.controller.ts`)
- Purpose: HTTP entry point for public vendor application submission.
- Why it exists: keeps vendor-application route separate from `/auth` routes while reusing existing auth/business logic.
- What it does not do: no validation logic, no DB logic, no approval logic, no ownership checks.

### 2.2 `AuthService.registerVendorApplication()` (`apps/api/src/auth/auth.service.ts`)
- Purpose: core business logic for vendor application registration.
- Simple flow:
  1. Validates/normalizes email and applies vendor-application rate limits (email hourly/daily + IP burst/daily) before expensive work.
  2. Checks consent is accepted.
  3. Loads `CUSTOMER` and `VENDOR_OWNER` roles (fails if missing).
  4. Creates records in one DB transaction: `User` (PENDING_VERIFICATION, password hashed), customer role (ACTIVE), vendor-owner role (PENDING, scope `PENDING_VENDOR_OWNER`), consent record, email verification token, `Vendor` (DRAFT), `VendorApplication` (SUBMITTED), then updates the pending vendor-owner role with real `vendorId/scopeKey`.
  5. Sends verification email.
  6. Writes audit log `VENDOR_APPLICATION_SUBMITTED`.
  7. Returns `{ applicationId, userId, status: 'SUBMITTED' }`.
- Important security/quality behaviors:
  - Password is hashed (`crypto.hashPassword`).
  - Email verification token is random and stored as hash.
  - Rate limiting uses normalized email hash and request IP hash (no raw email/IP in Redis keys).
  - Duplicate email is mapped to conflict (`AUTH_DUPLICATE_EMAIL`) via Prisma unique constraint handling.
  - Audit metadata records delivery/provider flags, not secrets.

### 2.3 `AdminService` vendor methods (`apps/api/src/admin/admin.service.ts`)
- Purpose: admin-side vendor management/read models.

- `listVendors(query)`
  - Purpose: paginated vendor list for admins.
  - Behavior: supports `page/pageSize/search/status`; searches business name/owner email/name and UUID id/ownerUserId; returns safe owner contact fields only.

- `getVendor(vendorId)`
  - Purpose: admin detail view for one vendor.
  - Behavior: loads vendor + owner basic fields + owner role codes + latest vendor application; 404 if missing.

- `getVendorProducts(vendorId, query)`
  - Purpose: admin view of products belonging to vendor.
  - Behavior: confirms vendor exists, paginates products by `vendorId`; returns explicit `available:false` on Prisma P2021 (missing table) instead of crashing.

- `getVendorOrders(vendorId, query)`
  - Purpose: admin view of orders containing vendor products.
  - Behavior: confirms vendor exists, queries orders where `items.some.product.vendorId = vendorId`; returns `available:false` on P2021.

- `approveVendor(actor, vendorId, reason)`
  - Purpose: approve vendor onboarding.
  - Behavior: requires non-empty reason; validates vendor exists and status is `SUBMITTED` or `DRAFT`; requires owner not deleted, owner email verified, owner ACTIVE; ensures `VENDOR_OWNER` role exists and is VENDOR-scoped; transaction updates vendor to APPROVED, updates submitted applications to APPROVED, creates/activates vendor-scoped owner UserRole (`VENDOR:<vendorId>`), bumps owner `roleVersion`, writes audit `ADMIN_VENDOR_APPROVED`; then revokes owner sessions.

- `rejectVendor(actor, vendorId, reason)`
  - Purpose: reject vendor onboarding.
  - Behavior: requires reason; allows only `SUBMITTED` or `DRAFT`; transaction sets vendor REJECTED, marks submitted applications REJECTED, revokes pending/active vendor-owner role for that vendor, bumps role version, audits `ADMIN_VENDOR_REJECTED`; revokes owner sessions.

### 2.4 `IdentityService` (`apps/api/src/identity/identity.service.ts`)
- Purpose: computes the effective identity used by auth guards and permission checks.
- Important vendor-related behavior:
  - Loads active, non-expired user role assignments with role permissions and vendor.
  - For VENDOR-scope roles, only accepts assignment when `vendorId` exists, vendor status is `APPROVED`, and (if a vendor filter is passed) vendor matches.
  - Builds `roleCodes`, `permissions`, `vendorIds` (approved vendor scopes only).
  - Computes `mfaRequired` from role MFA policy (VENDOR_OWNER is configured REQUIRED in seed).
  - Exposes `hasPermission(userId, permission, vendorId?)` and `canManageVendor(userId, vendorId)`.
- Why this matters: this is the core building block for future vendor ownership authorization, but it is not currently used by any vendor-facing business API.

### 2.5 Auth/session/guard services used by vendor flows
- `SessionAuthGuard`: resolves session cookie, loads effective identity, blocks suspended/rejected/terminated users, revokes sessions when needed, invalidates stale roleVersion sessions, attaches `request.auth` principal (including `vendorIds`).
- `MfaGuard`: blocks privileged/MFA-required sessions until MFA satisfied (except endpoints explicitly marked for enrollment).
- `PermissionsGuard`: enforces required permissions; `SUPER_ADMIN` bypass.
- `RolesGuard`: role checks (not used by vendor endpoints currently).
- `StepUpGuard`: enforces recent step-up for sensitive actions (`AUTH_STEP_UP_REQUIRED` when missing/expired).
- `CsrfGuard`: requires `x-csrf-token` for unsafe methods using session-bound CSRF hash.
- `SessionService`: session create/resolve/revoke/step-up marker storage.
- `AuditService` (used by auth/admin): writes audit records.

## 3. Existing Prisma models and relationships

### 3.1 Vendor-related models (present)

`Vendor` (`apps/api/prisma/schema.prisma`)
- Fields: `id`, `ownerUserId` (unique), `businessName`, `status` (`VendorStatus`, default DRAFT), `approvedAt`, timestamps.
- Relations: owner `User` (1:1 by unique ownerUserId), `userRoles[]`, `products[]`.
- Meaning: the vendor account/entity.

`VendorApplication`
- Fields: `id`, `applicantUserId`, `businessName`, `status` (default SUBMITTED), `submittedAt`, `reviewedAt`, `reviewerUserId`, `metadata`, timestamps.
- Relations: applicant `User`, reviewer `User?`.
- Meaning: onboarding/review record for a vendor application.

`VendorStatus` enum
- Values: `DRAFT`, `SUBMITTED`, `APPROVED`, `REJECTED`, `SUSPENDED`.
- Note: enum exists, but not all transitions/endpoints are implemented.

`UserRole` (vendor scoping)
- Fields include `vendorId?`, `scopeKey` default `GLOBAL`, `status`, `grantedByUserId`, expiry/revocation.
- Unique: `(userId, roleId, scopeKey)`.
- Relation to `Vendor?`.
- Meaning: role assignment that can be global or vendor-scoped.

`Role` / `Permission` / `RolePermission`
- Support global/vendor role scopes (`RoleScope.VENDOR`) and permission codes.

### 3.2 Related business models (present)

`Product`
- Has `vendorId?` and relation `vendor Vendor?`.
- Also has status/stock/price/category/brand/images.
- Meaning: catalog item can be linked to a vendor.

`Order` / `OrderItem`
- `Order` has customer `userId`, address, totals, payment/status, no `vendorId`.
- `OrderItem` has `productId`, snapshot title/slug/price/qty/line total, no `vendorId`.
- Vendor linkage is indirect (`OrderItem -> Product.vendorId`).

`InventoryReservation`
- Has `orderId`, `productId`, quantity, status (`ACTIVE/RELEASED/CONSUMED/EXPIRED`), expiry.
- No `vendorId`, but product relation exists.

`Category`, `Brand`, `ProductImage`
- Support catalog structure referenced by products.

`AuditLog`, `Session`, `MfaEnrollment`, etc.
- Support security/audit flows used by vendor onboarding/admin approval.

### 3.3 Models/relationships missing (important for requested vendor scope)

No Prisma models found for:
- Vendor KYC documents / document verification records / document expiry tracking.
- Vendor bank details / tax details (or tokenized bank reference record).
- Vendor business profile details beyond `businessName` (logo/banner/policies/hours/contact/storefront settings).
- Vendor staff invitation records.
- Vendor payout/settlement/commission/ledger/withdrawal records.
- Vendor fulfilment unit / shipment / tracking / return / dispute entities.
- Vendor-scoped order state (accept/reject/processing/dispatch per vendor).

## 4. Implemented functionality

### A. Vendor registration and onboarding
Implemented (partial):
- Public vendor application submission endpoint exists (`POST /api/v1/vendor/applications`).
- Creates owner user + vendor + vendor application in one transaction.
- Sets owner account to `PENDING_VERIFICATION` and sends email verification token.
- Assigns `CUSTOMER` active role and `VENDOR_OWNER` pending role (vendor-scoped after vendor row is created).
- Basic validation: DTO validation + email normalization + consent required + business name required.
- Duplicate email prevention is enforced indirectly by unique email constraint and mapped to conflict response.
- Audit log written for submission.
- Admin can list/view/approve/reject applications/vendors.

Not fully implemented / gaps:
- No separate "application status" endpoint for applicant/vendor.
- No onboarding checklist/KYC/tax/bank/document upload flow.
- No explicit duplicate-application business rule beyond unique owner/email constraints.
- No reactivation/termination/suspension admin endpoints for vendors (enum supports SUSPENDED, but no API flow).
- Data model mismatch risk: on submission vendor is created as `DRAFT` while application is `SUBMITTED` (works with current approval rule, but state semantics are unclear).

### B. Vendor authentication and authorization
Implemented (foundation only):
- Vendor owner can authenticate through normal auth login (`/api/v1/auth/login`) once account is active/verified as per auth rules.
- VENDOR_OWNER/VENDOR_STAFF roles exist in seed with MFA required.
- Identity service computes vendor-scoped effective permissions and `vendorIds` for approved vendors.
- Global guards enforce session auth, CSRF, MFA, role/permission checks, and step-up.
- Admin vendor approval/rejection is permission- and step-up-protected.

Missing:
- No vendor-facing protected APIs/controllers.
- No vendor-scoped authorization guard/decorator/pattern applied to vendor domain endpoints (because endpoints do not exist).
- No vendor staff invite/management APIs.
- No explicit ownership enforcement for vendor resources at service/query level in vendor domain (no vendor services/endpoints to enforce on).
- No session revocation endpoint specific to vendor staff management.

### C. Vendor profile and KYC
Implemented:
- Minimal vendor record fields only (`businessName`, `status`, `approvedAt`, owner link).
- Admin can view vendor basic details.

Missing:
- No vendor profile API (`/vendor/me`, store profile update).
- No KYC document model/API.
- No document verification status model beyond vendor/application status.
- No bank/tax info models or protected reference submission APIs.
- No admin KYC verification integration.

### D. Vendor dashboard
Missing:
- No vendor dashboard API.
- No vendor metrics endpoints for orders/products/inventory/sales/earnings.
- Admin has vendor product/order lists only (admin perspective), not vendor dashboard.

### E. Vendor products and inventory
Implemented (platform-level, not vendor self-service):
- Product schema supports `vendorId`, status, SKU (`@unique`), stock quantity, images, category/brand.
- Catalog service exposes public published products only.
- Admin can list vendor products by `vendorId` (read-only).
- Inventory reservation model exists and is used by customer order checkout flow.

Missing:
- No vendor product create/edit/submit/moderation APIs.
- No vendor category/brand validation workflow for vendor submissions.
- No vendor image upload/management API.
- No vendor ownership checks for product CRUD (no CRUD endpoints).
- No vendor stock management endpoints.
- No inventory management endpoints for vendors (adjustments/transfers/warehouse flows).

### F. Vendor orders and fulfilment
Implemented (partial, indirect):
- Customer order creation/list/detail exists (customer-owned).
- Orders store order items with product snapshots; product links to vendor.
- Admin can list orders containing a vendor's products.

Missing:
- No vendor-scoped order listing/detail APIs.
- No vendor order accept/reject/processing/dispatch APIs.
- No shipment/tracking model or APIs.
- No cancellation/return handling for vendor fulfilment.
- No vendor fulfilment unit model; order is not split by vendor.

### G. Vendor finance
Missing:
- No payment records model.
- No commission calculation.
- No settlement/payout models.
- No financial reports for vendors.

## 5. Security gaps

### Confirmed/important gaps

1. **No vendor-facing authorization surface exists yet (high impact for future implementation)**
- There are no vendor-owned APIs, so ownership checks are not implemented. This is safe now (feature absent) but is a blocker: the next implementation must add vendor-scope checks (`request.auth.vendorIds` / `IdentityService.canManageVendor`) on every vendor resource query.

2. **Vendor application response exposes internal IDs**
- `registerVendorApplication()` returns `{ applicationId, userId, status }`. IDs are not secrets, but exposing `userId` publicly is unnecessary. Confirm whether public response should be minimal/generic.

3. **Vendor application creates a real user account directly (public endpoint)**
- This is likely intended, but it combines account creation + vendor application in one public flow. Controls exist (validation, hashing, rate limiting, audit, email verification), but review is needed for abuse/UX/security posture (enumeration behavior on duplicate email currently returns conflict 409).

4. **Duplicate-application prevention is only partial/implicit**
- Enforced by unique email (`User.emailNormalized`) and unique owner (`Vendor.ownerUserId`). There is no explicit rule for "same person/business already applied" beyond those constraints, and no idempotent application submission contract.

5. **Approval rule gaps (business-rule dependent)**
- Approve/reject only allowed for `DRAFT` or `SUBMITTED`. No support for `SUSPENDED` reactivation/termination flows required by docs.
- No KYC/bank/tax/document checks (because models do not exist).
- No commission/subscription/entitlement setup on approval.

6. **Admin vendor read endpoints use broad permission (`admin.users.read`)**
- Listing vendor details/products/orders is protected, but permission granularity is coarse. This may be acceptable now; confirm if a dedicated vendor-read permission is required.

7. **No vendor data minimization boundary for future vendor portal**
- Admin vendor detail returns owner contact/status/role codes (appropriate for admin). There is no vendor-safe DTO for vendor self-service; future endpoints must avoid exposing customer/admin/internal fields.

8. **No resource-level audit coverage for vendor-domain actions beyond apply/approve/reject**
- Current audits exist for submission and admin approve/reject. Future vendor product/order/finance/KYC actions will need audit logs.

### Areas that look good (existing patterns)

- Session auth + CSRF + MFA + permission + step-up guards are globally wired.
- Admin vendor approve/reject requires `admin.vendors.approve` and step-up.
- Step-up flow verifies password and TOTP and is session-bound.
- Vendor application rate limiting is present and avoids raw email/IP in Redis keys.
- Identity service only grants vendor-scope roles when vendor is approved.
- Admin vendor approve/reject revokes owner sessions and bumps roleVersion.
- Order/product admin vendor views use P2021-safe unavailable responses.

## 6. Missing tests

### Existing tests (vendor-related)
- `apps/api/test/admin-vendors.integration.spec.ts`
  - Covers admin vendor list pagination/search/filter.
  - Covers vendor detail and unavailable vendor products/orders responses (missing tables case).
  - Covers approve flow with step-up + permission; role activation; audit record.
  - Covers reject flow; invalid transition after reject; unauthorized (403) and MFA-required (403) access.
- `apps/api/test/vendor-application-rate-limit.spec.ts`
  - Covers vendor application rate-limit keying/order, missing-IP behavior, 429 mapping, no raw email/IP in keys.

### Missing test coverage (required by audit)

1. **Vendor ownership tests (missing)**
- No vendor-facing resource endpoints yet; therefore no tests proving vendor A cannot read/update vendor B resources.

2. **Cross-vendor access denial tests (missing)**
- Needed once vendor product/order/profile/finance endpoints exist (IDOR/cross-tenant checks).

3. **Vendor role permission tests (missing)**
- No tests for `VENDOR_OWNER`/`VENDOR_STAFF` allowed/denied actions on vendor APIs.
- No tests for `vendor.users.manage`, `vendor.profile.read` enforcement on real endpoints.

4. **Application lifecycle tests (missing/incomplete)**
- No integration test for public `POST /api/v1/vendor/applications` happy path.
- No test for duplicate email/application conflict behavior.
- No test for invalid consent/payload validation.
- No test for verification email side effects/audit outcome on real endpoint flow.
- No test for "DRAFT vendor + SUBMITTED application" state semantics.
- No tests for suspension/reactivation/termination (not implemented).

5. **Product ownership tests (missing)**
- No vendor product CRUD endpoints; no tests ensuring vendor can only manage own products.

6. **Inventory ownership tests (missing)**
- No vendor inventory endpoints; no tests for stock/reservation ownership constraints.

7. **Order ownership tests (missing)**
- No vendor order endpoints; no tests for vendor order visibility limited to own products/orders.
- No tests preventing vendor from accessing other vendors' order items/shipments.

8. **Authentication and MFA tests for vendor users (missing)**
- No integration test that an approved `VENDOR_OWNER` can log in but is MFA-gated appropriately by role policy.
- No test for pending/unapproved vendor owner access boundaries.
- No test for vendor staff login/MFA/permission boundaries.

### Test execution caution (per instruction)
- Existing integration tests share DB/Redis test environment patterns. Do not run concurrently when they share a database; use sequential `--runInBand` when running integration suites.

## 7. Unresolved business decisions

1. **Vendor application state model mismatch**
- Should a newly submitted vendor start as `Vendor=DRAFT` + `VendorApplication=SUBMITTED` (current code) or should vendor also be `SUBMITTED`? Current approval accepts either DRAFT/SUBMITTED.

2. **Public application API response contract**
- Should public response expose `userId`/`applicationId`, or return a generic/minimal response? Current response exposes both.

3. **Duplicate application/registration behavior**
- If email already exists, API currently returns conflict (409). Is this acceptable for anti-enumeration/product requirements? (Customer register was changed to generic 202 in prior phases; vendor application differs.)

4. **Vendor approval eligibility rules**
- Current minimum checks: reason, status SUBMITTED/DRAFT, owner not deleted, email verified, owner ACTIVE. Missing required business checks from docs: KYC, tax, bank verification, document expiry, compliance checks, commission/subscription setup.

5. **Vendor lifecycle transitions**
- Docs mention approve/reject/suspend/reactivate/terminate. Only approve/reject endpoints exist. Allowed transitions and side effects are undefined.

6. **Vendor staff model and permissions**
- `VENDOR_STAFF` role exists in seed, but no invite/create/disable/list APIs, no scoped permission assignment UX/API, and no activity-history model.

7. **Vendor ownership boundary for orders**
- Orders are customer-owned and not split by vendor. How should vendor order visibility work (by order item/product vendorId only, or via vendor fulfilment units/shipments)? Vendor fulfilment/accept/reject/dispatch requires a data model decision.

8. **Product moderation and vendor product lifecycle**
- Product statuses exist in schema, but no vendor/admin product moderation endpoints or transition rules implementation.

9. **Inventory/warehouse scope**
- Schema has single product `stockQuantity` and reservations; no warehouse/location/transfer model. Multi-warehouse/vendor-central inventory rules remain unresolved.

10. **Finance/compliance rules**
- Commission formulas, payout approval flow, settlement cycle, refund/return liabilities, tax calculation, and ledger model are not defined in schema/code.

11. **Vendor profile/KYC data model**
- Need approved schema/fields for store profile, KYC documents, tax IDs, bank references (tokenized), document expiry, verification statuses.

12. **Permission naming/granularity**
- Admin vendor endpoints currently use `admin.users.read`/`admin.vendors.approve`. Need decision whether vendor listing/detail should use dedicated `admin.vendors.read/manage` permissions.

## 8. Recommended implementation order

1. **Confirm business rules and schema first (no-code decision pass)**
   - Confirm vendor application state model, approval lifecycle, vendor profile/KYC/bank/tax fields, order split/fulfilment model, and finance/commission/payout rules.
   - Produce/approve migration plan before coding.

2. **Stabilize vendor onboarding foundation (smallest safe backend slice)**
   - Add/confirm vendor application status API contract (applicant-safe DTO, anti-enumeration).
   - Align vendor/application statuses and duplicate-application rules.
   - Add integration tests for public application submit/validation/conflict/verification flow.

3. **Introduce vendor domain module boundaries**
   - Create dedicated vendor services (e.g., vendor-profile, vendor-products, vendor-orders, vendor-finance) instead of expanding `AuthService`.
   - Add vendor-scoped auth helpers/guards using `request.auth.vendorIds` and `IdentityService.canManageVendor()`.

4. **Vendor profile + KYC (after schema approval)**
   - Implement models/migrations for profile/KYC/bank/tax docs (tokenized/sensitive handling).
   - Add vendor self endpoints and admin review endpoints with DTO minimization, audits, and step-up for sensitive changes.

5. **Vendor product management**
   - Add vendor product CRUD/submit APIs with strict ownership (`vendorId` from authenticated vendor scope, never client-trusted).
   - Enforce status transitions, SKU uniqueness, category/brand validation, and moderation workflow.

6. **Vendor inventory management**
   - Add vendor stock operations on top of existing product/reservation model; keep transactional updates to prevent oversell.
   - Defer multi-warehouse until model decision exists.

7. **Vendor orders/fulfilment**
   - Define vendor-visible order projection (or fulfilment-unit model) and implement read-only vendor order list/detail first.
   - Then add stateful fulfilment actions with explicit transition rules, idempotency, audits.

8. **Finance/settlement (last, decision-heavy)**
   - Implement ledger/payment/commission/payout models only after business rules are approved.
   - Use immutable ledger entries and idempotent financial operations.

9. **Testing and hardening for every slice**
   - Add integration tests for ownership/cross-vendor denial, role permissions, MFA/auth, lifecycle transitions, and invalid/malicious input.
   - Run integration suites sequentially (`--runInBand`) when sharing DB.

## Evidence (files inspected)

- `apps/api/src/vendor/vendor-application.controller.ts`
- `apps/api/src/vendor/vendor.module.ts`
- `apps/api/src/auth/auth.controller.ts`
- `apps/api/src/auth/auth.service.ts`
- `apps/api/src/auth/dto/vendor-application.dto.ts`
- `apps/api/src/auth/interfaces/auth-principal.ts`
- `apps/api/src/identity/identity.service.ts`
- `apps/api/src/common/guards/session-auth.guard.ts`
- `apps/api/src/common/guards/csrf.guard.ts`
- `apps/api/src/common/guards/mfa.guard.ts`
- `apps/api/src/common/guards/permissions.guard.ts`
- `apps/api/src/common/guards/roles.guard.ts`
- `apps/api/src/common/guards/step-up.guard.ts`
- `apps/api/src/common/security.module.ts`
- `apps/api/src/admin/admin.controller.ts`
- `apps/api/src/admin/admin.service.ts`
- `apps/api/src/admin/dto/admin-vendor-*.dto.ts`
- `apps/api/src/orders/orders.controller.ts`
- `apps/api/src/orders/orders.service.ts`
- `apps/api/src/catalog/catalog.service.ts`
- `apps/api/src/app.module.ts`
- `apps/api/src/main.ts`
- `apps/api/prisma/schema.prisma`
- `apps/api/prisma/seed.mjs`
- `apps/api/test/admin-vendors.integration.spec.ts`
- `apps/api/test/vendor-application-rate-limit.spec.ts`
- `docs/requirements/BUSINESS-RULES.md`
- `docs/architecture/API-DESIGN.md`
- `docs/architecture/SYSTEM-ARCHITECTURE.md`
- `docs/architecture/SECURITY-ARCHITECTURE.md`
