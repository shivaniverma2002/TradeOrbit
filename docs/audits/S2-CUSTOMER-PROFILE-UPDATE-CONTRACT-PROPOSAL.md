# S2 Customer Profile Update Contract Proposal

**Status:** Proposal only — NOT approved. No application code, Prisma schema, migration, or behavior changed.
**Date:** 2026-12-04
**Scope:** Proposed contract for `PATCH /api/v1/me` (FR-CUS-002 slice planning). Implementation is blocked pending explicit human approval.
**G1–G8:** Preserved. No decision invented or changed.

## 1. Sources inspected

- Requirements: `docs/requirements/SRS.md` (FR-CUS-001/002/003/008, DEC-020, G4/G6), `docs/requirements/BUSINESS-RULES.md` (BR-CUS-001..005), `docs/requirements/USER-STORIES.md` (US-CUST-002/003/008/015), `docs/requirements/ACCEPTANCE-CRITERIA.md` (AC-CUST-001..005, AC-PRIV-001).
- Architecture: `docs/architecture/API-DESIGN.md` (API-STD-001..005, envelope, `/api/v1/me` GET/PATCH, privacy endpoints), `docs/architecture/SECURITY-ARCHITECTURE.md` (SEC-AUTHZ-001/005, SEC-PRIV-001/003/004/006, SEC-PII, SEC-AUDIT), `docs/architecture/DATABASE-ERD.md` (conceptual User/ConsentRecord/DataSubjectRequest).
- Audit/roadmap: `docs/audits/OVERALL-BACKEND-CONSOLIDATED-AUDIT.md`, `docs/roadmap/OVERALL-BACKEND-IMPLEMENTATION-ROADMAP.md` (S2 partially implemented/blocked).
- Code/tests: `apps/api/src/customer-profile/*`, `apps/api/src/auth/auth.controller.ts`, `apps/api/src/auth/auth.service.ts`, `apps/api/src/auth/verification.service.ts`, `apps/api/src/common/guards/permissions.guard.ts`, `apps/api/src/common/services/audit.service.ts`, `apps/api/src/common/errors/error-codes.ts`, `apps/api/src/main.ts`, `apps/api/prisma/schema.prisma` (User, ConsentRecord), `apps/api/test/customer-profile.integration.spec.ts`.

## 2. Current implementation evidence

| Item | Evidence |
|---|---|
| `GET /api/v1/me` | Implemented, read-only. `@Permissions('profile.read')`, identity from `request.auth.userId` (session principal only). Returns `{profile, consents}` in standard envelope. (`customer-profile.controller.ts`, `customer-profile.service.ts`) |
| `GET /api/v1/auth/me` | Separate existing identity endpoint; unchanged. (`auth.controller.ts` line ~89) |
| `PATCH /api/v1/me` | **Not implemented**. No controller route/DTO/service method found. |
| Global validation | `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, forbidUnknownValues: true, transform: true })` in `main.ts` — supports DTO allowlisting/unknown-field rejection when DTO is used. |
| AuthZ pattern | `PermissionsGuard` requires all declared permissions; `SUPER_ADMIN` bypass exists by role code; missing principal denies. |
| Audit pattern | `AuditService.record()` stores actor/action/target/outcome/reason/metadata/correlation/IP/UA hashes; redacts secret-like keys. |
| Profile update permission | `profile.update` already exists in codebase usage (phone verification/MFA endpoints in `auth.controller.ts`). Reuse is a candidate, not a business-rule approval. |

## 3. Field-by-field table (User fields relevant to profile)

| Field | In Prisma User | Returned by GET /me | Candidate classification | Rationale / note |
|---|---:|---:|---|---|
| `id` | yes | yes | **Immutable** | Server identity key; never client-set. |
| `email` | yes | yes | **Immutable via this endpoint (proposed)** | Identity/verification field; BR-CUS-001 requires verification flows. Existing verification/reset flows exist; direct PATCH would bypass verification. |
| `emailNormalized` | yes | no | **Immutable/internal** | Derived server-side from email. |
| `phone` | yes | yes | **Undecided / blocked for direct PATCH** | Phone verification OTP flow already exists (`profile.update` + verification endpoints). Direct edit would bypass verification. Needs explicit contract. |
| `firstName` | yes | yes | **Editable candidate (approval required)** | Basic profile data; no verification/security side effect obvious. Not explicitly field-listed in SRS, but fits "profile". |
| `lastName` | yes | yes | **Editable candidate (approval required)** | Same as firstName. |
| `status` | yes | yes | **Immutable** | Account lifecycle/admin-controlled. |
| `emailVerifiedAt` | yes | yes | **Immutable** | Server-set by verification flow. |
| `phoneVerifiedAt` | yes | yes | **Immutable** | Server-set by verification flow. |
| `createdAt` | yes | yes | **Immutable** | System timestamp. |
| `updatedAt` | yes | yes | **Server-managed** | Prisma `@updatedAt`. |
| `passwordHash` | yes | no | **Never exposed/editable here** | Auth secret; password change uses dedicated endpoint. |
| `failedLoginCount` | yes | no | **Immutable/internal** | Auth security state. |
| `lockedUntil` | yes | no | **Immutable/internal** | Auth security state. |
| `mustChangePassword` | yes | no | **Immutable/internal** | Auth/admin security state. |
| `roleVersion` | yes | no | **Immutable/internal** | Authorization control. |
| `lastLoginAt` | yes | no | **Immutable/internal** | Server-authored. |
| `deletedAt` | yes | no | **Immutable/internal** | Lifecycle/retention controlled. |
| Preferences fields | no (none in schema) | no | **Blocked** | FR-CUS-002 mentions preferences but no schema/contract exists. |
| Account security settings | no dedicated model; auth fields exist | no | **Blocked / ambiguous** | Must not duplicate existing password/MFA/session flows. No contract. |
| Communication consent mutation | ConsentRecord exists | read-only list | **Blocked for this PATCH contract** | Requires consent workflow contract (purpose/channel/source/transition/audit). |

## 4. Proposed PATCH contract (smallest safe slice) — PROPOSAL ONLY

### 4.1 Endpoint

- `PATCH /api/v1/me`
- Auth: authenticated session required (SessionAuthGuard global behavior).
- Permission: `profile.update` (candidate; already used by existing auth-adjacent profile endpoints).
- CSRF: required for state-changing request (global CSRF guard behavior applies).
- Identity source: `request.auth.userId` only. No user ID in path/body/query.

### 4.2 Proposed request (slice 1 candidate — names only)

```json
{
  "firstName": "Jane",
  "lastName": "Doe"
}
```

Rules (proposed):
- Allowlist only approved fields; unknown fields rejected (`forbidNonWhitelisted`).
- At least one mutable field required (otherwise 400) — **needs approval**.
- No email/phone/password/status/role/verification/timestamp/id fields accepted.

### 4.3 Proposed response (200)

Reuse existing envelope and profile read shape where possible to minimize client drift:

```json
{
  "data": {
    "profile": {
      "id": "uuid",
      "email": "user@example.com",
      "phone": "+15550100999",
      "firstName": "Jane",
      "lastName": "Doe",
      "status": "ACTIVE",
      "emailVerifiedAt": "2026-01-01T00:00:00.000Z",
      "phoneVerifiedAt": null,
      "createdAt": "2026-01-01T00:00:00.000Z",
      "updatedAt": "2026-12-04T00:00:00.000Z"
    },
    "consents": []
  },
  "meta": { "requestId": "...", "timestamp": "..." }
}
```

Alternative (requires approval): return profile only. Recommendation: **keep same response shape as GET /me** for consistency, but this is an approval item.

### 4.4 Error responses (existing conventions)

| Condition | Status | Error code (existing) |
|---|---:|---|
| Missing/invalid session | 401 | `AUTH_SESSION_INVALID` / session errors |
| Unverified restricted session (if applicable) | 403 | `AUTH_RESTRICTED_SESSION` |
| Missing permission | 403 | `AUTHZ_FORBIDDEN` |
| Invalid body / unknown field / validation fail | 400 | `VALIDATION_FAILED` |
| Authenticated user not found/deleted | 404 | `NOT_FOUND` |
| CSRF missing/invalid | 403 | `AUTH_CSRF_INVALID` (per existing guard behavior) |

## 5. Validation contract

### 5.1 Documented / code-enforced today
- Global DTO validation: whitelist + forbid non-whitelisted + forbid unknown values (`main.ts`).
- Registration currently validates names as strings, min length 1, max 100 (`RegisterDto`). This is existing behavior, not an automatic approval for PATCH.

### 5.2 Proposed (requires approval)
| Field | Proposed rule | Status |
|---|---|---|
| `firstName` | optional in PATCH payload; if present: string, trim, min 1, max 100, no control chars | **Needs approval** (max/charset) |
| `lastName` | same as firstName | **Needs approval** |
| `phone` | NOT in slice 1; if ever allowed, must use verified-change flow | **Blocked/needs decision** |
| `email` | NOT in slice 1; must use verified-change flow | **Blocked/needs decision** |
| unknown fields | reject | **Supported by existing ValidationPipe** |
| empty body | reject with `VALIDATION_FAILED` | **Needs approval** |

No format rules invented for locale-specific names beyond basic length/trim; any stricter rule needs approval.

## 6. Authorization requirements

- Session-derived identity only (`request.auth.userId`).
- Ownership enforced by querying/updating `where: { id: userId, deletedAt: null }`.
- Permission check: `profile.update` (candidate; confirm intended for self-service profile edit).
- No admin override in this endpoint.
- No client-supplied user ID.
- CSRF required (state-changing endpoint).

## 7. Audit requirements (proposal)

AC-CUST-002 states “updated and auditable where required.” Proposal:

- Record audit event on successful profile update only.
- Suggested action: `CUSTOMER_PROFILE_UPDATED` (naming needs approval; must fit existing audit conventions).
- `actorUserId`: session user.
- `targetType`: `USER`; `targetId`: userId.
- `outcome`: `SUCCESS`.
- Metadata: changed field names only (e.g., `changedFields: ['firstName']`) and/or previous-vs-new values? **Do not log sensitive PII values by default**; prefer field-name list. Needs privacy/ops approval.
- Failure audit optional for validation/authz? No existing pattern for simple DTO validation; avoid noisy audit.

## 8. Prisma impact

| Slice | Prisma schema change | Migration |
|---|---|---|
| Slice 1 (firstName/lastName only) | **None** | **None** |
| Phone/email change | None structurally, but flow must integrate with verification tokens/status | None, but high-risk flow |
| Preferences | **Unknown** — no fields/model | Likely required if persisted server-side |
| Consent mutation | Existing `ConsentRecord` may support inserts/updates; semantic contract missing | Possibly none; may need constraints/indexes depending on contract |
| Security settings | Ambiguous | Unknown |

## 9. Security assessment

- **Mass assignment:** mitigated only by explicit DTO allowlist + ValidationPipe forbid-non-whitelisted. Service must also update explicit fields only.
- **Ownership:** enforce by session userId; never accept target userId.
- **PII minimization:** response returns same fields already returned by GET /me; no new sensitive fields. Audit metadata must avoid raw PII unless approved.
- **Immutable/sensitive:** reject passwordHash, roleVersion, status, verification timestamps, emailNormalized, lockout fields, deletedAt, id, timestamps.
- **Email/phone:** direct mutation is unsafe without verification; keep out of slice 1.
- **Rate limiting:** no endpoint-specific rate limit visible for profile; consider reuse of existing rate-limit service if abuse risk accepted (needs decision).
- **CSRF/session:** existing global controls apply.

## 10. Test scenarios (for future implementation only)

### Unit
- DTO rejects unknown fields / empty payload / invalid types / over-max length.
- Service updates only allowlisted fields and uses `where {id, deletedAt:null}`.
- Service does not touch immutable fields.
- Audit called with expected action/target/metadata (if approved).

### Integration
- 200 updates allowed fields for authenticated owner; response envelope matches contract.
- 401 unauthenticated.
- 403 missing `profile.update` permission / restricted session behavior as applicable.
- 400 unknown field (`roleVersion`, `status`, `email`, `passwordHash`, etc.).
- 400 invalid firstName/lastName.
- Data isolation: user A cannot affect user B (no ID input; session-bound).
- Regression: `GET /api/v1/me` still returns updated values; `GET /api/v1/auth/me` unchanged.
- CSRF missing/invalid rejected for PATCH.

### Manual checks
- No sensitive fields in response/logs.
- Audit row contains no secrets/raw PII beyond approved minimum.

## 11. Unresolved decisions (blocking)

1. **Exact mutable field list for slice 1** (firstName/lastName only? include phone? include avatar? none of these besides names are documented as field-level contract).
2. **Phone/email changes**: disallow in PATCH /me and require existing verification flows, or define verified-change contract.
3. **Preferences model/keys/storage** (FR-CUS-002 mentions preferences; no schema/contract).
4. **Communication consent mutation contract** (purpose/channel/status transitions/source/idempotency/audit) and whether it belongs in PATCH /me or separate endpoint.
5. **"Account security settings" meaning** for /me (must not conflict with password/MFA/session endpoints).
6. **PATCH response shape**: same as GET /me (`profile` + `consents`) vs profile-only.
7. **Audit action name and metadata policy** (field names only vs values; PII policy).
8. **Validation specifics**: name max length/charset/trimming; empty-patch behavior.
9. **Rate limit** for profile update endpoint.
10. **DEC-020/privacy**: retention/jurisdiction obligations for profile change history/consent records outside G4 auth retention.

## 12. Explicit human approval items

Please approve/reject explicitly before any S2 implementation:

- [ ] **A1.** Implement S2 slice 1 as `PATCH /api/v1/me` for **firstName and lastName only** (no email/phone/password/status/roles/verification/preferences/consent/security settings).
- [ ] **A2.** Reuse permission `profile.update` for this endpoint.
- [ ] **A3.** Request validation: optional `firstName`/`lastName` strings, trimmed, min 1, max 100; unknown fields rejected; empty body rejected.
- [ ] **A4.** Response shape: same as `GET /api/v1/me` (`profile`, `consents`) after update.
- [ ] **A5.** Audit on success: action `CUSTOMER_PROFILE_UPDATED`, target USER, metadata contains changed field names only (no values).
- [ ] **A6.** No Prisma schema/migration for slice 1.
- [ ] **A7.** Defer email/phone/preferences/consent mutation/security settings to later approved slices.
- [ ] **A8.** Rate-limit requirement for PATCH /me (none / reuse existing / specific threshold).

## 13. Recommendation

Proceed only with **A1–A7 as a single minimal slice** after approval. Do not bundle consent/preferences/security settings. Next implementation task after approval: add DTO + controller/service method + audit + integration/unit tests; no schema change.
