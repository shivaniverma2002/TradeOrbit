/**
 * FUNCTION: AuthLoadingState
 *
 * PURPOSE:
 * Shows a small, accessible busy indicator with a caller-provided label while
 * a preview action is simulating work.
 *
 * INPUT:
 * - label: `string`; the text announced and displayed beside the spinner.
 * - The props object is `Readonly`.
 *
 * HOW IT WORKS:
 * 1. Renders a paragraph with `role="status"` and `aria-live="polite"` so
 *    screen readers can announce the current step without interrupting.
 * 2. Adds an animated decorative spinner marked `aria-hidden="true"`.
 * 3. Displays the supplied `label` as the visible status text.
 *
 * OUTPUT:
 * A compact status line with a spinner and text, used only while a preview
 * action is in its busy state.
 *
 * USED IN:
 * `LoginForm`, `ForgotPasswordForm`, `MfaVerificationForm`,
 * `RecoveryCodeForm`, and `VerificationNotice` while their simulated checks
 * or redirects are in progress.
 *
 * IMPORTANT NOTES:
 * The animation is decorative and hidden from assistive technology; the label
 * carries the meaning. The busy states are simulated and involve no backend
 * request.
 */
export function AuthLoadingState({ label }: Readonly<{ label: string }>) {
  return (
    <p
      role="status"
      aria-live="polite"
      className="flex items-center gap-2 text-sm text-ink-500"
    >
      <span
        aria-hidden="true"
        className="size-3.5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-700"
      />
      {label}
    </p>
  );
}
