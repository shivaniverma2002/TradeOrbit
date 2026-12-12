# Vendor Notification Migration Safety Review

Date: 2026-12-12  
Scope: **Audit only** (no migration execution, no seed execution, no DB reset, no Redis ops, no source code changes)  
Requested target: isolated test DB `tradeorbit_test` (`127.0.0.1:5433`)

## Evidence (read-only)

- Verified DB name (read-only): `docker exec tradeorbit-postgres psql -U tradeorbit -d tradeorbit_test -t -A -c "SELECT current_database();"` => `tradeorbit_test`
- Dev DB name observed (read-only, not used): `tradeorbit`
- `npx prisma migrate status` was run earlier with `DATABASE_URL` explicitly overridden to verified `tradeorbit_test` (not default `.env` / not dev DB). No `migrate deploy/dev/reset/db push` was run.
- `_prisma_migrations` (read-only): only `20261123160457_init` applied (`finished_at` set, not rolled back, `applied_steps_count=1`).
- Migration folder contains 8 migrations; 7 pending (listed below).
- `apps/api/prisma/seed.mjs` reviewed.
- `apps/api/prisma/schema.prisma` checked for model/enum compatibility.

## 1. Pending migration status

`prisma migrate deploy` applies **ALL pending migrations**, not a single selected migration.

Pending (7), in timestamp/folder order:
1. `20261206120000_catalog_mvp`
2. `20261206130000_cart_authenticated_mvp`
3. `20261206140000_wishlist_authenticated_mvp`
4. `20261206150000_customer_addresses`
5. `20261206160000_orders_checkout_mvp`
6. `20261206170000_make_customer_phone_non_unique`
7. `20261212120000_add_vendor_notifications`

## 2. Per-migration review

| # | Migration | Objects affected (tables/cols/enums/indexes/FKs) | Data migration / impact | Destructive or breaking? | Dependencies / order | Schema compatibility |
|---|---|---|---|---|---|---|
| 1 | `20261206120000_catalog_mvp` | Enums: `ProductStatus`, `ProductAvailability`. Tables: `Category` (id,slug,name,description,imageUrl,isActive,sortOrder,createdAt,updatedAt), `Brand` (id,slug,name,description,isActive,createdAt,updatedAt), `Product` (id,slug,title,description,categoryId,brandId,vendorId,sku,status,availability,priceAmount,compareAtAmount,currency,stockQuantity,ratingAverage,ratingCount,popularityScore,attributes,deliveryOptions,publishedAt,createdAt,updatedAt), `ProductImage` (id,productId,url,altText,sortOrder,createdAt). Indexes/uniques: `Category_slug_key`, `Category_isActive_sortOrder_idx`, `Brand_slug_key`, `Brand_isActive_name_idx`, `Product_slug_key`, `Product_sku_key`, status/category/brand/vendor/price/popularity indexes, `ProductImage_productId_sortOrder_idx`. FKs: `Product.categoryId->Category` RESTRICT, `Product.brandId->Brand` SET NULL, `Product.vendorId->Vendor` SET NULL, `ProductImage.productId->Product` CASCADE. | None (DDL only). No existing rows touched. | No DROP/TRUNCATE/DELETE/DROP COLUMN. Additive. Only risk is conflict if objects already exist. | Requires `Vendor` (init). Must run before migrations 2,3,5. | Matches `schema.prisma` (`Category`, `Brand`, `Product`, `ProductImage`, enums). |
| 2 | `20261206130000_cart_authenticated_mvp` | Enum `CartStatus`. Tables: `Cart` (id,userId,status,currency,lastActivityAt,createdAt,updatedAt), `CartItem` (id,cartId,productId,quantity,savedForLater,createdAt,updatedAt). Indexes: `Cart_userId_status_idx`, `Cart_lastActivityAt_idx`, partial unique `Cart_userId_active_key` ON `Cart(userId)` WHERE `status='ACTIVE'`; `CartItem_cartId_productId_savedForLater_key` unique, `CartItem_cartId_savedForLater_idx`, `CartItem_productId_idx`. FKs: `Cart.userId->User` CASCADE, `CartItem.cartId->Cart` CASCADE, `CartItem.productId->Product` RESTRICT. | None. | No destructive SQL. Adds constraint (one ACTIVE cart per user) - additive. | Depends on `User` and `Product` (migration 1). Run after 1. | Matches `schema.prisma` Cart/CartItem. Note: partial unique index is not expressible in Prisma schema; schema is compatible but does not encode partial unique. |
| 3 | `20261206140000_wishlist_authenticated_mvp` | Table `WishlistItem` (id,userId,productId,createdAt). Indexes: `(userId,createdAt)`, `(productId)`, unique `(userId,productId)`. FKs: `WishlistItem.userId->User` CASCADE, `WishlistItem.productId->Product` RESTRICT. | None. | No destructive SQL. Additive. | Depends on `User` and `Product` (migration 1). | Matches `schema.prisma`. |
| 4 | `20261206150000_customer_addresses` | Table `Address` (id,userId,label,recipientName,line1,line2,city,region,postalCode,country,phone,isDefault,createdAt,updatedAt). Indexes: `(userId,createdAt)`, `(userId,isDefault)`, partial unique `Address_userId_default_unique_idx` ON `Address(userId)` WHERE `isDefault=true`. FK: `Address.userId->User` CASCADE. | None. | No destructive SQL. Adds "one default address per user" constraint - additive. | Depends on `User`. Must run before migration 5. | Matches `schema.prisma` Address. Partial unique index not encoded in Prisma schema; non-unique index is present. |
| 5 | `20261206160000_orders_checkout_mvp` | Enums: `OrderStatus`, `OrderPaymentStatus`, `InventoryReservationStatus`. Tables: `Order` (id,orderNumber,userId,addressId,status,paymentStatus,currency,subtotalAmount,taxAmount,shippingAmount,discountAmount,totalAmount,idempotencyKey,checkoutExpiresAt,placedAt,createdAt,updatedAt), `OrderItem` (id,orderId,productId,productTitle,productSlug,unitPrice,quantity,lineTotal,currency,createdAt), `InventoryReservation` (id,orderId,productId,quantity,status,expiresAt,createdAt,releasedAt,consumedAt). Indexes/uniques: `Order_orderNumber_key`, `Order_userId_idempotencyKey_key`, `Order_userId_createdAt_idx`, `Order_status_checkoutExpiresAt_idx`, `OrderItem_orderId_idx`, `OrderItem_productId_idx`, `InventoryReservation_orderId_idx`, `InventoryReservation_productId_status_idx`, `InventoryReservation_status_expiresAt_idx`. FKs: `Order.userId->User` RESTRICT, `Order.addressId->Address` RESTRICT, `OrderItem.orderId->Order` CASCADE, `OrderItem.productId->Product` RESTRICT, `InventoryReservation.orderId->Order` CASCADE, `InventoryReservation.productId->Product` RESTRICT. | None. | No destructive SQL. Additive. Restrict FKs are intentional integrity constraints. | Depends on `User`, `Address` (4), `Product` (1). Run after 1 and 4. | Matches `schema.prisma` Order/OrderItem/InventoryReservation/enums. |
| 6 | `20261206170000_make_customer_phone_non_unique` | Drops index `User_phone_key` (`DROP INDEX IF EXISTS "User_phone_key"`). | No data rewrite; preserves existing phone values. Effect: DB no longer enforces uniqueness on `User.phone`. | **Breaking/weakening for uniqueness invariant** (not data-destructive). Allows duplicate phone values after apply. Comment states approved policy ("Customer phone must be optional and NOT unique"). | Depends on init-created `User_phone_key` (present in `20261123160457_init`). `IF EXISTS` makes tolerant. | **Schema drift:** current `schema.prisma` still has `phone String? @unique` on `User` (and migration 7-era schema still shows it). Applying this migration will make DB diverge from Prisma schema until schema is updated/realigned. |
| 7 | `20261212120000_add_vendor_notifications` | Enum `NotificationType` (`VENDOR_APPLICATION_APPROVED`, `VENDOR_APPLICATION_REJECTED`, `VENDOR_PROFILE_UPDATED`). Table `Notification` (id UUID PK, vendorId, recipientUserId, type, title, message, readAt nullable, dedupeKey nullable, relatedEntityType nullable, relatedEntityId nullable, createdAt default now). Indexes: `Notification_recipientUserId_createdAt_idx`, `Notification_vendorId_createdAt_idx`, `Notification_recipientUserId_readAt_createdAt_idx`. Unique: `Notification_vendorId_recipientUserId_type_dedupeKey_key` (vendorId,recipientUserId,type,dedupeKey). FKs: `vendorId->Vendor` CASCADE, `recipientUserId->User` CASCADE. | None. | No destructive SQL. Additive. Unique includes nullable `dedupeKey` (Postgres allows multiple NULLs) — acceptable since dedupe is only used when key is provided. | Depends on `User` and `Vendor` (init). Independent of 1-6 but timestamped last. | Matches current `schema.prisma` Notification model/enum/indexes/relations. |

## 3. Destructive/breaking check (all 7)

Scanned all 7 SQL files:
- No `DROP TABLE`, no `TRUNCATE`, no `DELETE FROM`, no `ALTER TABLE ... DROP COLUMN`.
- Only destructive-ish statement: `DROP INDEX IF EXISTS "User_phone_key"` (migration 6) — drops a uniqueness index only; data preserved.
- All others are additive DDL (CREATE TYPE/TABLE/INDEX, ADD CONSTRAINT FK).

## 4. Dependency / order assessment

- Current test DB state: only init applied; missing catalog/cart/wishlist/address/order/reservation/notification objects (consistent with prior P2021 observations).
- Safe order is the existing timestamp order (same as pending list): 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7.
- Hard dependencies: 2/3/5 need `Product` (1); 5 needs `Address` (4) and `Product` (1); 6 needs init `User_phone_key`; 7 needs init `User`/`Vendor`.
- 6 and 7 are independent of 1-5 but already ordered after them; no benefit/risk change from keeping order.

## 5. Can all 7 be safely applied to isolated `tradeorbit_test`?

**Conditionally yes, with explicit caveats.**

Safe/positive factors:
- Target DB verified as `tradeorbit_test`; only init applied.
- SQL is additive except migration 6 index drop (no data loss).
- Dependencies satisfied by timestamp order.
- Migrations 1-5,7 align with current `schema.prisma`.
- No data backfill/migration scripts.

Caveats requiring explicit approval/awareness:
1. **`prisma migrate deploy` applies all 7** pending migrations. You cannot apply only `20261212120000_add_vendor_notifications` while 1-6 remain pending.
2. **Schema drift (migration 6):** `schema.prisma` still contains `phone String? @unique`; migration 6 drops DB unique index. After apply, DB/schema diverge until schema is reconciled (approved follow-up).
3. **Partial unique indexes not in Prisma schema:** cart active unique and address default unique are SQL-only constraints. Compatible, but not visible as Prisma `@@unique`.
4. **Business-logic side effects of new constraints:** one-active-cart and one-default-address constraints will reject violating writes (good for integrity; no existing rows in fresh test DB).
5. **Operational safety:** run only with explicit `DATABASE_URL` pointed to verified `tradeorbit_test`; re-verify `current_database()` before migrate/seed.

**Recommendation:** Safe to apply all 7 to isolated `tradeorbit_test` *only if* the operator explicitly accepts applying migrations 1-6 as well (not just notification) and accepts/follows up on migration-6 schema drift.

## 6. Permission seed review (`apps/api/prisma/seed.mjs`)

### Current behavior
- Upserts each permission by code (`resource/action` updated).
- Upserts each role by code (name/scope/mfaPolicy/status updated to seed values).
- For every seeded role: `deleteMany` all `RolePermission` rows for that role, then recreates mappings from the seed's permission list (`createMany`, `skipDuplicates`).
- Runs in one script; disconnects Prisma on finally.

### Idempotency
- Idempotent for the **seed's declared desired state**.

### Side effects / risk
- **Broad side effect:** resets permission mappings for *all seeded roles* to seed lists. Any manual/extra DB-only permission assignment on those roles (not in seed) is removed.
- Also rewrites unchanged role-permission rows.
- No user deletion, no role deletion, no permission deletion, no notification/order data changes.

### Targeted, idempotent proposal (ONLY `vendor.notifications.read` for VENDOR_OWNER + VENDOR_STAFF)

Do **not** run full `npm run prisma:seed` for this narrow need. Use a targeted SQL (or equivalent Prisma one-off) against verified `tradeorbit_test` only.

#### Recommended minimal SQL (idempotent)
```sql
-- Preconditions (run manually, verify before executing writes):
-- SELECT current_database(); -- must be tradeorbit_test

INSERT INTO "Permission" ("id","code","resource","action","createdAt","updatedAt")
VALUES (gen_random_uuid(), 'vendor.notifications.read', 'vendor', 'read', NOW(), NOW())
ON CONFLICT ("code") DO UPDATE
SET "resource" = EXCLUDED."resource",
    "action"   = EXCLUDED."action",
    "updatedAt"= NOW();

INSERT INTO "RolePermission" ("id","roleId","permissionId","createdAt")
SELECT gen_random_uuid(), r."id", p."id", NOW()
FROM "Role" r
JOIN "Permission" p ON p."code" = 'vendor.notifications.read'
WHERE r."code" IN ('VENDOR_OWNER', 'VENDOR_STAFF')
ON CONFLICT ("roleId","permissionId") DO NOTHING;
```

Why this is safe:
- Touches only the `vendor.notifications.read` permission row and role-permission links for those 2 roles.
- No `DELETE`; no updates to other roles/permissions.
- Idempotent (`ON CONFLICT`).
- Does not reset unrelated role mappings.

Prereq/note: uses `gen_random_uuid()` (Postgres 16 container should support it). Verify function availability if needed.

#### Equivalent Prisma one-off (if preferred)
- `prisma.permission.upsert({ where:{code:'vendor.notifications.read'}, ... })`
- find role IDs for `VENDOR_OWNER`/`VENDOR_STAFF`
- `prisma.rolePermission.createMany({ data:[...], skipDuplicates:true })`
- No deleteMany. Still must set explicit test DB URL and verify `current_database()` first.

## 7. Execution plan (for explicit approval later; NOT executed)

1. **Precheck (read-only):** `SELECT current_database()` = `tradeorbit_test`; confirm pending list is exactly the 7 above; confirm target tables absent/conflict-free.
2. **Approval gate:** explicit approval to apply *all 7* pending migrations to `tradeorbit_test` (because deploy is all-or-nothing for pending set).
3. **Apply migrations (test DB only):**
   - set `DATABASE_URL` explicitly to verified `tradeorbit_test` in-shell only
   - `SELECT current_database()` = `tradeorbit_test`
   - `npx prisma migrate status` (same explicit URL)
   - `npx prisma migrate deploy` (same explicit URL)
4. **Verify migration/schema:** `current_database()` still `tradeorbit_test`; `_prisma_migrations` shows all 7 applied; Notification table/enum/indexes/FKs exist.
5. **Apply targeted permission grant:** run recommended SQL (or equivalent) with explicit test DB URL after DB-name check; do not run full seed.
6. **Verify permissions:** only `VENDOR_OWNER` and `VENDOR_STAFF` have `vendor.notifications.read`.
7. **Tests (sequential, `--runInBand`):** `vendor-notifications.integration.spec.ts`, `admin-vendors.integration.spec.ts`, `vendor-profile.integration.spec.ts`, `vendor-authorization.integration.spec.ts`, `vendor-dashboard.integration.spec.ts`.
8. **Build checks:** `cd apps/api && npm run typecheck` and `npm run build`.
9. **Cleanup/report:** clear temp env overrides; confirm no dev DB / Redis DB0 touched; preserve dirty files.

## 8. Verification queries

```sql
SELECT current_database();

SELECT migration_name, finished_at, rolled_back_at, applied_steps_count
FROM _prisma_migrations ORDER BY started_at;

SELECT to_regclass('public."Notification"') AS notification_table;
SELECT typname FROM pg_type WHERE typname = 'NotificationType';
SELECT indexname, indexdef FROM pg_indexes WHERE tablename='Notification' ORDER BY indexname;
SELECT conname, pg_get_constraintdef(c.oid)
FROM pg_constraint c JOIN pg_class t ON t.oid=c.conrelid
WHERE t.relname='Notification' ORDER BY conname;

SELECT r.code AS role_code, p.code AS permission_code
FROM "Role" r
JOIN "RolePermission" rp ON rp."roleId"=r.id
JOIN "Permission" p ON p.id=rp."permissionId"
WHERE p.code='vendor.notifications.read'
ORDER BY r.code;

SELECT COUNT(*) AS roles_with_vendor_notifications_read
FROM "RolePermission" rp
JOIN "Permission" p ON p.id=rp."permissionId"
WHERE p.code='vendor.notifications.read';
```

Expected after targeted grant: roles returned = `VENDOR_OWNER`, `VENDOR_STAFF` only; count = 2.

## 9. Conclusion

- All 7 pending migrations reviewed; no data-destructive SQL found.
- Only constraint-weakening change: migration 6 drops `User_phone_key` (data preserved) and creates schema/DB drift because `schema.prisma` still marks `User.phone` unique.
- Notification migration (7) is additive and schema-compatible.
- Applying to `tradeorbit_test` is conditionally safe if all 7 pending migrations are explicitly approved (deploy cannot pick only one) and schema drift is tracked.
- Full seed is idempotent but too broad for this task; targeted permission SQL is the safest minimal path.
- No migrations/seeds/tests/DB resets/Redis ops/source changes were executed during this audit. Dirty/untracked files preserved.