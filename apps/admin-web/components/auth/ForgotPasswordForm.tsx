"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { FormNotice } from "@/components/common/FormNotice";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextField } from "@/components/common/TextField";
import { hasErrors, validateEmail, type FieldErrors } from "@/lib/validation";
import { AuthLoadingState } from "./AuthLoadingState";

/**
 * FUNCTION: ForgotPasswordForm
 *
 * PURPOSE:
 * Renders the preview account-recovery form. It validates an administrator
 * email shape locally, simulates a short busy period, and then shows a generic
 * confirmation without sending any message.
 *
 * INPUT:
 * - None
 *
 * HOW IT WORKS:
 * 1. Stores the email string, per-field errors, and an
 *    `"idle" | "busy" | "success"` status in local state.
 * 2. Keeps a ref to the email input so validation failures can move focus.
 * 3. Uses `handleSubmit` to validate and either focus the invalid field or
 *    start the simulated busy state.
 * 4. Shows a success notice only after the simulated delay completes.
 * 5. Clears the field error and any success notice as soon as the user edits
 *    the email again.
 *
 * OUTPUT:
 * A labeled form with an email input, inline validation error, busy indicator,
 * submit button, generic confirmation notice, and a link back to sign-in.
 *
 * USED IN:
 * Rendered by `app/forgot-password/page.tsx` inside `AuthLayout`.
 *
 * IMPORTANT NOTES:
 * This is a client component (`"use client"`) and a preview only. `noValidate`
 * disables native browser validation so the shared client-side validator can
 * drive the messages. No email is sent, no account existence is revealed, and
 * no backend state changes.
 */
export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "busy" | "success">("idle");
  const emailRef = useRef<HTMLInputElement>(null);

  /**
   * FUNCTION: handleSubmit
   *
   * PURPOSE:
   * Handles submission of the preview recovery form and drives the visible
   * validation, busy, and success states.
   *
   * INPUT:
   * - event: `FormEvent<HTMLFormElement>` from the form's submit event.
   *
   * HOW IT WORKS:
   * 1. Calls `event.preventDefault()` to stop a browser navigation.
   * 2. Runs `validateEmail(email)` and stores the result in `errors`.
   * 3. Resets `status` to `"idle"` so a previous confirmation disappears.
   * 4. If validation produced an error, focuses the email input and stops.
   * 5. Otherwise sets `status` to `"busy"` and schedules the success state.
   *
   * OUTPUT:
   * `void`. The user sees either an inline email error or a brief busy state
   * followed by a generic preview confirmation.
   *
   * USED IN:
   * Wired to the `<form>` element's `onSubmit` handler.
   *
   * IMPORTANT NOTES:
   * Validation is client-side only and does not prove that an account exists.
   * No network request is made from this handler.
   */
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = { email: validateEmail(email) };
    setErrors(nextErrors);
    setStatus("idle");

    if (hasErrors(nextErrors)) {
      emailRef.current?.focus();
      return;
    }

    setStatus("busy");
    // After a short simulated delay, switches the preview to the generic success notice.
    window.setTimeout(() => setStatus("success"), 350);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-labelledby="forgot-password-heading"
      aria-busy={status === "busy"}
      className="space-y-5"
    >
      <div>
        <h2
          id="forgot-password-heading"
          className="text-xl font-semibold text-ink-950"
        >
          Account recovery
        </h2>
        <p className="mt-1 text-sm text-ink-500">
          Enter the email associated with your administrator account.
        </p>
      </div>

      {status === "success" && (
        <FormNotice tone="success" title="Preview confirmation only">
          If the account is eligible, recovery instructions would be sent. No
          message was sent and no account state changed.
        </FormNotice>
      )}

      <TextField
        ref={emailRef}
        id="forgot-password-email"
        label="Email address"
        type="email"
        autoComplete="email"
        placeholder="admin@example.com"
        value={email}
        onChange={(event) => {
          /**
           * FUNCTION: email onChange callback
           *
           * PURPOSE:
           * Keeps the controlled email input in sync and clears stale feedback as
           * soon as the user types.
           *
           * INPUT:
           * - event: `ChangeEvent<HTMLInputElement>` from the email input; its
           *   `target.value` is the new string.
           *
           * HOW IT WORKS:
           * 1. Stores the current input value in `email`.
           * 2. Uses the functional `setErrors` updater to clear only the email
           *    error while preserving other fields.
           * 3. Resets `status` to `"idle"` so any success notice disappears.
           *
           * OUTPUT:
           * `void`. The input displays the new value and old feedback is removed.
           *
           * USED IN:
           * Wired to the email `TextField`'s `onChange` prop.
           *
           * IMPORTANT NOTES:
           * No validation runs on change; validation happens on submit. The
           * functional updater avoids overwriting errors for other fields.
           */
          setEmail(event.target.value);
          // Clears only the email error so unrelated field errors remain intact.
          setErrors((current) => ({ ...current, email: undefined }));
          setStatus("idle");
        }}
        error={errors.email}
        hint="Recovery results are generic and never reveal whether an account exists."
      />

      {status === "busy" && (
        <AuthLoadingState label="Checking preview details..." />
      )}
      <SubmitButton
        label="Continue (preview)"
        busyLabel="Checking details..."
        isBusy={status === "busy"}
      />

      <Link
        href="/login"
        className="block text-center text-sm font-semibold text-brand-700 transition hover:text-brand-900"
      >
        Back to sign in
      </Link>
    </form>
  );
}
