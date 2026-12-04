/**
 * FUNCTION: LoadingState
 *
 * PURPOSE:
 * Displays a loading/status message for admin preview content while data is being prepared.
 *
 * INPUT:
 * - label?: string - optional loading message; defaults to "Loading preview content".
 *
 * HOW IT WORKS:
 * 1. Renders a section with `role="status"` and `aria-live="polite"` for assistive announcements.
 * 2. Shows a decorative spinning indicator (`aria-hidden`) and the label text.
 *
 * OUTPUT:
 * Returns loading state JSX.
 *
 * USED IN:
 * Used by admin preview screens when showing loading placeholders.
 *
 * IMPORTANT NOTES:
 * - Uses polite live region semantics; no real backend loading is implied by preview copy.
 */
export function LoadingState({
  label = "Loading preview content",
}: Readonly<{ label?: string }>) {
  return (
    <section
      role="status"
      aria-live="polite"
      className="flex items-center gap-3 rounded-xl border border-steel-200 bg-white px-5 py-6 text-[13px] text-ink-700"
    >
      <span
        aria-hidden="true"
        className="size-4 animate-spin rounded-full border-2 border-brand-100 border-t-brand-600"
      />
      {label}
    </section>
  );
}

/**
 * FUNCTION: ErrorState
 *
 * PURPOSE:
 * Displays an error-styled preview state message when a view cannot be shown.
 *
 * INPUT:
 * - title?: string - optional error heading.
 * - description?: string - optional error description.
 *
 * HOW IT WORKS:
 * 1. Renders a section with `role="alert"` for high-priority assistive notification.
 * 2. Displays the provided/default title and description.
 *
 * OUTPUT:
 * Returns error state JSX.
 *
 * USED IN:
 * Used by admin preview screens for static/display error specimens.
 *
 * IMPORTANT NOTES:
 * - This is a UI state component; it must not expose internal backend errors or secrets.
 */
export function ErrorState({
  title = "Unable to display this view",
  description = "This preview does not include backend service errors.",
}: Readonly<{ title?: string; description?: string }>) {
  return (
    <section
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 px-5 py-6"
    >
      <h2 className="text-base font-semibold text-red-900">{title}</h2>
      <p className="mt-1 text-[13px] text-red-800">{description}</p>
    </section>
  );
}

/**
 * FUNCTION: EmptyState
 *
 * PURPOSE:
 * Displays a neutral empty-result message when no preview records are available.
 *
 * INPUT:
 * - title?: string - optional empty-state heading.
 * - description?: string - optional supporting description.
 *
 * HOW IT WORKS:
 * 1. Renders a centered section with heading and description text.
 * 2. Uses caller-provided copy or defaults for generic empty results.
 *
 * OUTPUT:
 * Returns empty state JSX.
 *
 * USED IN:
 * Used by admin preview listings/tables when filters or data produce no rows.
 *
 * IMPORTANT NOTES:
 * - Presentational only; callers control actual filtering/data logic.
 */
export function EmptyState({
  title = "No records to display",
  description = "Adjust the filters or try another preview section.",
}: Readonly<{ title?: string; description?: string }>) {
  return (
    <section className="rounded-xl border border-steel-200 bg-white px-5 py-10 text-center">
      <h2 className="text-base font-semibold text-ink-900">{title}</h2>
      <p className="mt-1 text-[13px] text-ink-500">{description}</p>
    </section>
  );
}

/**
 * FUNCTION: PermissionDeniedState
 *
 * PURPOSE:
 * Displays a static permission-denied specimen for admin preview UI states.
 *
 * INPUT:
 * - title?: string - optional heading text.
 * - description?: string - optional description text.
 *
 * HOW IT WORKS:
 * 1. Renders a `role="note"` section with warning styling.
 * 2. Shows heading and description indicating a static specimen.
 *
 * OUTPUT:
 * Returns permission-denied specimen JSX.
 *
 * USED IN:
 * Used in admin preview pages to demonstrate denied-access UI.
 *
 * IMPORTANT NOTES:
 * - Explicitly a static specimen; no real permission check ran and frontend UI is not a security boundary.
 */
export function PermissionDeniedState({
  title = "Static permission-denied specimen",
  description = "No permission check ran.",
}: Readonly<{ title?: string; description?: string }>) {
  return (
    <section
      role="note"
      className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-6"
    >
      <h2 className="text-base font-semibold text-amber-900">{title}</h2>
      <p className="mt-1 text-[13px] text-amber-800">{description}</p>
    </section>
  );
}

/**
 * FUNCTION: SuccessNotice
 *
 * PURPOSE:
 * Displays a static success notice specimen for admin preview flows.
 *
 * INPUT:
 * - title?: string - optional success heading.
 * - description?: string - optional success description.
 *
 * HOW IT WORKS:
 * 1. Renders a `role="status"` section with success styling.
 * 2. Shows heading and description indicating no real action occurred.
 *
 * OUTPUT:
 * Returns success notice JSX.
 *
 * USED IN:
 * Used in admin preview pages to demonstrate success messaging.
 *
 * IMPORTANT NOTES:
 * - Static specimen only; does not indicate a persisted backend mutation.
 */
export function SuccessNotice({
  title = "Static success notice specimen",
  description = "No preview action occurred.",
}: Readonly<{ title?: string; description?: string }>) {
  return (
    <section
      role="status"
      className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-5"
    >
      <h2 className="text-base font-semibold text-emerald-900">{title}</h2>
      <p className="mt-1 text-[13px] text-emerald-800">{description}</p>
    </section>
  );
}
