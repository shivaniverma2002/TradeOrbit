"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { AuthProfile, LoginApiResponse, MfaVerifyResponse, VendorAuthStatus, VendorSessionState } from "./vendor-auth-types";
import {
  confirmMfaEnrollment as confirmMfaEnrollmentApi,
  fetchCsrfToken,
  fetchCurrentProfile,
  hasVendorPortalPermission,
  loginVendor,
  logoutVendor,
  mapLoginFailure,
  recoverMfaChallenge,
  startMfaEnrollment as startMfaEnrollmentApi,
  verifyMfaChallenge,
  type LoginFailure,
  type LoginResult
} from "./vendor-auth-client";

type MfaChallenge = { challengeToken: string; enrollmentRequired?: boolean };

export type VendorAuthContextValue = {
  status: VendorAuthStatus;
  isLoading: boolean;
  profile: AuthProfile | null;
  csrfToken: string | null;
  setCsrfToken: (token: string | null) => void;
  mfaChallenge: MfaChallenge | null;
  session: VendorSessionState;
  error: { code?: string; message?: string } | null;
  refreshSession: () => Promise<void>;
  login: (identifier: string, password: string) => Promise<LoginResult & { status?: string }>;
  verifyMfaCode: (code: string) => Promise<{ ok: true } | { ok: false; failure: LoginFailure }>;
  verifyMfaRecovery: (recoveryCode: string) => Promise<{ ok: true } | { ok: false; failure: LoginFailure }>;
  startMfaEnrollment: () => Promise<{ ok: true; secret: string; otpauthUri: string } | { ok: false; failure: LoginFailure }>;
  confirmMfaEnrollment: (code: string) => Promise<{ ok: true; recoveryCodes: string[] } | { ok: false; failure: LoginFailure }>;
  clearMfaChallenge: () => void;
  logout: () => Promise<boolean>;
};

const VendorAuthContext = createContext<VendorAuthContextValue | null>(null);

function asData<T>(v: unknown): T {
  if (v && typeof v === "object" && "data" in (v as object)) return (v as { data: T }).data;
  return v as T;
}

function forbiddenReasonFromCode(code?: string): "vendor_not_approved" | "vendor_context_unavailable" | "forbidden" {
  if (code === "AUTHZ_FORBIDDEN" || code === "FORBIDDEN") return "vendor_context_unavailable";
  return "forbidden";
}

export function VendorAuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<VendorAuthStatus>("unknown");
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<AuthProfile | null>(null);
  const [csrfToken, setCsrfToken] = useState<string | null>(null);
  const [mfaChallenge, setMfaChallenge] = useState<MfaChallenge | null>(null);
  const [error, setError] = useState<{ code?: string; message?: string } | null>(null);
  // Generation guard: prevents a timed-out/superseded bootstrap from overwriting newer state.
  const sessionReqId = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      sessionReqId.current += 1; // invalidate in-flight work on unmount
    };
  }, []);

  const refreshSession = useCallback(async () => {
    const reqId = ++sessionReqId.current;
    setIsLoading(true);
    setError(null);

    let hardTimeoutId: ReturnType<typeof setTimeout> | null = null;
    const hardTimeout = new Promise<{ timeout: true }>((resolve) => {
      hardTimeoutId = setTimeout(() => resolve({ timeout: true }), 12000);
    });

    const run = (async (): Promise<{ applied: boolean }> => {
      const me = await fetchCurrentProfile();
      if (reqId !== sessionReqId.current || !mountedRef.current) return { applied: false };

      if (!me.ok) {
        setProfile(null);
        setCsrfToken(null);
        const code = me.error.code;
        // Distinguish network/API failures from real unauthenticated responses.
        if (code === "NETWORK_ERROR") {
          setError({ code, message: me.error.message });
          setStatus("error");
          setMfaChallenge(null);
          return { applied: true };
        }
        if (code === "AUTH_EMAIL_UNVERIFIED_RESTRICTED") {
          setStatus("verification_required");
          setMfaChallenge(null);
        } else if (code === "AUTH_MFA_REQUIRED") {
          setStatus("mfa_required");
        } else if (code === "AUTH_MFA_ENROLLMENT_REQUIRED") {
          setStatus("mfa_enrollment_required");
        } else {
          // 401/session invalid/expired/revoked/missing cookie -> unauthenticated.
          setStatus("anonymous");
          setMfaChallenge(null);
        }
        return { applied: true };
      }

      const csrf = await fetchCsrfToken();
      if (reqId !== sessionReqId.current || !mountedRef.current) return { applied: false };
      setCsrfToken(csrf.ok ? asData<{ csrfToken: string }>(csrf.data).csrfToken ?? null : null);
      const p = asData<AuthProfile>(me.data);
      setProfile(p);
      if (!hasVendorPortalPermission(p)) {
        setStatus("forbidden");
        return { applied: true };
      }
      setStatus("authenticated");
      return { applied: true };
    })();

    try {
      const result = await Promise.race([run, hardTimeout]);
      if (hardTimeoutId) clearTimeout(hardTimeoutId);
      if (reqId !== sessionReqId.current || !mountedRef.current) return;

      if ("timeout" in result) {
        // Invalidate the in-flight run so it cannot overwrite this error state.
        sessionReqId.current += 1;
        setProfile(null);
        setCsrfToken(null);
        setMfaChallenge(null);
        setError({ code: "NETWORK_ERROR", message: "Unable to confirm session. Please try again." });
        setStatus("error");
        setIsLoading(false);
        return;
      }

      if (result.applied) setIsLoading(false);
    } catch {
      if (hardTimeoutId) clearTimeout(hardTimeoutId);
      if (reqId !== sessionReqId.current || !mountedRef.current) return;
      setProfile(null);
      setCsrfToken(null);
      setMfaChallenge(null);
      setError({ code: "NETWORK_ERROR", message: "Unable to confirm session. Please try again." });
      setStatus("error");
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { void refreshSession(); }, [refreshSession]);

  const login = useCallback(async (identifier: string, password: string): Promise<LoginResult & { status?: string }> => {
    const result = await loginVendor(identifier, password);
    if (!result.ok) return result;
    const payload = asData<LoginApiResponse>(result.data);
    if (payload.status === "AUTHENTICATED") {
      setCsrfToken(payload.csrfToken ?? null);
      setMfaChallenge(null);
      await refreshSession();
      return { ...result, status: payload.status };
    }
    if (payload.status === "MFA_REQUIRED" || payload.status === "MFA_ENROLLMENT_REQUIRED") {
      setMfaChallenge({ challengeToken: payload.challengeToken ?? "", enrollmentRequired: payload.status === "MFA_ENROLLMENT_REQUIRED" });
      setCsrfToken(payload.csrfToken ?? null);
      setStatus(payload.status === "MFA_ENROLLMENT_REQUIRED" ? "mfa_enrollment_required" : "mfa_required");
      return { ...result, status: payload.status };
    }
    if (payload.status === "VERIFICATION_REQUIRED") {
      setStatus("verification_required");
      return { ...result, status: payload.status };
    }
    return { ...result, status: payload.status };
  }, [refreshSession]);

  const verifyMfaCode = useCallback(async (code: string) => {
    if (!mfaChallenge?.challengeToken) return { ok: false as const, failure: { kind: "session_invalid" as const, code: "AUTH_SESSION_INVALID" } };
    const result = await verifyMfaChallenge(mfaChallenge.challengeToken, code.trim());
    if (!result.ok) return { ok: false as const, failure: mapLoginFailure(result.error) };
    const d = asData<MfaVerifyResponse>(result.data);
    if (d?.status === "MFA_ENROLLMENT_REQUIRED") { setStatus("mfa_enrollment_required"); return { ok: true as const }; }
    if (d?.csrfToken) setCsrfToken(d.csrfToken);
    setMfaChallenge(null);
    await refreshSession();
    return { ok: true as const };
  }, [mfaChallenge, refreshSession]);

  const verifyMfaRecovery = useCallback(async (recoveryCode: string) => {
    if (!mfaChallenge?.challengeToken) return { ok: false as const, failure: { kind: "session_invalid" as const, code: "AUTH_SESSION_INVALID" } };
    const result = await recoverMfaChallenge(mfaChallenge.challengeToken, recoveryCode.trim());
    if (!result.ok) return { ok: false as const, failure: mapLoginFailure(result.error) };
    const d = asData<MfaVerifyResponse>(result.data);
    if (d?.status === "MFA_ENROLLMENT_REQUIRED") { setStatus("mfa_enrollment_required"); return { ok: true as const }; }
    if (d?.csrfToken) setCsrfToken(d.csrfToken);
    setMfaChallenge(null);
    await refreshSession();
    return { ok: true as const };
  }, [mfaChallenge, refreshSession]);

  const startMfaEnrollment = useCallback(async () => {
    let token = csrfToken;
    let result = await startMfaEnrollmentApi(token);
    if (!result.ok && (result.error.code === "AUTH_CSRF_INVALID" || result.error.code === "CSRF_INVALID")) {
      const c = await fetchCsrfToken();
      if (c.ok) { token = asData<{ csrfToken: string }>(c.data).csrfToken ?? null; setCsrfToken(token); result = await startMfaEnrollmentApi(token); }
    }
    if (!result.ok) return { ok: false as const, failure: mapLoginFailure(result.error) };
    const d = asData<{ secret: string; otpauthUri: string }>(result.data);
    return { ok: true as const, secret: d.secret, otpauthUri: d.otpauthUri };
  }, [csrfToken]);

  const confirmMfaEnrollment = useCallback(async (code: string) => {
    let token = csrfToken;
    let result = await confirmMfaEnrollmentApi(token, code.trim());
    if (!result.ok && (result.error.code === "AUTH_CSRF_INVALID" || result.error.code === "CSRF_INVALID")) {
      const c = await fetchCsrfToken();
      if (c.ok) { token = asData<{ csrfToken: string }>(c.data).csrfToken ?? null; setCsrfToken(token); result = await confirmMfaEnrollmentApi(token, code.trim()); }
    }
    if (!result.ok) return { ok: false as const, failure: mapLoginFailure(result.error) };
    const d = asData<{ recoveryCodes: string[]; csrfToken?: string }>(result.data);
    if (d?.csrfToken) setCsrfToken(d.csrfToken);
    return { ok: true as const, recoveryCodes: (d?.recoveryCodes ?? []) as string[] };
  }, [csrfToken]);

  const clearMfaChallenge = useCallback(() => { setMfaChallenge(null); setStatus("anonymous"); }, []);

  const logout = useCallback(async (): Promise<boolean> => {
    let token = csrfToken;
    if (!token) { const c = await fetchCsrfToken(); token = c.ok ? asData<{ csrfToken: string }>(c.data).csrfToken ?? null : null; }
    if (token) {
      const result = await logoutVendor(token);
      if (!result.ok && (result.error.code === "AUTH_CSRF_INVALID" || result.error.code === "CSRF_INVALID")) {
        const refreshed = await fetchCsrfToken();
        if (refreshed.ok) await logoutVendor(asData<{ csrfToken: string }>(refreshed.data).csrfToken ?? null);
      }
    }
    setProfile(null);
    setCsrfToken(null);
    setMfaChallenge(null);
    setStatus("anonymous");
    router.replace("/login");
    return true;
  }, [csrfToken, router]);

  const session = useMemo<VendorSessionState>(() => {
    if (isLoading || status === "unknown") return { state: "loading" };
    if (status === "authenticated" && profile) return { state: "authenticated", profile, csrfToken };
    if (status === "mfa_required" || status === "mfa_enrollment_required") return { state: "mfa_required", enrollmentRequired: status === "mfa_enrollment_required" || !!mfaChallenge?.enrollmentRequired };
    if (status === "verification_required") return { state: "verification_required" };
    if (status === "forbidden") return { state: "forbidden", reason: profile && !hasVendorPortalPermission(profile) ? "not_vendor" : "forbidden" };
    if (status === "error") return { state: "error", message: error?.message ?? "Unable to reach the server." };
    return { state: "unauthenticated" };
  }, [isLoading, status, profile, csrfToken, mfaChallenge, error]);

  const value = useMemo<VendorAuthContextValue>(() => ({
    status, isLoading, profile, csrfToken, setCsrfToken, mfaChallenge, session, error,
    refreshSession, login, verifyMfaCode, verifyMfaRecovery, startMfaEnrollment, confirmMfaEnrollment, clearMfaChallenge, logout
  }), [status, isLoading, profile, csrfToken, mfaChallenge, session, error, refreshSession, login, verifyMfaCode, verifyMfaRecovery, startMfaEnrollment, confirmMfaEnrollment, clearMfaChallenge, logout]);

  return <VendorAuthContext.Provider value={value}>{children}</VendorAuthContext.Provider>;
}

export function useVendorAuth(): VendorAuthContextValue {
  const ctx = useContext(VendorAuthContext);
  if (!ctx) throw new Error("useVendorAuth must be used within VendorAuthProvider");
  return ctx;
}
