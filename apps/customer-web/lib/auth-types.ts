/**
 * Frontend-only session/auth types used by the customer-web session integration.
 *
 * Purpose:
 * - Keep backend response shapes and UI session states explicit and typed.
 * - Avoid storing secrets in browser storage by keeping only non-secret session metadata in memory.
 *
 * Important notes:
 * - `csrfToken` is kept in memory only; it is not persisted to localStorage/sessionStorage.
 * - Session cookies remain HttpOnly and are managed by the browser/backend.
 */
export type CustomerAuthStatus =
  | "anonymous"
  | "authenticated"
  | "verification_required"
  | "mfa_required"
  | "mfa_enrollment_required"
  | "unknown";

export type CustomerProfile = {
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
};

export type LoginApiResponse = {
  status: "AUTHENTICATED" | "VERIFICATION_REQUIRED" | "MFA_REQUIRED" | "MFA_ENROLLMENT_REQUIRED";
  csrfToken: string;
  challengeToken?: string;
  user?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    status: string;
  };
  roleCodes?: string[];
  permissions?: string[];
};

export type MeApiResponse = CustomerProfile;

export type CsrfApiResponse = {
  csrfToken: string;
};
