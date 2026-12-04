"use client";

import { useEffect, useRef } from "react";
import type { FormEvent } from "react";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextField } from "@/components/common/TextField";
import { AuthLoadingState } from "./AuthLoadingState";

/**
 * FUNCTION: RecoveryCodeForm
 *
 * PURPOSE:
 * Renders the recovery-code branch of the MFA preview. It is a controlled
 * presentational form: the parent owns the typed value, error, busy state, and
 * all submit/navigation behavior.
 *
 * INPUT:
 * - value: `string`; the current recovery-code text supplied by the parent.
 * - error: optional `string`; inline validation/preview error to display.
 * - isBusy: `boolean`; whether the simulated check is in progress.
 * - isDisabled: optional `boolean`; defaults to `false`, used by the parent's
 *   expired-challenge preview state.
 * - onChange: `(value: string) => void`; sends the new input string upward.
 * - onSubmit: `(event: FormEvent<HTMLFormElement>) => void`; parent submit logic.
 * - onUseCode: `() => void`; switches back to the authenticator-code method.
 * - The props object is `Readonly`.
 *
 * HOW IT WORKS:
 * 1. Keeps a ref to the input so an error can move focus to the field.
 * 2. Renders a `form` wired to the parent's `onSubmit` and `aria-busy`.
 * 3. Renders a controlled `TextField` that forwards changes to `onChange`.
 * 4. Shows a busy indicator while `isBusy` is true.
 * 5. Provides a submit button and a method-switch button.
 *
 * OUTPUT:
 * A recovery-code form whose behavior is delegated to the parent component.
 *
 * USED IN:
 * Rendered by `MfaVerificationForm` when its `method` state is `"recovery"`.
 *
 * IMPORTANT NOTES:
 * This is a client component (`"use client"`) in a preview flow. Codes are not
 * persisted or validated against a backend here; the hint only describes how
 * a connected implementation would treat codes as single-use.
 */
export function RecoveryCodeForm({
  value,
  error,
  isBusy,
  isDisabled = false,
  onChange,
  onSubmit,
  onUseCode,
}: Readonly<{
  value: string;
  error?: string;
  isBusy: boolean;
  isDisabled?: boolean;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onUseCode: () => void;
}>) {
  const recoveryRef = useRef<HTMLInputElement>(null);

  /**
   * FUNCTION: useEffect callback for error focus
   *
   * PURPOSE:
   * Moves keyboard focus to the recovery-code input whenever a new error is
   * shown by the parent.
   *
   * INPUT:
   * - None directly; the callback closes over `error` and `recoveryRef`.
   *
   * HOW IT WORKS:
   * 1. Checks whether `error` is truthy.
   * 2. If so, focuses the input through the ref.
   * 3. Re-runs only when `error` changes.
   *
   * OUTPUT:
   * `void`. The user is placed in the field that needs attention.
   *
   * USED IN:
   * Runs after render while `MfaVerificationForm` is showing a recovery-code
   * error in its preview states.
   *
   * IMPORTANT NOTES:
   * The `[error]` dependency means focus is not stolen on every render. The
   * effect does not validate anything itself.
   */
  useEffect(() => {
    if (error) recoveryRef.current?.focus();
  }, [error]);

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      aria-labelledby="recovery-code-heading"
      aria-busy={isBusy}
      className="space-y-5"
    >
      <div>
        <h3
          id="recovery-code-heading"
          className="text-lg font-semibold text-ink-950"
        >
          Use a recovery code
        </h3>
        <p className="mt-1 text-sm text-ink-500">
          Enter an unused code. Codes are never persisted in this preview.
        </p>
      </div>

      <TextField
        ref={recoveryRef}
        id="mfa-recovery-code"
        label="Recovery code"
        autoComplete="off"
        spellCheck={false}
        maxLength={32}
        placeholder="XXXX-XXXX-XXXX-XXXX"
        value={value}
        disabled={isDisabled || isBusy}
        onChange={(event) =>
          // Passes the input's current string to the parent, which owns the controlled preview state.
          onChange(event.target.value)
        }
        error={error}
        hint="Recovery codes are single use in a connected flow."
      />

      {isBusy && <AuthLoadingState label="Checking recovery code preview..." />}
      <SubmitButton
        label="Verify recovery code"
        busyLabel="Checking code..."
        isBusy={isBusy}
        disabled={isDisabled}
      />
      <button
        type="button"
        onClick={onUseCode}
        className="block w-full text-center text-sm font-semibold text-brand-700 transition hover:text-brand-900"
      >
        Use an authenticator code instead
      </button>
    </form>
  );
}
