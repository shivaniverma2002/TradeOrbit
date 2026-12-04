/**
 * Approved read-only profile fields returned by GET /api/v1/me.
 * This shape intentionally excludes sensitive auth/security fields.
 */
export interface CustomerProfileDto {
  id: string;
  email: string;
  phone: string | null;
  firstName: string;
  lastName: string;
  status: string;
  emailVerifiedAt: Date | null;
  phoneVerifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Approved read-only consent record fields returned by GET /api/v1/me.
 * Consent mutation workflows are explicitly deferred.
 */
export interface CustomerConsentRecordDto {
  id: string;
  purpose: string;
  channel: string;
  status: string;
  source: string;
  recordedAt: Date;
  withdrawnAt: Date | null;
}

/**
 * Response contract for GET /api/v1/me.
 * The endpoint returns the authenticated customer's own profile and consent records.
 */
export interface CustomerProfileResponseDto {
  profile: CustomerProfileDto;
  consents: CustomerConsentRecordDto[];
}
