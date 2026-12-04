"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { PasswordField } from "@/components/common/PasswordField";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextField } from "@/components/common/TextField";
import { hasErrors, validateLogin, type FieldErrors } from "@/lib/validation";
import { AuthErrorNotice } from "./AuthErrorNotice";
import { AuthLoadingState } from "./AuthLoadingState";
import { useAuthPreview, type AuthPreviewStatus } from "./AuthPreviewContext";

// Narrows the shared status union to the two next-step screens that can be opened from here.
type PreviewTarget = Exclude<AuthPreviewStatus, "idle">;

/**
 * FUNCTION: LoginForm
 *
 * PURPOSE:
 * Renders the preview administrator sign-in form. It validates field shape
 * locally, simulates a failed sign-in response, and offers buttons that set
 * shared preview state and navigate to the MFA or verification preview.
 *
 * INPUT:
 * - None
 *
 * HOW IT WORKS:
 * 1. Holds identifier, password, field errors, busy status, and a flag for
 *    the simulated credentials notice in local state.
 * 2. Keeps refs to both inputs so validation failures can move focus to the
 *    first invalid field.
 * 3. Reads `startPreview` from the auth preview context and gets a router for
 *    preview navigation.
 * 4. Uses `handleSubmit` for local validation and the simulated error flow.
 * 5. Uses `openPreview` from two explicit preview-navigation buttons.
 *
 * OUTPUT:
 * A form with identifier/password fields, inline errors, a busy indicator, a
 * submit button, and a fieldset of preview navigation buttons.
 *
 * USED IN:
 * Rendered by `app/login/page.tsx` inside `AuthLayout`; `AdminLoginForm`
 * re-exports this same component under an alias.
 *
 * IMPORTANT NOTES:
 * This is a client component (`"use client"`). The credentials are never sent
 * anywhere: there is no backend request, no session, and no real failure. The
 * shared context status only selects which documented preview screen is shown.
 */
export function LoginForm() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "busy">("idle");
  const [showCredentialsError, setShowCredentialsError] = useState(false);
  const identifierRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { startPreview } = useAuthPreview();

  /**
   * FUNCTION: handleSubmit
   *
   * PURPOSE:
   * Handles sign-in form submission by validating input shape locally and
   * simulating the delayed generic failure shown in this preview.
   *
   * INPUT:
   * - event: `FormEvent<HTMLFormElement>` from the form's submit event.
   *
   * HOW IT WORKS:
   * 1. Prevents the browser's default form submission.
   * 2. Calls `validateLogin({ identifier, password })` and stores the errors.
   * 3. Hides any previous simulated credentials notice.
   * 4. If errors exist, focuses the identifier or password input and returns.
   * 5. Otherwise sets the busy state and schedules clearing it while showing
   *    the preview-only credentials notice.
   *
   * OUTPUT:
   * `void`. The user sees inline field errors, or a busy state followed by an
   * `AuthErrorNotice`; no page navigation occurs.
   *
   * USED IN:
   * Wired to the `<form>` element's `onSubmit` handler.
   *
   * IMPORTANT NOTES:
   * `validateLogin` is a frontend shape check, not authentication. The delayed
   * message is deliberately generic and does not verify any credentials.
   */
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateLogin({ identifier, password });
    setErrors(nextErrors);
    setShowCredentialsError(false);

    if (hasErrors(nextErrors)) {
      if (nextErrors.identifier) identifierRef.current?.focus();
      else passwordRef.current?.focus();
      return;
    }

    setStatus("busy");
    /**
     * FUNCTION: simulated sign-in timeout callback
     *
     * PURPOSE:
     * Ends the brief busy state and reveals the preview-only credentials
     * notice after submit validation passes.
     *
     * INPUT:
     * - None
     *
     * HOW IT WORKS:
     * 1. Runs after 350ms via `window.setTimeout`.
     * 2. Resets `status` to `"idle"` so the submit button returns to normal.
     * 3. Sets `showCredentialsError` to `true`, rendering `AuthErrorNotice`.
     *
     * OUTPUT:
     * `void`. The user sees the generic preview failure message.
     *
     * USED IN:
     * Scheduled by `handleSubmit` after `validateLogin` reports no errors.
     *
     * IMPORTANT NOTES:
     * This is a simulated response only: no backend call, account lookup, or
     * session creation takes place.
     */
    window.setTimeout(() => {
      setStatus("idle");
      setShowCredentialsError(true);
    }, 350);
  }

  /**
   * FUNCTION: openPreview
   *
   * PURPOSE:
   * Records which next-step preview should be active and navigates to the
   * corresponding documented screen.
   *
   * INPUT:
   * - target: `PreviewTarget`, i.e. `Exclude<AuthPreviewStatus, "idle">`;
   *   either `"MFA_REQUIRED"` or `"VERIFICATION_REQUIRED"`.
   *
   * HOW IT WORKS:
   * 1. Calls `startPreview(target)` so the provider exposes that status.
   * 2. Pushes `/mfa` for `"MFA_REQUIRED"`, otherwise `/verify-email`.
   *
   * OUTPUT:
   * `void`. The route changes and the destination reads the shared status.
   *
   * USED IN:
   * Called by both buttons in the "Preview navigation" fieldset.
   *
   * IMPORTANT NOTES:
   * This is preview navigation, not a successful sign-in. Credential inputs
   * are ignored, and the destination screens guard against being opened with
   * an `idle` status.
   */
  function openPreview(target: PreviewTarget) {
    startPreview(target);
    router.push(target === "MFA_REQUIRED" ? "/mfa" : "/verify-email");
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-labelledby="login-heading"
      aria-busy={status === "busy"}
      className="space-y-5"
    >
      <div>
        <h2 id="login-heading" className="text-xl font-semibold text-ink-950">
          Administrator sign in
        </h2>
        <p className="mt-1 text-sm text-ink-500">
          Authorized operations accounts only. No credentials are sent in this
          preview.
        </p>
      </div>

      {showCredentialsError && (
        <AuthErrorNotice title="Preview only — sign-in was not attempted">
          The email or password is incorrect. No backend request was made and no
          session was created.
        </AuthErrorNotice>
      )}

      <TextField
        ref={identifierRef}
        id="login-identifier"
        label="Email or phone"
        autoComplete="username"
        placeholder="admin@example.com"
        value={identifier}
        onChange={(event) => {
          /**
           * FUNCTION: identifier onChange callback
           *
           * PURPOSE:
           * Keeps the controlled email/phone input in sync and removes stale
           * feedback while the user edits it.
           *
           * INPUT:
           * - event: `ChangeEvent<HTMLInputElement>`; `target.value` is the new
           *   identifier string.
           *
           * HOW IT WORKS:
           * 1. Stores the typed value in `identifier`.
           * 2. Clears only the identifier error via a functional state updater.
           * 3. Hides the simulated credentials notice.
           *
           * OUTPUT:
           * `void`. The field shows the new value and old feedback is cleared.
           *
           * USED IN:
           * Wired to the identifier `TextField`'s `onChange` prop.
           *
           * IMPORTANT NOTES:
           * Validation is deferred to submit. The functional updater preserves
           * errors for the password field.
           */
          setIdentifier(event.target.value);
          // Clears only the identifier error so password errors remain intact.
          setErrors((current) => ({ ...current, identifier: undefined }));
          setShowCredentialsError(false);
        }}
        error={errors.identifier}
      />
      <PasswordField
        id="login-password"
        label="Password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => {
          /**
           * FUNCTION: password onChange callback
           *
           * PURPOSE:
           * Keeps the controlled password input in sync and clears stale feedback
           * as soon as the user edits it.
           *
           * INPUT:
           * - event: `ChangeEvent<HTMLInputElement>`; `target.value` is the new
           *   password string.
           *
           * HOW IT WORKS:
           * 1. Stores the typed value in `password`.
           * 2. Clears only the password error with a functional state updater.
           * 3. Hides the simulated credentials notice.
           *
           * OUTPUT:
           * `void`. The field shows the new value and old feedback is cleared.
           *
           * USED IN:
           * Wired to the `PasswordField`'s `onChange` prop.
           *
           * IMPORTANT NOTES:
           * The value stays in component state for the preview only; it is not
           * logged, persisted, or sent to a backend.
           */
          setPassword(event.target.value);
          // Clears only the password error so identifier errors remain intact.
          setErrors((current) => ({ ...current, password: undefined }));
          setShowCredentialsError(false);
        }}
        error={errors.password}
        hint="Administrative roles normally require multi-factor authentication."
      />

      <div className="flex items-center justify-end">
        <Link
          href="/forgot-password"
          className="text-sm font-semibold text-brand-700 transition hover:text-brand-900"
        >
          Forgot password?
        </Link>
      </div>

      {status === "busy" && (
        <AuthLoadingState label="Checking preview details..." />
      )}
      <SubmitButton
        label="Sign in (preview)"
        busyLabel="Checking details..."
        isBusy={status === "busy"}
      />

      <fieldset className="rounded-lg border border-steel-200 bg-steel-50 p-4">
        <legend className="px-1 text-xs font-medium text-ink-500">
          Preview navigation
        </legend>
        <p className="text-xs leading-5 text-ink-500">
          View a documented next-step screen without sending credentials.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() =>
              /**
               * FUNCTION: MFA preview button onClick callback
               *
               * PURPOSE:
               * Opens the MFA-required preview screen without submitting the form.
               *
               * INPUT:
               * - None; the target is fixed by the closure.
               *
               * HOW IT WORKS:
               * 1. Calls `openPreview("MFA_REQUIRED")`.
               * 2. That sets the shared status and pushes `/mfa`.
               *
               * OUTPUT:
               * `void`. The user lands on the MFA preview form.
               *
               * USED IN:
               * Wired to the "MFA required preview" button.
               *
               * IMPORTANT NOTES:
               * `type="button"` prevents form submission, and no credential value
               * is used or transmitted.
               */
              openPreview("MFA_REQUIRED")
            }
            className="rounded-lg border border-steel-200 bg-white px-3 py-2 text-[13px] font-medium text-brand-700 transition hover:bg-steel-50"
          >
            MFA required preview
          </button>
          <button
            type="button"
            onClick={() =>
              /**
               * FUNCTION: verification preview button onClick callback
               *
               * PURPOSE:
               * Opens the email-verification-required preview screen without
               * submitting the form.
               *
               * INPUT:
               * - None; the target is fixed by the closure.
               *
               * HOW IT WORKS:
               * 1. Calls `openPreview("VERIFICATION_REQUIRED")`.
               * 2. That sets the shared status and pushes `/verify-email`.
               *
               * OUTPUT:
               * `void`. The user lands on the verification preview notice.
               *
               * USED IN:
               * Wired to the "Verification required preview" button.
               *
               * IMPORTANT NOTES:
               * `type="button"` avoids triggering validation or submit handlers.
               * No verification email is sent.
               */
              openPreview("VERIFICATION_REQUIRED")
            }
            className="rounded-lg border border-steel-200 bg-white px-3 py-2 text-[13px] font-medium text-brand-700 transition hover:bg-steel-50"
          >
            Verification required preview
          </button>
        </div>
      </fieldset>

      <div className="border-t border-steel-200 pt-4">
        <Link
          href="/unauthorized"
          className="text-sm text-ink-500 transition hover:text-ink-900"
        >
          Access help
        </Link>
      </div>
    </form>
  );
}
