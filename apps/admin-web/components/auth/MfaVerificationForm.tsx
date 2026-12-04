"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent, FormEvent, KeyboardEvent } from "react";
import { SubmitButton } from "@/components/common/SubmitButton";
import { hasErrors, validateMfa, type FieldErrors } from "@/lib/validation";
import { AuthErrorNotice } from "./AuthErrorNotice";
import { AuthLoadingState } from "./AuthLoadingState";
import { useAuthPreview } from "./AuthPreviewContext";
import { RecoveryCodeForm } from "./RecoveryCodeForm";

const DIGIT_COUNT = 6;

// Selects which MFA input branch is visible: a six-digit code or a recovery code.
type Method = "code" | "recovery";
// Drives the simulated challenge feedback shown in this preview.
type PreviewState = "active" | "invalid" | "expired";

/**
 * FUNCTION: MfaVerificationForm
 *
 * PURPOSE:
 * Renders the interactive multi-factor verification preview. It lets the user
 * enter six digits or a recovery code, switch between simulated challenge
 * states, and return to sign-in, all without creating or accepting a real MFA
 * challenge.
 *
 * INPUT:
 * - None
 *
 * HOW IT WORKS:
 * 1. Stores the selected method, six digit slots, recovery-code text, errors,
 *    busy status, and preview state in local state.
 * 2. Reads `status` and `clearPreview` from the auth preview context; an
 *    effect redirects to `/login` unless the status is `"MFA_REQUIRED"`.
 * 3. A second effect focuses the first digit when the code method is active.
 * 4. Method and preview-state toggles reset transient feedback, with the
 *    expired state clearing entered values.
 * 5. Digit handlers support typing, pasting, and keyboard focus movement.
 * 6. Submit validation runs locally and simulates an "invalid" outcome after
 *    a short delay.
 *
 * OUTPUT:
 * An MFA screen with method toggles, either a six-digit form or
 * `RecoveryCodeForm`, state toggles, preview notices, and sign-in return
 * controls. If the context status is wrong, it renders a transient loading
 * state while redirecting.
 *
 * USED IN:
 * Rendered by `app/mfa/page.tsx`; `MfaForm` re-exports this same component
 * under an alias.
 *
 * IMPORTANT NOTES:
 * This is a client component (`"use client"`) and is gated by shared preview
 * state, not by real authentication. The function declarations below the
 * early return are hoisted but only reached while the MFA preview is active.
 * Inputs and submit controls are disabled during the expired state.
 */
export function MfaVerificationForm() {
  const [method, setMethod] = useState<Method>("code");
  // Initializes six empty digit slots once on mount; later edits replace the array immutably.
  const [digits, setDigits] = useState<string[]>(() =>
    // Provides an empty string for each of the six positions.
    Array.from({ length: DIGIT_COUNT }, () => ""),
  );
  const [recoveryCode, setRecoveryCode] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "busy">("idle");
  const [previewState, setPreviewState] = useState<PreviewState>("active");
  const digitRefs = useRef<Array<HTMLInputElement | null>>([]);
  const router = useRouter();
  const { status: previewStatus, clearPreview } = useAuthPreview();

  /**
   * FUNCTION: useEffect callback for preview guard
   *
   * PURPOSE:
   * Sends the user back to sign-in if this screen is opened without the
   * `"MFA_REQUIRED"` preview status.
   *
   * INPUT:
   * - None directly; the callback closes over `previewStatus` and `router`.
   *
   * HOW IT WORKS:
   * 1. Compares the context status with `"MFA_REQUIRED"`.
   * 2. Calls `router.replace("/login")` when they do not match.
   * 3. Re-runs when `previewStatus` or `router` changes.
   *
   * OUTPUT:
   * `void`. A route change occurs for an inactive preview.
   *
   * USED IN:
   * Runs on mount and on context/router changes while this form is mounted.
   *
   * IMPORTANT NOTES:
   * This is preview-state gating, not an authorization check. `replace` avoids
   * leaving a stale preview screen in the history, and the component shows a
   * transient loading state until navigation completes.
   */
  useEffect(() => {
    if (previewStatus !== "MFA_REQUIRED") router.replace("/login");
  }, [previewStatus, router]);

  /**
   * FUNCTION: useEffect callback for first-digit focus
   *
   * PURPOSE:
   * Moves focus to the first digit input when the active preview is ready for
   * authenticator-code entry.
   *
   * INPUT:
   * - None directly; the callback closes over `method`, `previewState`, and
   *   `digitRefs`.
   *
   * HOW IT WORKS:
   * 1. Checks that `method` is `"code"` and `previewState` is `"active"`.
   * 2. Focuses the DOM node stored at `digitRefs.current[0]`.
   * 3. Re-runs only when `method` or `previewState` changes.
   *
   * OUTPUT:
   * `void`. Keyboard focus starts at the first digit field.
   *
   * USED IN:
   * Runs after render while the MFA preview is mounted.
   *
   * IMPORTANT NOTES:
   * The optional chain means focus is skipped if the ref is not populated.
   * It avoids stealing focus in the recovery-code or expired states.
   */
  useEffect(() => {
    if (method === "code" && previewState === "active")
      digitRefs.current[0]?.focus();
  }, [method, previewState]);

  // While the context does not select MFA, show a transient status instead of the form.
  if (previewStatus !== "MFA_REQUIRED") {
    return <AuthLoadingState label="Returning to sign in..." />;
  }

  /**
   * FUNCTION: selectMethod
   *
   * PURPOSE:
   * Switches between authenticator-code and recovery-code input branches and
   * clears stale preview feedback.
   *
   * INPUT:
   * - next: `Method`, either `"code"` or `"recovery"`.
   *
   * HOW IT WORKS:
   * 1. Stores the selected branch in `method`.
   * 2. Clears `errors` and resets `status` to `"idle"`.
   * 3. Resets `previewState` to `"active"`.
   *
   * OUTPUT:
   * `void`. The corresponding form branch is rendered on the next render.
   *
   * USED IN:
   * The two method toggle buttons and `RecoveryCodeForm`'s `onUseCode`.
   *
   * IMPORTANT NOTES:
   * Typed digits and recovery text are intentionally not cleared by a method
   * switch. `previewState` is reset so a previous invalid/expired notice does
   * not carry over.
   */
  function selectMethod(next: Method) {
    setMethod(next);
    setErrors({});
    setStatus("idle");
    setPreviewState("active");
  }

  /**
   * FUNCTION: selectPreviewState
   *
   * PURPOSE:
   * Applies one of the documented simulated MFA outcomes and resets transient
   * feedback so the chosen state is clearly visible.
   *
   * INPUT:
   * - next: `PreviewState`, one of `"active"`, `"invalid"`, or `"expired"`.
   *
   * HOW IT WORKS:
   * 1. Stores the chosen state in `previewState`.
   * 2. Clears `errors` and resets `status` to `"idle"`.
   * 3. For `"expired"`, replaces all digits with empty strings and clears the
   *    recovery-code text.
   *
   * OUTPUT:
   * `void`. Notices, disabled controls, and field values update accordingly.
   *
   * USED IN:
   * Wired to each button in the "Preview state" fieldset.
   *
   * IMPORTANT NOTES:
   * Selecting `"expired"` disables the inputs and submit controls and shows
   * the restart button. This is purely simulated state; no challenge expires
   * on a backend.
   */
  function selectPreviewState(next: PreviewState) {
    setPreviewState(next);
    setErrors({});
    setStatus("idle");
    if (next === "expired") {
      // Creates a fresh six-slot array so every entered digit is cleared.
      setDigits(Array.from({ length: DIGIT_COUNT }, () => ""));
      setRecoveryCode("");
    }
  }

  /**
   * FUNCTION: setDigit
   *
   * PURPOSE:
   * Updates one or more digit slots from user input and manages focus through
   * the six-input code row.
   *
   * INPUT:
   * - index: `number`; zero-based slot receiving the input.
   * - value: `string`; raw input value, which may contain non-digits or pasted
   *   multi-character text.
   *
   * HOW IT WORKS:
   * 1. Removes all non-digit characters with `replace(/\D/g, "")`.
   * 2. When more than one digit remains, fills successive slots up to
   *    `DIGIT_COUNT` and focuses the slot after the pasted run.
   * 3. Otherwise stores the last digit in the current slot and advances focus
   *    when a digit was entered and the slot is not the last one.
   * 4. Replaces the digit array immutably.
   * 5. Clears code and recovery errors and returns the preview state to
   *    `"active"`.
   *
   * OUTPUT:
   * `void`. The code row updates and focus moves to the next useful input.
   *
   * USED IN:
   * The digit inputs' `onChange` handler and `handleDigitPaste`.
   *
   * IMPORTANT NOTES:
   * This is local presentation and focus behavior only. No one-time code is
   * requested, stored securely, or checked against a backend here.
   */
  function setDigit(index: number, value: string) {
    const cleaned = value.replace(/\D/g, "");
    const nextDigits = [...digits];

    if (cleaned.length > 1) {
      for (
        let offset = 0;
        offset < cleaned.length && index + offset < DIGIT_COUNT;
        offset += 1
      ) {
        nextDigits[index + offset] = cleaned[offset] ?? "";
      }
      digitRefs.current[
        Math.min(index + cleaned.length, DIGIT_COUNT - 1)
      ]?.focus();
    } else {
      nextDigits[index] = cleaned.slice(-1);
      if (cleaned && index < DIGIT_COUNT - 1)
        digitRefs.current[index + 1]?.focus();
    }

    setDigits(nextDigits);
    // Clears both code-related errors so stale messages disappear after editing.
    setErrors((current) => ({
      ...current,
      code: undefined,
      recoveryCode: undefined,
    }));
    setPreviewState("active");
  }

  /**
   * FUNCTION: handleDigitKeyDown
   *
   * PURPOSE:
   * Provides familiar keyboard navigation across the six single-character
   * inputs without changing their values.
   *
   * INPUT:
   * - index: `number`; the zero-based position of the focused input.
   * - event: `KeyboardEvent<HTMLInputElement>` from the input's key event.
   *
   * HOW IT WORKS:
   * 1. On Backspace in an empty slot, focuses the previous input.
   * 2. On ArrowLeft, prevents the default caret movement and focuses the
   *    previous input when one exists.
   * 3. On ArrowRight, prevents the default and focuses the next input when
   *    one exists.
   *
   * OUTPUT:
   * `void`. Keyboard focus moves within the code row.
   *
   * USED IN:
   * Wired to each digit input's `onKeyDown` handler.
   *
   * IMPORTANT NOTES:
   * This helper only manages focus; value changes are handled by `setDigit`.
   */
  function handleDigitKeyDown(
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      digitRefs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      digitRefs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowRight" && index < DIGIT_COUNT - 1) {
      event.preventDefault();
      digitRefs.current[index + 1]?.focus();
    }
  }

  /**
   * FUNCTION: handleDigitPaste
   *
   * PURPOSE:
   * Turns pasted text into digits distributed across the six-input code row.
   *
   * INPUT:
   * - index: `number`; the slot where the paste began.
   * - event: `ClipboardEvent<HTMLInputElement>` containing the clipboard text.
   *
   * HOW IT WORKS:
   * 1. Reads `text` from the clipboard and strips non-digit characters.
   * 2. Returns early if nothing digit-like was pasted.
   * 3. Prevents the browser's default single-input paste behavior.
   * 4. Delegates the cleaned string to `setDigit(index, pasted)`.
   *
   * OUTPUT:
   * `void`. The pasted digits appear across the row and focus advances.
   *
   * USED IN:
   * Wired to each digit input's `onPaste` handler.
   *
   * IMPORTANT NOTES:
   * Clipboard data is handled locally in the browser; it is never transmitted.
   */
  function handleDigitPaste(
    index: number,
    event: ClipboardEvent<HTMLInputElement>,
  ) {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    event.preventDefault();
    setDigit(index, pasted);
  }

  /**
   * FUNCTION: handleSubmit
   *
   * PURPOSE:
   * Handles submission from either MFA input branch and simulates a failed
   * verification outcome for the preview.
   *
   * INPUT:
   * - event: `FormEvent<HTMLFormElement>` from the active form's submit event.
   *
   * HOW IT WORKS:
   * 1. Prevents the default form submission.
   * 2. Returns immediately when `previewState` is `"expired"`.
   * 3. For the code method, checks that all six joined digits match
   *    `/^\d{6}$/`; for recovery, calls `validateMfa` in recovery mode.
   * 4. Stores the resulting errors and focuses the first missing digit when
   *    needed.
   * 5. Sets the busy state and schedules setting `previewState` to
   *    `"invalid"` after 350ms.
   *
   * OUTPUT:
   * `void`. The user sees inline errors, a busy state, then the simulated
   * invalid-challenge notice.
   *
   * USED IN:
   * Wired to the code form's `onSubmit` and passed to `RecoveryCodeForm` as
   * its `onSubmit` prop.
   *
   * IMPORTANT NOTES:
   * This is local validation plus a simulated result. No challenge is created
   * or accepted, no code is redeemed, and no privileged access is granted.
   */
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (previewState === "expired") return;

    const nextErrors =
      method === "code"
        ? {
            code: /^\d{6}$/.test(digits.join(""))
              ? undefined
              : "Enter all six digits.",
          }
        : validateMfa({ code: "", recoveryCode }, "recovery");
    setErrors(nextErrors);

    if (hasErrors(nextErrors)) {
      if (method === "code") {
        // Focuses the first slot that is not exactly one digit, or slot zero.
        const firstEmpty = digits.findIndex((digit) => digit.length !== 1);
        digitRefs.current[firstEmpty >= 0 ? firstEmpty : 0]?.focus();
      }
      return;
    }

    setStatus("busy");
    /**
     * FUNCTION: simulated MFA timeout callback
     *
     * PURPOSE:
     * Ends the busy state and switches the preview to the invalid-challenge
     * notice after a short simulated check.
     *
     * INPUT:
     * - None
     *
     * HOW IT WORKS:
     * 1. Runs after 350ms via `window.setTimeout`.
     * 2. Resets `status` to `"idle"`.
     * 3. Sets `previewState` to `"invalid"`, which renders `AuthErrorNotice`.
     *
     * OUTPUT:
     * `void`. The user sees the preview-only invalid-response message.
     *
     * USED IN:
     * Scheduled by `handleSubmit` when local input validation passes.
     *
     * IMPORTANT NOTES:
     * The outcome is predetermined by the preview: no real MFA verification
     * request is made.
     */
    window.setTimeout(() => {
      setStatus("idle");
      setPreviewState("invalid");
    }, 350);
  }

  /**
   * FUNCTION: restartLogin
   *
   * PURPOSE:
   * Clears the active MFA preview status and navigates back to the sign-in
   * form.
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
   * Both the "Restart sign in" button in the expired state and the "Return to
   * sign in" button in other states.
   *
   * IMPORTANT NOTES:
   * There is no real session to sign out of; this only resets preview state.
   */
  function restartLogin() {
    clearPreview();
    router.push("/login");
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 id="mfa-heading" className="text-xl font-semibold text-ink-950">
          Multi-factor verification
        </h2>
        <p className="mt-1 text-sm text-ink-500">
          Preview the documented MFA states. No challenge is created or
          accepted.
        </p>
      </div>

      {previewState === "invalid" && (
        <AuthErrorNotice title="Preview: invalid challenge response">
          The code could not be verified. No challenge was accepted and no
          privileged access was granted.
        </AuthErrorNotice>
      )}
      {previewState === "expired" && (
        <AuthErrorNotice title="Preview: expired challenge">
          This challenge is no longer valid. Restart sign in to continue.
        </AuthErrorNotice>
      )}

      <div
        role="group"
        aria-label="Verification method"
        className="grid grid-cols-2 gap-2 rounded-xl bg-steel-100 p-1"
      >
        <button
          type="button"
          onClick={() =>
            /**
             * FUNCTION: authenticator-code method button onClick callback
             *
             * PURPOSE:
             * Selects the six-digit code input branch.
             *
             * INPUT:
             * - None; the target method is fixed by the closure.
             *
             * HOW IT WORKS:
             * 1. Calls `selectMethod("code")`.
             * 2. The parent re-renders the code form and resets preview feedback.
             *
             * OUTPUT:
             * `void`. The authenticator-code form becomes visible.
             *
             * USED IN:
             * Wired to the "Authenticator code" toggle button.
             *
             * IMPORTANT NOTES:
             * `aria-pressed` reflects the current method for assistive technology.
             */
            // Switches to six-digit entry and clears stale feedback.
            selectMethod("code")
          }
          aria-pressed={method === "code"}
          className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
            method === "code"
              ? "bg-white text-ink-950 shadow-sm"
              : "text-ink-500 hover:text-ink-900"
          }`}
        >
          Authenticator code
        </button>
        <button
          type="button"
          onClick={() =>
            /**
             * FUNCTION: recovery-code method button onClick callback
             *
             * PURPOSE:
             * Selects the recovery-code input branch.
             *
             * INPUT:
             * - None; the target method is fixed by the closure.
             *
             * HOW IT WORKS:
             * 1. Calls `selectMethod("recovery")`.
             * 2. The parent re-renders `RecoveryCodeForm` with the current value
             *    and error props.
             *
             * OUTPUT:
             * `void`. The recovery-code form becomes visible.
             *
             * USED IN:
             * Wired to the "Recovery code" toggle button.
             *
             * IMPORTANT NOTES:
             * No real recovery code is generated or redeemed in this preview.
             */
            // Switches to recovery-code entry and clears stale feedback.
            selectMethod("recovery")
          }
          aria-pressed={method === "recovery"}
          className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
            method === "recovery"
              ? "bg-white text-ink-950 shadow-sm"
              : "text-ink-500 hover:text-ink-900"
          }`}
        >
          Recovery code
        </button>
      </div>

      {method === "code" ? (
        <form
          noValidate
          onSubmit={handleSubmit}
          aria-labelledby="mfa-heading"
          aria-busy={status === "busy"}
          className="space-y-5"
        >
          <div>
            <label
              htmlFor="mfa-digit-0"
              className="block text-sm font-semibold text-ink-900"
            >
              Six-digit verification code
            </label>
            <div
              role="group"
              aria-label="Six-digit verification code"
              aria-describedby={errors.code ? "mfa-code-error" : undefined}
              className="mt-2 flex gap-2"
            >
              {digits.map((digit, index) => (
                /**
                 * FUNCTION: digit onChange callback
                 *
                 * PURPOSE:
                 * Sends the newly typed raw value for one slot to `setDigit`.
                 *
                 * INPUT:
                 * - event: `ChangeEvent<HTMLInputElement>` from that digit input;
                 *   `target.value` is the raw string.
                 *
                 * HOW IT WORKS:
                 * 1. Passes `index` and `event.target.value` to `setDigit`.
                 * 2. `setDigit` strips non-digits, updates the array, clears errors, and
                 *    advances focus.
                 *
                 * OUTPUT:
                 * `void`. The code row reflects the edit.
                 *
                 * USED IN:
                 * Wired to each generated digit input's `onChange` prop.
                 *
                 * IMPORTANT NOTES:
                 * The input uses `maxLength={1}`, but paste is handled separately by
                 * `handleDigitPaste`.
                 */
                /**
                 * FUNCTION: digit onKeyDown callback
                 *
                 * PURPOSE:
                 * Delegates keyboard navigation within the six-digit row.
                 *
                 * INPUT:
                 * - event: `KeyboardEvent<HTMLInputElement>` for the focused digit input.
                 *
                 * HOW IT WORKS:
                 * 1. Passes `index` and `event` to `handleDigitKeyDown`.
                 * 2. That helper moves focus on Backspace, ArrowLeft, or ArrowRight where
                 *    appropriate.
                 *
                 * OUTPUT:
                 * `void`. Focus may move to a neighboring input.
                 *
                 * USED IN:
                 * Wired to each digit input's `onKeyDown` prop.
                 *
                 * IMPORTANT NOTES:
                 * This callback does not alter any digit values.
                 */
                /**
                 * FUNCTION: digit onPaste callback
                 *
                 * PURPOSE:
                 * Delegates pasted clipboard text for one digit slot.
                 *
                 * INPUT:
                 * - event: `ClipboardEvent<HTMLInputElement>` containing the pasted text.
                 *
                 * HOW IT WORKS:
                 * 1. Passes `index` and `event` to `handleDigitPaste`.
                 * 2. That helper strips non-digits and calls `setDigit`.
                 *
                 * OUTPUT:
                 * `void`. Pasted digits fill successive slots.
                 *
                 * USED IN:
                 * Wired to each digit input's `onPaste` prop.
                 *
                 * IMPORTANT NOTES:
                 * Clipboard content stays in the browser and is not sent to a backend.
                 */
                // Renders one controlled input per digit slot.
                <input
                  key={index}
                  ref={(element) => {
                    // Stores this input's DOM node for focus management.
                    digitRefs.current[index] = element;
                  }}
                  id={`mfa-digit-${index}`}
                  aria-label={`Digit ${index + 1} of ${DIGIT_COUNT}`}
                  aria-invalid={Boolean(errors.code)}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]*"
                  maxLength={1}
                  value={digit}
                  disabled={status === "busy" || previewState === "expired"}
                  onChange={(event) =>
                    // Sends this slot's raw value to setDigit for sanitizing and focus advancement.
                    setDigit(index, event.target.value)
                  }
                  onKeyDown={(event) =>
                    // Delegates Backspace and arrow keys to the shared focus-navigation helper.
                    handleDigitKeyDown(index, event)
                  }
                  onPaste={(event) =>
                    // Delegates clipboard digits to the shared paste helper for this slot.
                    handleDigitPaste(index, event)
                  }
                  className="h-12 min-w-0 flex-1 rounded-xl border border-ink-950/10 bg-white text-center text-lg font-semibold text-ink-950 shadow-sm transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-60"
                />
              ))}
            </div>
            {errors.code && (
              <p
                id="mfa-code-error"
                role="alert"
                className="mt-2 text-xs font-medium text-rose-700"
              >
                {errors.code}
              </p>
            )}
          </div>

          {status === "busy" && (
            <AuthLoadingState label="Checking code preview..." />
          )}
          <SubmitButton
            label="Verify code (preview)"
            busyLabel="Checking code..."
            isBusy={status === "busy"}
            disabled={previewState === "expired"}
          />
        </form>
      ) : (
        /**
         * FUNCTION: recoveryCode onChange callback
         *
         * PURPOSE:
         * Keeps the parent-owned recovery-code value in sync and clears stale
         * feedback while the user types.
         *
         * INPUT:
         * - value: `string`; the new text emitted by `RecoveryCodeForm`.
         *
         * HOW IT WORKS:
         * 1. Stores the value in `recoveryCode`.
         * 2. Clears only the `recoveryCode` error with a functional updater so other
         *    errors remain intact.
         * 3. Returns the preview state to `"active"`.
         *
         * OUTPUT:
         * `void`. The recovery input shows the new text and old feedback is removed.
         *
         * USED IN:
         * Passed as the `onChange` prop of `RecoveryCodeForm`.
         *
         * IMPORTANT NOTES:
         * The code is held only in component state and is never persisted in this
         * preview.
         */
        /**
         * FUNCTION: onUseCode callback
         *
         * PURPOSE:
         * Switches from the recovery-code branch back to authenticator-code entry.
         *
         * INPUT:
         * - None
         *
         * HOW IT WORKS:
         * 1. Calls `selectMethod("code")`.
         * 2. The parent re-renders the six-digit form.
         *
         * OUTPUT:
         * `void`. The code-entry form becomes visible.
         *
         * USED IN:
         * Passed as the `onUseCode` prop of `RecoveryCodeForm`.
         *
         * IMPORTANT NOTES:
         * The recovery text is retained in state when switching back.
         */
        // Keeps recovery input in sync and offers a path back to code entry.
        <RecoveryCodeForm
          value={recoveryCode}
          error={errors.recoveryCode}
          isBusy={status === "busy"}
          isDisabled={previewState === "expired"}
          onChange={(value) => {
            // Keeps the recovery input value in sync with parent state.
            setRecoveryCode(value);
            // Clears only the recovery-code error so other errors remain intact.
            setErrors((current) => ({ ...current, recoveryCode: undefined }));
            setPreviewState("active");
          }}
          onSubmit={handleSubmit}
          onUseCode={() =>
            // Switches back to code entry (the preview resend path) without dropping recovery text.
            selectMethod("code")
          }
        />
      )}

      <fieldset className="rounded-lg border border-steel-200 bg-steel-50 p-4">
        <legend className="px-1 text-xs font-medium text-ink-500">
          Preview state
        </legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {(
            [
              ["active", "Active"],
              ["invalid", "Invalid code"],
              ["expired", "Expired challenge"],
            ] as const
          ).map(([value, label]) => (
            /**
             * Creates one preview-state toggle from each readonly [value, label] pair.
             *
             * FUNCTION: preview state button onClick callback
             *
             * PURPOSE:
             * Applies the preview state associated with the clicked toggle.
             *
             * INPUT:
             * - None directly; `value` comes from the readonly tuple in the surrounding
             *   `map` callback.
             *
             * HOW IT WORKS:
             * 1. Calls `selectPreviewState(value)`.
             * 2. The parent updates notices, field values, and disabled controls for
             *    that state.
             *
             * OUTPUT:
             * `void`. The selected state's notice and controls are shown.
             *
             * USED IN:
             * Wired to each button generated in the "Preview state" fieldset.
             *
             * IMPORTANT NOTES:
             * `aria-pressed` exposes the active toggle to assistive technology. These
             * states are simulated and do not interact with a backend.
             */
            // Builds one toggle per readonly [value, label] pair.
            <button
              key={value}
              type="button"
              aria-pressed={previewState === value}
              onClick={() =>
                // Applies the selected simulated challenge state.
                selectPreviewState(value)
              }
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

      {previewState === "expired" ? (
        <button
          type="button"
          onClick={restartLogin}
          className="h-10 w-full rounded-lg border border-steel-200 bg-white px-4 text-[13px] font-medium text-brand-700 transition hover:bg-steel-50"
        >
          Restart sign in
        </button>
      ) : (
        <button
          type="button"
          onClick={restartLogin}
          className="block w-full text-center text-sm font-semibold text-brand-700 transition hover:text-brand-900"
        >
          Return to sign in
        </button>
      )}
    </div>
  );
}
