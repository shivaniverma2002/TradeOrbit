/**
 * FUNCTION: SubmitButton
 *
 * PURPOSE:
 * Renders a reusable full-width submit button with busy and disabled states.
 *
 * INPUT:
 * - label: string — text shown when idle.
 * - busyLabel: string — text shown while busy.
 * - isBusy: boolean — indicates an in-progress submission; drives the spinner, label and disabled state.
 * - disabled?: boolean — optional extra disable flag independent of busy state; defaults to `false`.
 * The props object is typed as `Readonly`, so props are not mutated.
 *
 * HOW IT WORKS:
 * 1. Renders a `type="submit"` button that is disabled when either `isBusy` or `disabled` is true.
 * 2. Sets `aria-busy` from `isBusy` so assistive technology can announce progress.
 * 3. Conditionally renders a decorative spinner and switches between `busyLabel` and `label`.
 *
 * OUTPUT:
 * A submit button whose appearance and accessibility state reflect submission progress.
 *
 * USED IN:
 * Forms such as `CategoryForm` and authentication forms as their primary action.
 *
 * IMPORTANT NOTES:
 * Presentational state only: the button does not own submission logic or make requests; its parent controls `isBusy` and handles the form event.
 */
export function SubmitButton({
  label,
  busyLabel,
  isBusy,
  disabled = false,
}: Readonly<{
  label: string;
  busyLabel: string;
  isBusy: boolean;
  disabled?: boolean;
}>) {
  return (
    <button
      type="submit"
      disabled={isBusy || disabled}
      aria-busy={isBusy}
      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isBusy && (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
        />
      )}
      {isBusy ? busyLabel : label}
    </button>
  );
}
