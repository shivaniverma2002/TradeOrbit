/**
 * FUNCTION: Pagination
 *
 * PURPOSE:
 * Renders simple previous/next pagination controls and current page status for admin tables.
 *
 * INPUT:
 * - currentPage: number - currently displayed page number.
 * - totalPages: number - total number of available pages.
 * - onPrevious: () => void - callback invoked when Previous is clicked.
 * - onNext: () => void - callback invoked when Next is clicked.
 * - resultLabel: string - text describing the visible result range/count.
 *
 * HOW IT WORKS:
 * 1. Defines a shared button class for consistent control styling.
 * 2. Renders a `<nav aria-label="Table pagination">` with result label and page indicator.
 * 3. Renders Previous/Next buttons wired to callbacks.
 * 4. Disables Previous at page 1 and Next at the final page based on numeric props.
 *
 * OUTPUT:
 * Returns pagination navigation JSX.
 *
 * USED IN:
 * Used by admin listing views to navigate paginated preview data.
 *
 * IMPORTANT NOTES:
 * - This is client-interaction UI; boundary enforcement for real data paging belongs on backend APIs.
 */
export function Pagination({
  currentPage,
  totalPages,
  onPrevious,
  onNext,
  resultLabel,
}: Readonly<{
  currentPage: number;
  totalPages: number;
  onPrevious: () => void;
  onNext: () => void;
  resultLabel: string;
}>) {
  const buttonClass =
    "inline-flex h-9 items-center justify-center rounded-lg border border-steel-200 bg-white px-3 text-xs font-medium text-ink-700 transition hover:border-steel-300 disabled:cursor-not-allowed disabled:border-steel-100 disabled:bg-steel-50 disabled:text-ink-500";

  return (
    <nav
      aria-label="Table pagination"
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-steel-200 bg-white px-3.5 py-2.5"
    >
      <p className="text-xs text-ink-500">{resultLabel}</p>
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-ink-700">
          {currentPage} / {totalPages}
        </span>
        <button
          type="button"
          onClick={onPrevious}
          disabled={currentPage <= 1}
          className={buttonClass}
        >
          Previous
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={currentPage >= totalPages}
          className={buttonClass}
        >
          Next
        </button>
      </div>
    </nav>
  );
}
