# Vendor Profile Implementation Report (Phase 2)

Date: 2026-12-12
Scope: Vendor Profile Management (backend foundation) in `apps/api`. No frontend changes.

## 1. Existing mechanisms reused
- Vendor auth/context foundation from Phase 1: `VendorAccessService`, `VendorContextGuard`, `CurrentVendor` decorator, `VendorController` (`/vendor/me`).
- Global security guards: session auth, CSRF, MFA, roles/permissions, step-up (`SecurityModule`).
- Existing RBAC permission: `vendor.profile.read` (seeded; reused for read endpoints).
- Existing Prisma `Vendor` model and `AuditService`.
- Existing integration test harness/safety (`test/helpers.ts` isolated test DB/Redis guards; sequential `--runInBand`).

## 2. Inspected model/business constraints (actual schema)
`Vendor` model (`apps/api/prisma/schema.prisma`) fields:
- `id`, `ownerUserId`, `businessName`, `status`, `approvedAt`, `createdAt`, `updatedAt`

No schema fields exist for storefront logo/banner/description/policies/hours/contact, KYC documents, bank/tax details. Therefore profile completion is calculated only from schema-backed fields and marks unimplemented areas as `NOT_IMPLEMENTED`.

## 3. Endpoints implemented
- `GET /api/v1/vendor/profile` (implemented)
  - Auth: authenticated session + MFA satisfied (global) + vendor context guard + `vendor.profile.read`.
  - Returns safe vendor profile DTO for the **current validated vendor context** only.
- `GET /api/v1/vendor/profile/completion` (implemented)
  - Same protections as above.
  - Returns schema-backed completion summary; does not invent KYC/bank/storefront requirements.
- `PATCH /api/v1/vendor/profile` (**NOT exposed**)
  - Blocked by permission rule: no approved existing vendor profile update/manage permission exists in seed. No permission codes were invented and no seed was modified.

## 4. DTOs / validation
- `VendorProfileDto` (`apps/api/src/vendor/dto/vendor-profile.dto.ts`): safe read response.
- `UpdateVendorProfileDto` (`apps/api/src/vendor/dto/update-vendor-profile.dto.ts`): whitelisted `businessName` only (`@IsString`, trimmed, min 2, max 160). Present for safe draft service method; no PATCH endpoint exposed.
- `VendorProfileCompletionDto` / item DTO (`apps/api/src/vendor/dto/vendor-profile-completion.dto.ts`): explicit status enum `COMPLETE|INCOMPLETE|NOT_IMPLEMENTED`.

Service update safety (draft method, not routed): whitelists Prisma update `data` to `businessName` only; never updates status/approvedAt/ownerUserId/roles/verification.

## 5. Permission decision (blocking)
- Reads use existing `vendor.profile.read` (approved/existing).
- Updates require approved existing permission per instructions. **Missing:** `vendor.profile.manage` (or `vendor.profile.update`).
- Proposal (not implemented): add `vendor.profile.update` or `vendor.profile.manage` in seed/permission matrix after approval; then expose `PATCH /api/v1/vendor/profile` with that permission + CSRF + MFA + vendor context + audit.
- No seed/permission model changes made.

## 6. Security controls
- Vendor identity always derived from `VendorContextGuard` + `VendorAccessService` (validated session identity + DB role/vendor checks).
- No `vendorId` accepted as authorization source. Client `vendorId` selector (if present) is only checked against validated context and denied for cross-vendor access.
- Pending/rejected/non-approved vendors denied by context guard/service.
- No admin-controlled fields exposed for update.
- No secrets/session/MFA/password/customer PII in DTOs.
- CSRF/MFA/RBAC remain enforced by global guards.
- Audit method exists in service for profile update (`VENDOR_PROFILE_UPDATED`) but cannot be end-to-end tested because PATCH endpoint is intentionally not exposed without approved permission.

## 7. Tests (sequential, --runInBand)
Added: `apps/api/test/vendor-profile.integration.spec.ts`
- approved vendor can read own profile
- completion is schema-backed and marks KYC as `NOT_IMPLEMENTED`
- unauthenticated denied
- customer denied
- pending/rejected vendor context denied
- cross-vendor access denied via `vendorId` selector
- missing permission denied

Not executed/blocked by design:
- "Approved vendor can update allowed fields" (PATCH not exposed; missing approved update permission)
- "Invalid DTO data rejected" for PATCH (no endpoint)
- "Unauthorized fields cannot be changed" via PATCH (no endpoint)
- "Audit event recorded for profile updates" (no endpoint)

## 8. Exact verification results
- `cd apps/api && npm run typecheck` — PASS
- `cd apps/api && npm run build` — PASS
- `cd apps/api && npm run test -- --runInBand test/vendor-profile.integration.spec.ts` — PASS (1 suite, 5 tests)
- `cd apps/api && npm run test -- --runInBand test/vendor-authorization.integration.spec.ts` — PASS (1 suite, 8 tests)

## 9. Frontend integration assessment (vendor-web, no frontend changes made)
Inspected:
- `apps/vendor-web/app/(portal)/store/profile/page.tsx` - renders local sample profile form only.
- `apps/vendor-web/components/store/StoreProfileForm.tsx` - local state + `useVendorStore()`; no API calls; saves to local preview only.
- `apps/vendor-web/components/store/StoreOverviewCards.tsx` and store pages (`/store`, `/store/policies`, `/store/hours`, `/store/bank-reference`) - sample/local UI.

Could consume new backend now (after auth/session integration exists in vendor-web):
- Store/profile summary cards could read `GET /api/v1/vendor/profile` and `GET /api/v1/vendor/profile/completion`.

Blocked / not ready:
- Profile edit save cannot use backend PATCH yet (no approved update permission / endpoint not exposed).
- Most displayed fields in `StoreProfileForm` (slug, description, support email/phone, logo/banner, policies/hours/bank) have no backend schema/endpoints; wiring them now would invent business/API contracts.

## 10. Remaining blockers
1. Approval needed for vendor profile update permission (`vendor.profile.manage` or `vendor.profile.update`) before exposing PATCH.
2. Schema/business decisions needed for storefront profile fields, KYC, bank/tax, contact/policies/hours before expanding profile API.
3. Vendor-web has no real authenticated API client/session flow for these endpoints yet.
