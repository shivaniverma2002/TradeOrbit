"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { PasswordField } from "@/components/common/PasswordField";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextField } from "@/components/common/TextField";
import { useVendorAuth } from "@/lib/vendor-auth";
import type { LoginFailure } from "@/lib/vendor-auth-client";
import { hasErrors, validateLogin, type FieldErrors } from "@/lib/validation";
import { AuthErrorNotice } from "./AuthErrorNotice";
import { AuthLoadingState } from "./AuthLoadingState";

function messageForFailure(failure: LoginFailure): string {
  switch (failure.kind) {
    case "unconfigured": return "Sign-in is not configured. Set NEXT_PUBLIC_API_URL for the vendor web app.";
    case "network": return "We could not reach the sign-in service. Check your connection and try again.";
    case "rate_limited": return "Too many attempts. Please wait before trying again.";
    case "email_unverified": return "Your account requires verification before vendor access can continue.";
    case "invalid_credentials": return "Sign-in failed. Check your details and try again.";
    case "session_invalid": return "Your session is no longer valid. Please sign in again.";
    case "mfa_invalid": return "The verification code was invalid or expired. Please try again.";
    case "forbidden": return "This account is not authorized for vendor access.";
    default: return "We could not sign you in right now. Please try again.";
  }
}

export function LoginForm() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const identifierRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next");
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  const { login } = useVendorAuth();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    const nextErrors = validateLogin({ identifier, password });
    setErrors(nextErrors);
    setFormError(null);
    if (hasErrors(nextErrors)) {
      if (nextErrors.identifier) identifierRef.current?.focus(); else passwordRef.current?.focus();
      return;
    }
    submittingRef.current = true;
    setBusy(true);
    try {
      const result = await login(identifier.trim(), password);
      if (!result.ok) { setFormError(messageForFailure(result.failure)); return; }
      if (result.status === "AUTHENTICATED") { router.replace(safeNext); return; }
      if (result.status === "MFA_REQUIRED" || result.status === "MFA_ENROLLMENT_REQUIRED") { router.push("/mfa"); return; }
      if (result.status === "VERIFICATION_REQUIRED") { setFormError("Email verification is required before this account can continue."); return; }
      setFormError("We could not sign you in right now. Please try again.");
    } catch {
      setFormError("We could not sign you in right now. Please try again.");
    } finally {
      submittingRef.current = false;
      setBusy(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-labelledby="vendor-login-heading" aria-busy={busy} className="space-y-5">
      <div>
        <h2 id="vendor-login-heading" className="text-xl font-semibold text-ink-950">Seller sign in</h2>
        <p className="mt-1 text-sm text-ink-500">Use the email or phone linked to your TradeOrbit account.</p>
      </div>
      {formError ? <AuthErrorNotice title="Sign-in failed">{formError}</AuthErrorNotice> : null}
      <TextField ref={identifierRef} id="vendor-login-identifier" label="Email or phone" autoComplete="username" autoCapitalize="none" spellCheck={false}
        placeholder="you@example.com" value={identifier} disabled={busy}
        onChange={(event) => { setIdentifier(event.target.value); setErrors((c) => ({ ...c, identifier: undefined })); setFormError(null); }}
        error={errors.identifier} />
      <PasswordField ref={passwordRef} id="vendor-login-password" label="Password" autoComplete="current-password" value={password} disabled={busy}
        onChange={(event) => { setPassword(event.target.value); setErrors((c) => ({ ...c, password: undefined })); setFormError(null); }}
        error={errors.password} hint="Privileged seller accounts require multi-factor authentication after sign-in." />
      <div className="flex items-center justify-end">
        <Link href="/forgot-password" className="text-sm font-semibold text-brand-700 transition hover:text-brand-900">Forgot password?</Link>
      </div>
      {busy ? <AuthLoadingState label="Signing in..." /> : null}
      <SubmitButton label="Continue securely" busyLabel="Signing in..." isBusy={busy} />
      <p className="text-center text-sm text-ink-500">New to TradeOrbit? <Link href="/register" className="font-semibold text-brand-700 transition hover:text-brand-900">Become a seller</Link></p>
    </form>
  );
}
