"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FormNotice } from "@/components/common/FormNotice";
import { AuthErrorNotice } from "./AuthErrorNotice";
import { AuthLoadingState } from "./AuthLoadingState";
import { useAuthPreview } from "./AuthPreviewContext";

// Drives which preview-only verification message and actions are visible.
type PreviewState = "required" | "success" | "expired";

/**
 * FUNCTION: VerificationNotice
 *
 * PURPOSE:
 * Renders the email-verification-required preview screen. It shows one of
 * three documented states, simulates a resend action, and returns the user to
 * sign-in while clearing the shared preview status.
 *
 * INPUT:
 * - None
 *
 * HOW IT WORKS:
 * 1. Stores the current preview state and a resend busy flag in local state.
 * 2. Reads `status` and `clearPreview` from the auth preview context and uses
 *    the router for guarded navigation.
 * 3. An effect redirects to `/login` unless the context status is
 *    `"VERIFICATION_REQUIRED"`.
 * 4. `handleResend` simulates a short delay before showing the success state.
 * 5. State toggles let the user inspect required, accepted, and expired
 *    notice variants without contacting a backend.
 *
 * OUTPUT:
 * A verification notice panel with a resend button, state toggles, and a
 * return-to-sign-in control. While the context status is wrong, it renders a
 * transient loading state during redirect.
 *
 * USED IN:
 * Rendered by `app/verify-email/page.tsx` inside `AuthLayout`.
 *
 * IMPORTANT NOTES:
 * This is a client component (`"use client"`). The resend action and state
 * changes are preview-only: no email is sent, no link is verified, and no
 * account state changes. The generic messaging reflects that a connected
 * backend must not reveal account existence.
 */
export function VerificationNotice() {
  const [previewState, setPreviewState] = useState<PreviewState>("required");
  const [isResending, setIsResending] = useState(false);
  const router = useRouter();
  const { status, clearPreview } = useAuthPreview();

  /**
   * FUNCTION: useEffect callback for preview guard
   *
   * PURPOSE:
   * Sends the user back to sign-in if this screen is opened without the
   * `"VERIFICATION_REQUIRED"` preview status.
   *
   * INPUT:
   * - None directly; the callback closes over `status` and `router`.
   *
   * HOW IT WORKS:
   * 1. Compares the context status with `"VERIFICATION_REQUIRED"`.
   * 2. Calls `router.replace("/login")` when they do not match.
   * 3. Re-runs when `status` or `router` changes.
   *
   * OUTPUT:
   * `void`. A route change occurs for an inactive preview.
   *
   * USED IN:
   * Runs on mount and on context/router changes while this notice is mounted.
   *
   * IMPORTANT NOTES:
   * This is preview-state gating, not authentication. `replace` avoids leaving
   * a stale preview screen in the history; a loading label is shown until
   * navigation completes.
   */
  useEffect(() => {
    if (status !== "VERIFICATION_REQUIRED") router.replace("/login");
  }, [status, router]);

  // While the context does not select verification, show a transient status instead of the notice.
  if (status !== "VERIFICATION_REQUIRED") {
    return <AuthLoadingState label="Returning to sign in..." />;
  }

  /**
   * FUNCTION: handleResend
   *
   * PURPOSE:
   * Simulates pressing the resend-verification button by briefly showing a
   * busy state and then the generic preview confirmation.
   *
   * INPUT:
   * - None; it is used directly as a click handler.
   *
   * HOW IT WORKS:
   * 1. Sets `isResending` to `true`, disabling the button and showing a loading
   *    state.
   * 2. Schedules a 350ms timeout that clears `isResending`.
   * 3. Sets `previewState` to `"success"` so the confirmation notice appears.
   *
   * OUTPUT:
   * `void`. The button label changes while busy, then the success notice is
   * displayed.
   *
   * USED IN:
   * Wired to the "Resend verification (preview)" button.
   *
   * IMPORTANT NOTES:
   * No message is sent and no account is looked up. The confirmation is
   * deliberately generic in a connected flow to avoid account enumeration.
   */
  function handleResend() {
    setIsResending(true);
    /**
     * FUNCTION: simulated resend timeout callback
     *
     * PURPOSE:
     * Ends the resend busy state and switches the preview to its success
     * notice after a short delay.
     *
     * INPUT:
     * - None
     *
     * HOW IT WORKS:
     * 1. Runs after 350ms via `window.setTimeout`.
     * 2. Sets `isResending` back to `false`.
     * 3. Sets `previewState` to `"success"`.
     *
     * OUTPUT:
     * `void`. The user sees the generic preview confirmation.
     *
     * USED IN:
     * Scheduled by `handleResend` when the resend button is clicked.
     *
     * IMPORTANT NOTES:
     * This is a simulated response; it does not mean an email was delivered or
     * that an address was verified.
     */
    window.setTimeout(() => {
      setIsResending(false);
      setPreviewState("success");
    }, 350);
  }

  /**
   * FUNCTION: selectPreviewState
   *
   * PURPOSE:
   * Applies one of the documented verification preview states and cancels any
   * in-progress resend simulation.
   *
   * INPUT:
   * - next: `PreviewState`, one of `"required"`, `"success"`, or `"expired"`.
   *
   * HOW IT WORKS:
   * 1. Stores the chosen state in `previewState`.
   * 2. Sets `isResending` to `false` so a pending busy presentation stops
   *    being shown.
   *
   * OUTPUT:
   * `void`. The notice and toggle styling update to the selected state.
   *
   * USED IN:
   * Wired to each button in the "Preview state" fieldset.
   *
   * IMPORTANT NOTES:
   * This does not cancel a timeout already scheduled by `handleResend`; it
   * only changes the rendered state. All states are simulated and no backend
   * verification is attempted.
   */
  function selectPreviewState(next: PreviewState) {
    setPreviewState(next);
    setIsResending(false);
  }

  /**
   * FUNCTION: returnToSignIn
   *
   * PURPOSE:
   * Clears the active verification preview status and navigates back to the
   * sign-in form.
   *
   * INPUT:
   * - None
   *
   * HOW IT WORKS:
   * 1. Calls `clearPreview()` from the shared context, resetting status to
   *    `"idle"`.
   * 2. Pushes `/login` with the router.
   *
   * OUTPUT:
   * `void`. The user returns to the login preview.
   *
   * USED IN:
   * Wired to the bottom "Return to sign in" button.
   *
   * IMPORTANT NOTES:
   * There is no real session or verification to discard; this only resets
   * preview navigation state.
   */
  function returnToSignIn() {
    clearPreview();
    router.push("/login");
  }

  return (
    <div className="space-y-5">
      <div>
        <h2
          id="verification-heading"
          className="text-xl font-semibold text-ink-950"
        >
          Verification required
        </h2>
        <p className="mt-1 text-sm text-ink-500">
          Review the restricted-state screens. No verification request is sent.
        </p>
      </div>

      {previewState === "required" && (
        <FormNotice tone="info" title="Preview only — verification required">
          In a connected flow the account would remain restricted until email
          verification completes. No request was made and no account state
          changed.
        </FormNotice>
      )}
      {previewState === "success" && (
        <FormNotice tone="success" title="Preview confirmation only">
          In a connected flow the verification result would be handled here. No
          email was verified, no message was sent, and no account state changed.
        </FormNotice>
      )}
      {previewState === "expired" && (
        <AuthErrorNotice title="Preview: expired verification link">
          The link is no longer valid in this preview. No backend verification
          was attempted.
        </AuthErrorNotice>
      )}

      <div className="rounded-lg border border-steel-200 bg-white p-4">
        <p className="text-sm font-semibold text-ink-900">
          Verification actions
        </p>
        <p className="mt-1 text-xs leading-5 text-ink-500">
          Resend shows a generic confirmation because a connected backend must
          never reveal account existence.
        </p>
        <button
          type="button"
          onClick={handleResend}
          disabled={isResending}
          aria-busy={isResending}
          className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-lg border border-steel-200 bg-white px-4 text-[13px] font-medium text-brand-700 transition hover:bg-steel-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isResending
            ? "Preparing preview..."
            : "Resend verification (preview)"}
        </button>
        {isResending && (
          <div className="mt-3">
            <AuthLoadingState label="Preparing preview confirmation..." />
          </div>
        )}
      </div>

      <fieldset className="rounded-lg border border-steel-200 bg-steel-50 p-4">
        <legend className="px-1 text-xs font-medium text-ink-500">
          Preview state
        </legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {(
            [
              ["required", "Required"],
              ["success", "Link accepted"],
              ["expired", "Expired link"],
            ] as const
          ).map(([value, label]) => (
            /**
             * Creates one verification preview toggle from each readonly [value, label] pair.
             *
             * FUNCTION: preview state button onClick callback
             *
             * PURPOSE:
             * Applies the verification preview state associated with the
             * clicked toggle.
             *
             * INPUT:
             * - None directly; `value` comes from the readonly tuple in the
             *   surrounding `map` callback.
             *
             * HOW IT WORKS:
             * 1. Calls `selectPreviewState(value)`.
             * 2. The parent renders the matching notice and toggle styling.
             *
             * OUTPUT:
             * `void`. The selected state's message becomes visible.
             *
             * USED IN:
             * Wired to each button generated in the "Preview state" fieldset.
             *
             * IMPORTANT NOTES:
             * `aria-pressed` exposes the active toggle to assistive technology.
             * No backend verification is attempted for any state.
             */
            <button
              key={value}
              type="button"
              aria-pressed={previewState === value}
              onClick={() => selectPreviewState(value)}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                previewState === value
                  ? "border-brand-600 bg-brand-50 text-brand-800"
                  : "border-steel-200 bg-white text-ink-500 hover:text-ink-900"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <button
        type="button"
        onClick={returnToSignIn}
        className="block w-full text-center text-sm font-semibold text-brand-700 transition hover:text-brand-900"
      >
        Return to sign in
      </button>
    </div>
  );
}
