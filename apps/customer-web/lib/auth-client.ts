import { apiRequest, type ApiError, type ApiResult } from "./api-client";
import type { CsrfApiResponse, CustomerProfile, LoginApiResponse, MeApiResponse } from "./auth-types";

/**
 * Normalized result returned by customer login integration.
 *
 * Purpose:
 * - Preserve existing login form behavior while exposing backend login states needed by Stage 0.
 *
 * Fields:
 * - `ok`: true when the backend accepted credentials and returned a login state.
 * - `status`: backend login status when ok.
 * - `csrfToken`: in-memory CSRF token returned by login; callers should store in memory only.
 * - `challengeToken`: MFA challenge token when backend requires MFA verification.
 * - `failure`: normalized failure details when ok is false.
 */
export type LoginCredentials = {
  identifier: string;
  password: string;
};

export type LoginFailureKind =
  | "unconfigured"
  | "network"
  | "invalid_credentials"
  | "email_unverified"
  | "mfa_required"
  | "rate_limited"
  | "service"
  | "generic";

export type LoginFailure = {
  kind: LoginFailureKind;
  code?: string;
};

export type LoginResult =
  | {
      ok: true;
      status: LoginApiResponse["status"];
      csrfToken: string;
      challengeToken?: string;
    }
  | { ok: false; failure: LoginFailure };

export type RegisterCredentials = {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
  confirmPassword: string;
  consentAccepted: boolean;
};

export type RegisterFailureKind =
  | "unconfigured"
  | "network"
  | "service"
  | "duplicate_phone"
  | "duplicate_email"
  | "validation"
  | "rate_limited"
  | "generic";

export type RegisterFailure = {
  kind: RegisterFailureKind;
  code?: string;
};

export type RegisterResult =
  | { ok: true; emailDelivery?: { delivered: boolean; providerConfigured: boolean; reason?: string } }
  | { ok: false; failure: RegisterFailure };

/**
 * Maps a backend/API error into the existing login failure shape used by LoginForm.
 *
 * Purpose:
 * - Keep UI messaging consistent and avoid exposing raw backend internals.
 *
 * Inputs:
 * - `error`: normalized API error from the centralized client.
 *
 * How it works step by step:
 * 1. Checks for missing config/network/service classes first.
 * 2. Maps known auth/session/rate-limit codes to existing LoginForm failure kinds.
 * 3. Falls back to `generic` for unknown failures.
 *
 * Output:
 * - A `LoginFailure` with a stable kind and optional backend code.
 *
 * Errors/limitations:
 * - Unknown backend codes intentionally map to generic; UI should not guess unknown states.
 */
export function mapLoginFailure(error: ApiError): LoginFailure {
  if (error.code === "UNCONFIGURED") return { kind: "unconfigured", code: error.code };
  if (error.code === "NETWORK_ERROR") return { kind: "network", code: error.code };
  if (error.status === 429 || error.code === "AUTH_RATE_LIMITED") {
    return { kind: "rate_limited", code: error.code };
  }
  if (error.code === "AUTH_EMAIL_UNVERIFIED_RESTRICTED" || error.code === "AUTH_ACCOUNT_NOT_VERIFIED") {
    return { kind: "email_unverified", code: error.code };
  }
  if (error.code === "AUTH_MFA_REQUIRED" || error.code === "AUTH_MFA_ENROLLMENT_REQUIRED") {
    return { kind: "mfa_required", code: error.code };
  }
  if (
    error.status === 401 ||
    error.status === 403 ||
    error.code === "AUTH_INVALID_CREDENTIALS" ||
    error.code === "AUTH_ACCOUNT_DISABLED" ||
    error.code === "AUTH_ACCOUNT_LOCKED" ||
    error.code === "AUTH_ACCOUNT_SUSPENDED"
  ) {
    return { kind: "invalid_credentials", code: error.code };
  }
  if (error.status >= 500 || error.code === "INTERNAL_ERROR" || error.code === "DEPENDENCY_UNAVAILABLE") {
    return { kind: "service", code: error.code };
  }
  return { kind: "generic", code: error.code };
}

/**
 * Maps a backend/API error into the existing register failure shape used by RegisterForm.
 *
 * Purpose:
 * - Preserve current registration UI behavior while routing through the centralized client.
 *
 * Inputs:
 * - `error`: normalized API error.
 *
 * How it works step by step:
 * 1. Maps config/network/service failures to existing register kinds.
 * 2. Returns `generic` for validation/conflict/unknown errors so the form shows a safe message.
 *
 * Output:
 * - A `RegisterFailure`.
 *
 * Errors/limitations:
 * - Specific field-level validation mapping is not added here to avoid inventing contracts;
 *   existing form-level feedback behavior is preserved.
 */
export function mapRegisterFailure(error: ApiError): RegisterFailure {
  if (error.code === "UNCONFIGURED") return { kind: "unconfigured", code: error.code };
  if (error.code === "NETWORK_ERROR") return { kind: "network", code: error.code };
  // Genuine service/dependency outages only. Validation/conflict/rate-limit are not outages.
  if (error.status >= 500 || error.code === "INTERNAL_ERROR" || error.code === "DEPENDENCY_UNAVAILABLE") {
    return { kind: "service", code: error.code };
  }
  if (error.code === "AUTH_DUPLICATE_PHONE") return { kind: "duplicate_phone", code: error.code };
  if (error.code === "AUTH_DUPLICATE_EMAIL") return { kind: "duplicate_email", code: error.code };
  if (error.code === "AUTH_RATE_LIMITED" || error.status === 429) return { kind: "rate_limited", code: error.code };
  if (error.code === "VALIDATION_FAILED" || error.status === 400) return { kind: "validation", code: error.code };
  return { kind: "generic", code: error.code };
}

/**
 * Authenticates a customer using the existing backend login endpoint.
 *
 * Purpose:
 * - Integrate customer-web login with the existing session-cookie auth contract.
 *
 * Inputs:
 * - `credentials`: identifier and password entered by the user.
 *
 * How it works step by step:
 * 1. Sends a credentialed POST request to `auth/login` through the centralized API client.
 * 2. On success, returns backend login status and CSRF token for in-memory session handling.
 * 3. On failure, maps the backend error to the existing LoginForm failure shape.
 *
 * Output:
 * - `LoginResult` with status/csrfToken on success, or normalized failure on error.
 *
 * Errors/side effects:
 * - The backend sets the HttpOnly session cookie on success; this function does not touch storage.
 * - Callers must keep `csrfToken` in memory only.
 */
export async function loginCustomer(credentials: LoginCredentials): Promise<LoginResult> {
  const result = await apiRequest<LoginApiResponse>("auth/login", {
    method: "POST",
    body: {
      identifier: credentials.identifier.trim(),
      password: credentials.password
    }
  });

  if (!result.ok) {
    return { ok: false, failure: mapLoginFailure(result.error) };
  }

  return {
    ok: true,
    status: result.data.status,
    csrfToken: result.data.csrfToken,
    challengeToken: result.data.challengeToken
  };
}

/**
 * Registers a customer account using the existing backend registration endpoint.
 *
 * Purpose:
 * - Preserve existing registration behavior while using the centralized API client.
 *
 * Inputs:
 * - `credentials`: registration form values required by the existing backend DTO.
 *
 * How it works step by step:
 * 1. Sends a credentialed POST request to `auth/register`.
 * 2. Returns `{ok:true}` when backend accepts the request.
 * 3. Maps backend/network/config errors to existing register failure kinds.
 *
 * Output:
 * - `RegisterResult`.
 *
 * Errors/side effects:
 * - Registration may create a pending-verification account on backend; this function does not log in.
 */
export async function registerCustomer(credentials: RegisterCredentials): Promise<RegisterResult> {
  const phone = credentials.phone?.trim();
  const result = await apiRequest<any>("auth/register", {
    method: "POST",
    body: {
      firstName: credentials.firstName.trim(),
      lastName: credentials.lastName.trim(),
      email: credentials.email.trim(),
      // Phone is optional: omit when empty so backend stores NULL.
      ...(phone ? { phone } : {}),
      password: credentials.password,
      confirmPassword: credentials.confirmPassword,
      consentAccepted: credentials.consentAccepted
    }
  });

  if (!result.ok) {
    return { ok: false, failure: mapRegisterFailure(result.error) };
  }

  return { ok: true, emailDelivery: result.data?.data?.emailDelivery ?? result.data?.emailDelivery };
}

/**
 * Fetches the current authenticated customer profile from the existing backend.
 *
 * Purpose:
 * - Session bootstrap and protected-route checks need the authoritative current user.
 *
 * Inputs:
 * - None.
 *
 * How it works step by step:
 * 1. Calls `GET /api/v1/auth/me` with credentials included by the API client.
 * 2. Returns the parsed profile on success.
 * 3. Returns normalized errors on failure, including 401/403 auth states.
 *
 * Output:
 * - `ApiResult<MeApiResponse>`.
 *
 * Errors/limitations:
 * - 403 may indicate restricted/MFA/email verification depending on backend code; callers must inspect it.
 */
export async function fetchCurrentUser(): Promise<ApiResult<MeApiResponse>> {
  return apiRequest<MeApiResponse>("auth/me", { method: "GET" });
}

/**
 * Fetches the current CSRF token for the active session.
 *
 * Purpose:
 * - State-changing requests require an `x-csrf-token` tied to the session.
 *
 * Inputs:
 * - None.
 *
 * How it works step by step:
 * 1. Calls `GET /api/v1/auth/csrf` with credentials included.
 * 2. Returns the CSRF token payload on success.
 *
 * Output:
 * - `ApiResult<CsrfApiResponse>`.
 *
 * Errors/side effects:
 * - The returned token must be kept in memory only.
 * - 403 `AUTH_RESTRICTED_SESSION`/`AUTH_MFA_REQUIRED` can occur depending on session state.
 */
export async function fetchCsrfToken(): Promise<ApiResult<CsrfApiResponse>> {
  return apiRequest<CsrfApiResponse>("auth/csrf", { method: "GET" });
}

/**
 * Logs out the current session using the existing backend logout endpoint.
 *
 * Purpose:
 * - Ensures server-side session revocation and cookie clearing happen through the backend contract.
 *
 * Inputs:
 * - `csrfToken`: current in-memory CSRF token.
 *
 * How it works step by step:
 * 1. Sends a credentialed POST to `auth/logout` with `x-csrf-token`.
 * 2. Returns success when backend responds 204.
 * 3. Returns normalized error if CSRF/session is invalid or request fails.
 *
 * Output:
 * - `ApiResult<void>`.
 *
 * Errors/side effects:
 * - Backend clears the session cookie and revokes the session.
 * - Callers should clear in-memory auth state after success or terminal auth failure.
 */
export async function logoutCustomer(csrfToken: string | null): Promise<ApiResult<void>> {
  return apiRequest<void>("auth/logout", {
    method: "POST",
    csrfToken,
    skipJson: true
  });
}
