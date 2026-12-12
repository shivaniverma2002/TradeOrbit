import { apiRequest, type ApiResult, type VendorApiError } from "./vendor-api-client";
import type { AuthProfile, CsrfApiResponse, LoginApiResponse, MfaEnrollmentConfirmResponse, MfaEnrollmentStartResponse, MfaVerifyResponse } from "./vendor-auth-types";

export type LoginFailureKind =
  | "unconfigured"
  | "network"
  | "invalid_credentials"
  | "email_unverified"
  | "rate_limited"
  | "mfa_invalid"
  | "session_invalid"
  | "forbidden"
  | "generic";

export type LoginFailure = { kind: LoginFailureKind; code?: string; status?: number };

export type LoginResult =
  | { ok: true; data: LoginApiResponse }
  | { ok: false; failure: LoginFailure };

export function mapLoginFailure(error: VendorApiError): LoginFailure {
  const code = error.code;
  if (code === "UNCONFIGURED") return { kind: "unconfigured", code, status: error.status };
  if (code === "NETWORK_ERROR") return { kind: "network", code, status: error.status };
  if (error.status === 429 || code === "AUTH_RATE_LIMITED" || code === "AUTH_ACCOUNT_LOCKED") return { kind: "rate_limited", code, status: error.status };
  if (code === "AUTH_EMAIL_UNVERIFIED_RESTRICTED" || code === "AUTH_ACCOUNT_NOT_VERIFIED") return { kind: "email_unverified", code, status: error.status };
  if (code === "AUTH_MFA_INVALID" || code === "AUTH_MFA_RECOVERY_INVALID" || code === "AUTH_TOKEN_INVALID" || code === "AUTH_MFA_REQUIRED" || code === "AUTH_MFA_ENROLLMENT_REQUIRED") return { kind: "mfa_invalid", code, status: error.status };
  if (code === "AUTH_SESSION_INVALID" || code === "AUTH_SESSION_EXPIRED" || code === "AUTH_SESSION_REVOKED") return { kind: "session_invalid", code, status: error.status };
  if (error.status === 401 || code === "AUTH_INVALID_CREDENTIALS" || code === "AUTH_ACCOUNT_DISABLED" || code === "AUTH_ACCOUNT_SUSPENDED") return { kind: "invalid_credentials", code, status: error.status };
  if (error.status === 403 || code === "AUTHZ_FORBIDDEN" || code === "AUTH_FORBIDDEN") return { kind: "forbidden", code, status: error.status };
  return { kind: "generic", code, status: error.status };
}

export function unwrap<T>(v: unknown): T {
  if (v && typeof v === "object" && "data" in (v as object)) return (v as { data: T }).data;
  return v as T;
}

export async function loginVendor(identifier: string, password: string): Promise<LoginResult> {
  const result = await apiRequest<LoginApiResponse | { data: LoginApiResponse }>("/auth/login", {
    method: "POST",
    body: { identifier: identifier.trim(), password }
  });
  if (!result.ok) return { ok: false, failure: mapLoginFailure(result.error) };
  return { ok: true, data: unwrap<LoginApiResponse>(result.data) };
}

export async function fetchCurrentProfile(): Promise<ApiResult<AuthProfile>> {
  const result = await apiRequest<AuthProfile | { data: AuthProfile }>("/auth/me", { method: "GET" });
  if (!result.ok) return result;
  return { ok: true, data: unwrap<AuthProfile>(result.data), response: result.response };
}

export async function fetchCsrfToken(): Promise<ApiResult<CsrfApiResponse>> {
  const result = await apiRequest<CsrfApiResponse | { data: CsrfApiResponse }>("/auth/csrf", { method: "GET" });
  if (!result.ok) return result;
  return { ok: true, data: unwrap<CsrfApiResponse>(result.data), response: result.response };
}

export async function logoutVendor(csrfToken: string | null): Promise<ApiResult<void>> {
  return apiRequest<void>("/auth/logout", { method: "POST", csrfToken, skipJson: true });
}

export async function verifyMfaChallenge(challengeToken: string, code: string): Promise<ApiResult<MfaVerifyResponse>> {
  return apiRequest<MfaVerifyResponse>("/auth/mfa/verify", { method: "POST", body: { challengeToken, code } });
}

export async function recoverMfaChallenge(challengeToken: string, recoveryCode: string): Promise<ApiResult<MfaVerifyResponse>> {
  return apiRequest<MfaVerifyResponse>("/auth/mfa/recovery", { method: "POST", body: { challengeToken, recoveryCode } });
}

export async function startMfaEnrollment(csrfToken: string | null): Promise<ApiResult<MfaEnrollmentStartResponse>> {
  const result = await apiRequest<MfaEnrollmentStartResponse | { data: MfaEnrollmentStartResponse }>("/auth/mfa/enrollment", { method: "POST", csrfToken });
  if (!result.ok) return result;
  return { ok: true, data: unwrap<MfaEnrollmentStartResponse>(result.data), response: result.response };
}

export async function confirmMfaEnrollment(csrfToken: string | null, code: string): Promise<ApiResult<MfaEnrollmentConfirmResponse>> {
  const result = await apiRequest<MfaEnrollmentConfirmResponse | { data: MfaEnrollmentConfirmResponse }>("/auth/mfa/enrollment/confirm", { method: "POST", csrfToken, body: { code } });
  if (!result.ok) return result;
  return { ok: true, data: unwrap<MfaEnrollmentConfirmResponse>(result.data), response: result.response };
}

/** Vendor portal access hint (UI only). Backend/vendor context guard remains authoritative. */
export function hasVendorPortalPermission(profile: AuthProfile | null | undefined): boolean {
  if (!profile) return false;
  if (profile.roleCodes.includes("SUPER_ADMIN")) return true;
  return profile.permissions.includes("vendor.notifications.read") || profile.permissions.includes("vendor.profile.read");
}
