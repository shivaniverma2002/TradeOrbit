/** Auth types for vendor-web (aligned with backend auth/profile contracts). */

export type VendorAuthStatus =
  | "unknown"
  | "anonymous"
  | "authenticated"
  | "verification_required"
  | "mfa_required"
  | "mfa_enrollment_required"
  | "forbidden"
  | "error";

export type AuthProfile = {
  id: string;
  email: string;
  phone: string | null;
  firstName: string;
  lastName: string;
  status: string;
  emailVerifiedAt: string | null;
  phoneVerifiedAt: string | null;
  roleCodes: string[];
  permissions: string[];
  vendorIds: string[];
  mfaRequired?: boolean;
  mfaEnrolled?: boolean;
};

export type LoginApiResponse = {
  status:
    | "AUTHENTICATED"
    | "VERIFICATION_REQUIRED"
    | "MFA_REQUIRED"
    | "MFA_ENROLLMENT_REQUIRED";
  csrfToken?: string;
  challengeToken?: string;
  user?: { id: string; email: string; firstName: string; lastName: string; status: string };
  roleCodes?: string[];
  permissions?: string[];
};

export type CsrfApiResponse = { csrfToken: string };
export type MfaVerifyResponse = { status?: string; csrfToken?: string; requiresMfa?: boolean };
export type MfaEnrollmentStartResponse = { secret: string; otpauthUri: string };
export type MfaEnrollmentConfirmResponse = { recoveryCodes: string[]; csrfToken?: string };

export type VendorSessionState =
  | { state: "loading" }
  | { state: "unauthenticated" }
  | { state: "mfa_required"; enrollmentRequired: boolean }
  | { state: "verification_required" }
  | { state: "forbidden"; reason: "not_vendor" | "vendor_not_approved" | "vendor_context_unavailable" | "forbidden" }
  | { state: "error"; message: string }
  | { state: "authenticated"; profile: AuthProfile; csrfToken: string | null };
