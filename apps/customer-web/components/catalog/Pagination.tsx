export type PaginationProps = {
  page: number;
  totalPages: number;
  disabled?: boolean;
  onChange: (page: number) => void;
};

function pageNumbers(current: number, total: number): number[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const start = Math.max(1, current - 2);
  const end = Math.min(total, start + 4);
  const adjustedStart = Math.max(1, end - 4);
  const adjustedEnd = Math.min(total, adjustedStart + 4);

  return Array.from(
    { length: adjustedEnd - adjustedStart + 1 },
    (_, index) => adjustedStart + index
  );
}

export default function Pagination({ page, totalPages, disabled = false, onChange }: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const buttonClass =
    "flex min-h-11 min-w-11 items-center justify-center rounded-2xl border border-ink-950/10 px-3 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:text-ink-500/60 disabled:hover:bg-transparent";

  return (
    <nav aria-label="Sample product pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={disabled || page <= 1}
        className={buttonClass}
      >
        Previous
      </button>
      {pageNumbers(page, totalPages).map((value) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          disabled={disabled}
          aria-current={value === page ? "page" : undefined}
          className={
            value === page
              ? `${buttonClass} border-brand-600 bg-brand-600 text-white hover:bg-brand-700`
              : buttonClass
          }
        >
          {value}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={disabled || page >= totalPages}
        className={buttonClass}
      >
        Next
      </button>
    </nav>
  );
}
