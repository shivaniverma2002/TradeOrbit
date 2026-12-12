"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from "react";
import { SubmitButton } from "@/components/common/SubmitButton";
import { hasErrors, validateMfa, type FieldErrors } from "@/lib/validation";
import { useVendorAuth } from "@/lib/vendor-auth";
import type { LoginFailure } from "@/lib/vendor-auth-client";
import { AuthErrorNotice } from "./AuthErrorNotice";
import { AuthLoadingState } from "./AuthLoadingState";

const DIGIT_COUNT = 6;
const EMPTY_DIGITS = Array.from({ length: DIGIT_COUNT }, () => "");

function messageForFailure(failure: LoginFailure, context: "verify" | "enroll"): string {
  switch (failure.kind) {
    case "session_invalid": return "Your session is no longer valid. Sign in again.";
    case "mfa_invalid": return context === "enroll" ? "The enrollment code was invalid. Check the code and try again." : "The code was invalid. Please try again.";
    case "rate_limited": return "Too many attempts. Please wait and try again.";
    case "network": return "We could not reach the service. Check your connection and try again.";
    case "unconfigured": return "Sign-in is not configured. Set NEXT_PUBLIC_API_URL.";
    default: return context === "enroll" ? "MFA enrollment could not be completed. Please try again." : "Verification failed. Please try again.";
  }
}

function validateRecoveryCodeLocal(value: string): string | undefined {
  const code = value.trim();
  if (!code) return "Enter a recovery code.";
  if (code.length < 10 || code.length > 128) return "Use a valid recovery code.";
  return undefined;
}

function CodeDigits({ value, onChange, error, disabled, label, describedById }: {
  value: string[]; onChange: (next: string[]) => void; error?: string; disabled: boolean; label: string; describedById: string;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  function setDigit(index: number, rawValue: string) {
    const digit = rawValue.replace(/\D/g, "").slice(-1);
    const next = [...value]; next[index] = digit; onChange(next);
    if (digit && index < DIGIT_COUNT - 1) refs.current[index + 1]?.focus();
  }
  function onKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !value[index] && index > 0) { event.preventDefault(); refs.current[index - 1]?.focus(); }
    if (event.key === "ArrowLeft" && index > 0) { event.preventDefault(); refs.current[index - 1]?.focus(); }
    if (event.key === "ArrowRight" && index < DIGIT_COUNT - 1) { event.preventDefault(); refs.current[index + 1]?.focus(); }
  }
  function onPaste(index: number, event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    event.preventDefault();
    const next = [...value];
    for (let offset = 0; offset < pasted.length && index + offset < DIGIT_COUNT; offset += 1) next[index + offset] = pasted[offset] ?? "";
    onChange(next);
    refs.current[Math.min(index + pasted.length, DIGIT_COUNT - 1)]?.focus();
  }
  return (
    <div>
      <div role="group" aria-label={label} aria-describedby={error ? describedById : undefined} className="mt-3 flex gap-2">
        {value.map((digit, index) => (
          <input key={index} ref={(el) => { refs.current[index] = el; }} id={`${describedById}-d-${index}`} aria-label={`Digit ${index + 1} of ${DIGIT_COUNT}`}
            aria-invalid={Boolean(error)} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={1} value={digit} disabled={disabled}
            onChange={(e) => setDigit(index, e.target.value)} onKeyDown={(e) => onKeyDown(index, e)} onPaste={(e) => onPaste(index, e)}
            className="h-12 min-w-0 flex-1 rounded-xl border border-ink-950/10 bg-white text-center text-lg font-semibold text-ink-950 shadow-sm transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-60" />
        ))}
      </div>
      {error ? <p id={describedById} role="alert" className="mt-2 text-xs font-medium text-rose-700">{error}</p> : null}
    </div>
  );
}

export function MfaVerificationForm() {
  const router = useRouter();
  const { status: authStatus, mfaChallenge, verifyMfaCode, verifyMfaRecovery, clearMfaChallenge, startMfaEnrollment, confirmMfaEnrollment, refreshSession, logout } = useVendorAuth();
  const [digits, setDigits] = useState<string[]>(() => [...EMPTY_DIGITS]);
  const [recoveryCode, setRecoveryCode] = useState("");
  const [method, setMethod] = useState<"code" | "recovery">("code");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [enrollment, setEnrollment] = useState<{ secret: string; otpauthUri: string } | null>(null);
  const [enrollDigits, setEnrollDigits] = useState<string[]>(() => [...EMPTY_DIGITS]);
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (authStatus === "anonymous" && !mfaChallenge) router.replace("/login");
    if (authStatus === "authenticated") router.replace("/dashboard");
  }, [authStatus, mfaChallenge, router]);

  if (authStatus === "anonymous" && !mfaChallenge) return <AuthLoadingState label="Returning to sign in..." />;
  if (authStatus === "authenticated") return <AuthLoadingState label="Opening vendor workspace..." />;

  const codeValue = digits.join("");
  const enrollCodeValue = enrollDigits.join("");

  async function handleVerifySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current || !mfaChallenge) return;
    const nextErrors: FieldErrors = method === "code" ? validateMfa({ code: codeValue, recoveryCode }, "code") : { recoveryCode: validateRecoveryCodeLocal(recoveryCode) };
    setErrors(nextErrors); setFormError(null);
    if (hasErrors(nextErrors)) return;
    submittingRef.current = true; setBusy(true);
    try {
      const result = method === "code" ? await verifyMfaCode(codeValue) : await verifyMfaRecovery(recoveryCode);
      if (!result.ok) {
        setFormError(messageForFailure(result.failure, "verify"));
        if (result.failure.kind === "session_invalid") { clearMfaChallenge(); router.replace("/login"); }
        return;
      }
      router.replace("/dashboard");
    } finally { submittingRef.current = false; setBusy(false); }
  }

  async function handleStartEnrollment() {
    if (submittingRef.current) return;
    submittingRef.current = true; setBusy(true); setFormError(null);
    try {
      const result = await startMfaEnrollment();
      if (!result.ok) { setFormError(messageForFailure(result.failure, "enroll")); return; }
      setEnrollment({ secret: result.secret, otpauthUri: result.otpauthUri });
    } finally { submittingRef.current = false; setBusy(false); }
  }

  async function handleConfirmEnrollment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    const nextErrors = validateMfa({ code: enrollCodeValue, recoveryCode: "" }, "code");
    setErrors(nextErrors); setFormError(null);
    if (hasErrors(nextErrors)) return;
    submittingRef.current = true; setBusy(true);
    try {
      const result = await confirmMfaEnrollment(enrollCodeValue);
      if (!result.ok) { setFormError(messageForFailure(result.failure, "enroll")); return; }
      setRecoveryCodes(result.recoveryCodes);
      setEnrollment(null);
      setEnrollDigits([...EMPTY_DIGITS]);
    } finally { submittingRef.current = false; setBusy(false); }
  }

  if (authStatus === "mfa_enrollment_required") {
    return (
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold text-ink-950">Set up multi-factor authentication</h2>
          <p className="mt-1 text-sm text-ink-500">This account must enroll MFA before vendor access can continue.</p>
        </div>
        {formError ? <AuthErrorNotice title="MFA enrollment failed">{formError}</AuthErrorNotice> : null}
        {recoveryCodes ? (
          <div className="space-y-4">
            <AuthErrorNotice title="Save your recovery codes">Store these one-time recovery codes securely now. They will not be shown again.</AuthErrorNotice>
            <div className="rounded-xl border border-ink-950/10 bg-steel-50 p-4"><ul className="grid grid-cols-1 gap-2 font-mono text-sm text-ink-900">{recoveryCodes.map((c) => <li key={c}>{c}</li>)}</ul></div>
            <button type="button" disabled={busy} onClick={() => { setBusy(true); void refreshSession().finally(() => setBusy(false)); }} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60">{busy ? "Checking session..." : "Continue to vendor workspace"}</button>
          </div>
        ) : !enrollment ? (
          <div className="space-y-4">
            <p className="text-sm text-ink-700">Generate an authenticator secret for this account, then confirm a 6-digit code from your authenticator app.</p>
            <button type="button" disabled={busy} onClick={() => void handleStartEnrollment()} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60">{busy ? "Starting..." : "Start MFA enrollment"}</button>
          </div>
        ) : (
          <form noValidate onSubmit={handleConfirmEnrollment} className="space-y-4">
            <div className="rounded-xl border border-ink-950/10 bg-steel-50 p-4 text-sm">
              <p className="font-medium text-ink-950">Authenticator setup</p>
              <p className="mt-2 text-ink-700">Add this account in your authenticator app using the secret below, then enter the current 6-digit code.</p>
              <p className="mt-3 break-all font-mono text-xs text-ink-900"><span className="font-semibold text-ink-700">Secret: </span>{enrollment.secret}</p>
              <p className="mt-2 break-all font-mono text-xs text-ink-900"><span className="font-semibold text-ink-700">OTPAuth URI: </span>{enrollment.otpauthUri}</p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-ink-950">Confirm enrollment code</h3>
              <CodeDigits value={enrollDigits} onChange={(next) => { setEnrollDigits(next); setErrors((c) => ({ ...c, code: undefined })); setFormError(null); }} error={errors.code} disabled={busy} label="Six-digit enrollment code" describedById="enroll-code-error" />
            </div>
            {busy ? <AuthLoadingState label="Confirming enrollment..." /> : null}
            <SubmitButton label="Confirm MFA enrollment" busyLabel="Confirming..." isBusy={busy} />
          </form>
        )}
        <button type="button" onClick={() => { void logout().then(() => router.replace("/login")); }} className="block w-full text-center text-sm font-semibold text-brand-700 transition hover:text-brand-900">Sign out</button>
      </div>
    );
  }

  if (!mfaChallenge) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-ink-950">Additional verification required</h2>
        <p className="text-sm text-ink-700">Your session needs multi-factor verification, but no active challenge was found. Sign in again to continue.</p>
        <button type="button" onClick={() => router.replace("/login")} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white">Return to sign in</button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-ink-950">Verify your sign in</h2>
        <p className="mt-1 text-sm text-ink-500">Enter the code from your authenticator app, or use a recovery code.</p>
      </div>
      {formError ? <AuthErrorNotice title="Verification failed">{formError}</AuthErrorNotice> : null}
      {method === "code" ? (
        <form noValidate onSubmit={handleVerifySubmit} aria-labelledby="mfa-code-heading" aria-busy={busy} className="space-y-5">
          <div>
            <h3 id="mfa-code-heading" className="text-base font-semibold text-ink-950">Authenticator code</h3>
            <CodeDigits value={digits} onChange={(next) => { setDigits(next); setErrors((c) => ({ ...c, code: undefined })); setFormError(null); }} error={errors.code} disabled={busy} label="Six-digit verification code" describedById="mfa-code-error" />
          </div>
          {busy ? <AuthLoadingState label="Verifying code..." /> : null}
          <SubmitButton label="Verify code" busyLabel="Verifying..." isBusy={busy} />
          <button type="button" onClick={() => { setMethod("recovery"); setFormError(null); setErrors({}); }} className="block w-full text-center text-sm font-semibold text-brand-700 transition hover:text-brand-900">Use a recovery code instead</button>
        </form>
      ) : (
        <form noValidate onSubmit={handleVerifySubmit} className="space-y-4">
          <div>
            <label htmlFor="vendor-recovery-code" className="block text-sm font-semibold text-ink-900">Recovery code</label>
            <input id="vendor-recovery-code" value={recoveryCode} disabled={busy} onChange={(e) => { setRecoveryCode(e.target.value); setErrors((c) => ({ ...c, recoveryCode: undefined })); setFormError(null); }}
              className="mt-2 h-12 w-full rounded-2xl border border-ink-950/10 bg-white px-4 text-ink-950 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100" autoComplete="one-time-code" />
            {errors.recoveryCode ? <p className="mt-2 text-xs font-medium text-rose-700">{errors.recoveryCode}</p> : null}
          </div>
          {busy ? <AuthLoadingState label="Verifying recovery code..." /> : null}
          <SubmitButton label="Verify recovery code" busyLabel="Verifying..." isBusy={busy} />
          <button type="button" onClick={() => { setMethod("code"); setFormError(null); setErrors({}); }} className="block w-full text-center text-sm font-semibold text-brand-700 transition hover:text-brand-900">Use an authenticator code instead</button>
        </form>
      )}
      <button type="button" onClick={() => { clearMfaChallenge(); router.push("/login"); }} className="block w-full text-center text-sm font-semibold text-brand-700 transition hover:text-brand-900">Return to sign in</button>
    </div>
  );
}
