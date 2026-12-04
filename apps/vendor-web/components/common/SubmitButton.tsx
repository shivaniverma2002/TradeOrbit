export function SubmitButton({
  label,
  busyLabel,
  isBusy,
  disabled = false,
  className = ""
}: Readonly<{ label: string; busyLabel: string; isBusy: boolean; disabled?: boolean; className?: string }>) {
  return (
    <button
      type="submit"
      disabled={isBusy || disabled}
      aria-busy={isBusy}
      className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand-700 px-5 text-sm font-semibold text-white shadow-control transition hover:-translate-y-0.5 hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:hover:translate-y-0 ${className}`}
    >
      {isBusy && (
        <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
      )}
      {isBusy ? busyLabel : label}
    </button>
  );
}
