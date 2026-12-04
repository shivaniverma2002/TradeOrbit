export function LoadingState({ label }: Readonly<{ label: string }>) {
  return (
    <div role="status" aria-live="polite" className="flex items-center gap-3 rounded-2xl border border-surface-200 bg-white px-4 py-3 text-sm text-ink-700">
      <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
      {label}
    </div>
  );
}
