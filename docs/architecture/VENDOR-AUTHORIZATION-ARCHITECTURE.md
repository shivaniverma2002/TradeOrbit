# Vendor Authorization Architecture (Phase 1)

## Scope
Vendor Portal authentication/authorization foundation plus minimal vendor profile management. This includes reusable vendor-context resolution and protected endpoints: `GET /api/v1/vendor/me`, `GET /api/v1/vendor/profile`, `GET /api/v1/vendor/profile/completion`, `PATCH /api/v1/vendor/profile`. It does not add KYC, bank/tax verification, or vendor product/order/inventory/finance business APIs.

## Existing mechanisms reused (no parallel auth system)
- **Session auth**: `SessionAuthGuard` (`apps/api/src/common/guards/session-auth.guard.ts`) resolves `tradeorbit_session` cookie via `SessionService`, loads effective identity via `IdentityService`, enforces account status/role-version invalidation, and attaches `request.auth` (`AuthPrincipal`).
- **Global security stack**: `SecurityModule` (`apps/api/src/common/security.module.ts`) applies `SessionAuthGuard`, `CsrfGuard`, `MfaGuard`, `RolesGuard`, `PermissionsGuard`, `StepUpGuard` globally.
- **CSRF**: `CsrfGuard` validates `x-csrf-token` against session-bound CSRF hash for unsafe methods.
- **MFA**: `MfaGuard` blocks MFA-required principals until MFA is satisfied (except explicit enrollment routes).
- **RBAC**: `PermissionsGuard` / `RolesGuard` enforce decorator metadata; `SUPER_ADMIN` bypass is existing behavior.
- **Identity model**: `IdentityService.getEffectiveIdentity()` computes effective role codes, permissions, and `vendorIds` from active, non-expired, approved vendor-scope assignments.
- **Data model**: existing `User`, `Role`, `UserRole` (`vendorId`, `scopeKey`, status/expiry), `Vendor` (`status`, `ownerUserId`) Prisma models.
- **Existing permissions/seed**: reused `vendor.profile.read`; added `vendor.profile.manage` (approved) in `apps/api/prisma/seed.mjs` for VENDOR_OWNER only; VENDOR_STAFF keeps read-only vendor profile access.

## Authentication flow (request lifecycle, simple English)
1. **Request enters API** with Nest global prefix `/api/v1`.
2. **SessionAuthGuard** runs first (global): reads session cookie, resolves session, loads effective identity, rejects missing/invalid/expired/revoked/stale-role session, blocks suspended/rejected/terminated users, and puts safe auth info on `request.auth`.
3. **CsrfGuard** runs: allows safe methods; for unsafe methods requires valid `x-csrf-token` tied to the session.
4. **MfaGuard** runs: if role/policy requires MFA and session has not completed MFA, request is denied (`AUTH_MFA_REQUIRED`).
5. **RolesGuard / PermissionsGuard** run: endpoint metadata (`@Roles`, `@Permissions`) is checked against `request.auth`.
6. **StepUpGuard** runs: sensitive endpoints marked `@RequireStepUp()` require recent step-up.
7. **VendorContextGuard** (endpoint/module-level opt-in) runs for vendor endpoints: resolves and validates vendor context, attaches `request.vendorContext`.
8. **Controller/service** executes using validated `request.auth` and `request.vendorContext`; response DTO returns safe fields only.

## Vendor identity resolution
Implemented by `VendorAccessService.resolveCurrentVendorContext()` (`apps/api/src/vendor/vendor-access.service.ts`).

Inputs:
- `principal` (`request.auth`, already authenticated by guards)
- optional `requestedVendorId` (route/query selector only)

Resolution rules:
- Requires authenticated principal.
- Candidate vendor is: explicit `requestedVendorId` if provided; otherwise the only `principal.vendorIds` entry.
- If no candidate or multiple vendor IDs with no explicit selector: deny (fail closed; no guessing). This does **not** invent role-selection UX/session mechanism.
- Candidate must be present in `principal.vendorIds` (effective approved vendor scopes).
- DB re-check: loads ACTIVE, non-expired, VENDOR-scope role assignments for `userId + vendorId` with active role and vendor row.
- Vendor must exist and be `APPROVED`. Pending/rejected/suspended vendors are denied.
- Assignment scope is validated (VENDOR role, same vendorId).
- Returns safe context: vendor id/name/status/approvedAt/ownerUserId/isOwner/roleCodes/permissions.

## Vendor-scoped role validation
- `IdentityService` includes a vendor role only when role scope is VENDOR, assignment has `vendorId`, vendor status is APPROVED, and (if filtering) IDs match.
- `VendorAccessService` performs a second DB-side check at request time for active/non-expired assignment and approved vendor status. This protects against revoked/inactive/pending assignments and stale assumptions.

## Permission enforcement
- Endpoint-level permissions use existing RBAC decorators.
- `GET /vendor/me`, `GET /vendor/profile`, `GET /vendor/profile/completion` require `vendor.profile.read`.
- `PATCH /vendor/profile` requires `vendor.profile.manage`.
- `PermissionsGuard` enforces permissions globally; `VendorContextGuard` adds tenant/vendor ownership/context validation (not a replacement for RBAC).

### Permission matrix (vendor profile)
- `vendor.profile.read` (existing) - vendor context/profile read/completion.
- `vendor.profile.manage` (added, approved) - vendor profile updates (allowed fields only).
- `vendor.users.manage` (existing) - vendor staff management (future).

Still missing (proposal only, no seed change made):
- `vendor.dashboard.read`, `vendor.staff.read`, `vendor.products.read/manage`, `vendor.inventory.read/manage`, `vendor.orders.read/manage`.

## Cross-vendor isolation
- No endpoint accepts vendorId as an authorization source of truth.
- `requestedVendorId` (if present in route/query) is only a selector and must pass `principal.vendorIds` + DB assignment + vendor approval checks.
- Vendor A requesting Vendor B context is denied (`AUTHZ_FORBIDDEN`).
- Future vendor data queries must also scope by validated `vendorContext.vendorId` (and ownership where applicable) at service/DB query level.

## Vendor profile APIs (Phase 2)
- `GET /api/v1/vendor/me` - safe current vendor context.
- `GET /api/v1/vendor/profile` - safe current vendor profile (schema-backed fields only).
- `GET /api/v1/vendor/profile/completion` - schema-backed completion; unimplemented KYC/bank/storefront areas marked `NOT_IMPLEMENTED`.
- `PATCH /api/v1/vendor/profile` - updates allowed fields only (`businessName` currently). Requires `vendor.profile.manage`; CSRF enforced by global guard; DTO whitelist rejects unknown/admin-controlled/KYC fields; vendorId derived from validated context; audit recorded (`VENDOR_PROFILE_UPDATED`).

## Security guarantees / limits
- No password hashes, session secrets, MFA secrets, or customer PII are returned by vendor DTOs.
- No new auth system, no MFA/CSRF/RBAC bypass.
- Vendor profile updates are limited to schema-backed whitelist fields; admin-controlled/KYC fields are rejected.
- Profile update audit metadata stores safe changed-field info only (no secrets/tokens/documents/PAN).
- Multi-vendor active session selection is not implemented (no existing mechanism found); service fails closed when ambiguous.
