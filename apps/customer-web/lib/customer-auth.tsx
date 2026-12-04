"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";
import { fetchCsrfToken, fetchCurrentUser, logoutCustomer } from "./auth-client";
import type { ApiError } from "./api-client";
import type { CustomerAuthStatus, CustomerProfile } from "./auth-types";

type AuthContextValue = {
  status: CustomerAuthStatus;
  user: CustomerProfile | null;
  csrfToken: string | null;
  isLoading: boolean;
  error: ApiError | null;
  refreshSession: () => Promise<void>;
  logout: () => Promise<boolean>;
  setCsrfToken: (token: string | null) => void;
};

const CustomerAuthContext = createContext<AuthContextValue | null>(null);

/**
 * Converts backend errors/status into a customer-web session status.
 *
 * Purpose:
 * - Centralizes mapping of backend auth responses to UI-safe session states.
 *
 * Inputs:
 * - `error`: normalized API error, or null when no error.
 * - `profile`: current profile when available.
 *
 * How it works step by step:
 * 1. Returns `authenticated` when a profile exists.
 * 2. Maps known 401/403 backend auth codes to restricted/anonymous states.
 * 3. Returns `unknown` for network/service/config failures where auth state cannot be proven.
 *
 * Output:
 * - A `CustomerAuthStatus`.
 *
 * Errors/limitations:
 * - Unknown backend codes are treated conservatively as `unknown` to avoid falsely treating a user
 *   as signed out during transient failures.
 */
function statusFromError(error: ApiError | null, profile: CustomerProfile | null): CustomerAuthStatus {
  if (profile) return "authenticated";
  if (!error) return "anonymous";

  const code = error.code;
  if (code === "AUTH_MFA_REQUIRED" || code === "AUTH_MFA_ENROLLMENT_REQUIRED") return "mfa_required";
  if (code === "AUTH_EMAIL_UNVERIFIED_RESTRICTED" || code === "AUTH_ACCOUNT_NOT_VERIFIED" || code === "AUTH_RESTRICTED_SESSION") {
    return "verification_required";
  }
  if (
    error.status === 401 ||
    code === "AUTH_SESSION_INVALID" ||
    code === "AUTH_SESSION_EXPIRED" ||
    code === "AUTH_SESSION_REVOKED"
  ) {
    return "anonymous";
  }
  if (error.status === 403) return "unknown";
  if (error.status === 0 || error.status >= 500 || code === "UNCONFIGURED") return "unknown";
  return "anonymous";
}

/**
 * Provides session bootstrap and in-memory CSRF state for customer-web.
 *
 * Purpose:
 * - Loads current user on app start, keeps CSRF token in memory, and exposes logout/refresh.
 *
 * Inputs:
 * - `children`: React subtree that needs auth state.
 *
 * How it works step by step:
 * 1. Initializes in-memory auth state (`anonymous`, no user, no CSRF token).
 * 2. On mount, calls `refreshSession` to fetch `/auth/me`.
 * 3. If `/auth/me` succeeds, attempts to fetch `/auth/csrf` and stores token in memory only.
 * 4. If `/auth/me` fails, maps the error to a safe auth status and clears sensitive in-memory state.
 * 5. Exposes `logout` which calls backend logout with CSRF, then clears in-memory state.
 *
 * Output:
 * - A React context provider.
 *
 * Errors/side effects:
 * - Network requests are made during bootstrap/refresh.
 * - No secrets are written to browser storage.
 */
export function CustomerAuthProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [status, setStatus] = useState<CustomerAuthStatus>("anonymous");
  const [user, setUser] = useState<CustomerProfile | null>(null);
  const [csrfToken, setCsrfTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const bootstrapStarted = useRef(false);

  /**
   * Stores a CSRF token in React memory state only.
   *
   * Purpose:
   * - Allows login/bootstrap flows to update CSRF token without browser storage.
   *
   * Inputs:
   * - `token`: CSRF token string or null to clear it.
   *
   * How it works step by step:
   * 1. Accepts the new token value.
   * 2. Updates React state; no persistence side effects occur.
   *
   * Output:
   * - Void.
   *
   * Errors/limitations:
   * - Token is lost on full page reload; bootstrap should fetch it again when needed.
   */
  const setCsrfToken = useCallback((token: string | null) => {
    setCsrfTokenState(token);
  }, []);

  /**
   * Refreshes current session state from the backend.
   *
   * Purpose:
   * - Reconcile UI state with authoritative backend session state after load, login, or errors.
   *
   * Inputs:
   * - None.
   *
   * How it works step by step:
   * 1. Sets loading state and clears previous error.
   * 2. Requests current user from `/auth/me`.
   * 3. On success, stores user and sets status to authenticated.
   * 4. Attempts to fetch `/auth/csrf`; on success stores token in memory, on failure clears token.
   * 5. On `/auth/me` failure, clears user/csrf and maps error to safe status.
   *
   * Output:
   * - Promise<void>.
   *
   * Errors/side effects:
   * - Performs network requests; may leave status `unknown` for transient infrastructure failures.
   */
  const refreshSession = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const meResult = await fetchCurrentUser();
    if (meResult.ok) {
      setUser(meResult.data);
      setStatus("authenticated");
      const csrfResult = await fetchCsrfToken();
      if (csrfResult.ok) {
        setCsrfTokenState(csrfResult.data.csrfToken);
        setError(null);
      } else {
        setCsrfTokenState(null);
        // Keep authenticated status from /me; CSRF fetch may fail if endpoint contract changes.
        setError(csrfResult.error);
      }
      setIsLoading(false);
      return;
    }

    setUser(null);
    setCsrfTokenState(null);
    setStatus(statusFromError(meResult.error, null));
    setError(meResult.error);
    setIsLoading(false);
  }, []);

  /**
   * Logs the user out through the backend and clears local auth state.
   *
   * Purpose:
   * - Ensure logout revokes the server-side session instead of only changing UI state.
   *
   * Inputs:
   * - None; uses in-memory CSRF token from context.
   *
   * How it works step by step:
   * 1. If no CSRF token exists, attempts to fetch one to perform a safe logout request.
   * 2. Calls backend logout endpoint with CSRF token.
   * 3. On success, clears in-memory user/csrf/status.
   * 4. On failure, clears state only for terminal session-invalid responses; otherwise keeps state and returns false.
   *
   * Output:
   * - Promise<boolean>: true when logout completed or session is already invalid.
   *
   * Errors/side effects:
   * - Network request to backend; backend clears HttpOnly session cookie on success.
   */
  const logout = useCallback(async (): Promise<boolean> => {
    let token = csrfToken;
    if (!token) {
      const csrfResult = await fetchCsrfToken();
      if (csrfResult.ok) token = csrfResult.data.csrfToken;
    }

    const result = await logoutCustomer(token);
    if (result.ok) {
      setUser(null);
      setCsrfTokenState(null);
      setStatus("anonymous");
      setError(null);
      return true;
    }

    const code = result.error.code;
    if (
      result.error.status === 401 ||
      code === "AUTH_SESSION_INVALID" ||
      code === "AUTH_SESSION_EXPIRED" ||
      code === "AUTH_SESSION_REVOKED"
    ) {
      setUser(null);
      setCsrfTokenState(null);
      setStatus("anonymous");
      setError(null);
      return true;
    }

    setError(result.error);
    return false;
  }, [csrfToken]);

  useEffect(() => {
    if (bootstrapStarted.current) return;
    bootstrapStarted.current = true;
    void refreshSession();
  }, [refreshSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      csrfToken,
      isLoading,
      error,
      refreshSession,
      logout,
      setCsrfToken
    }),
    [status, user, csrfToken, isLoading, error, refreshSession, logout, setCsrfToken]
  );

  return <CustomerAuthContext.Provider value={value}>{children}</CustomerAuthContext.Provider>;
}

/**
 * Reads the customer auth context.
 *
 * Purpose:
 * - Gives components/hooks access to session state and actions.
 *
 * Inputs:
 * - None.
 *
 * How it works step by step:
 * 1. Reads React context value.
 * 2. Throws a clear error when used outside provider to catch integration mistakes early.
 *
 * Output:
 * - `AuthContextValue`.
 *
 * Errors/limitations:
 * - Throws in development/runtime if provider is missing; this is a programmer error.
 */
export function useCustomerAuth(): AuthContextValue {
  const value = useContext(CustomerAuthContext);
  if (!value) {
    throw new Error("useCustomerAuth must be used within CustomerAuthProvider");
  }
  return value;
}
