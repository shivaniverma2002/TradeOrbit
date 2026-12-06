-- Customer phone must be optional and NOT unique (approved policy).
-- Preserve existing phone values; only remove uniqueness constraint.
DROP INDEX IF EXISTS "User_phone_key";
