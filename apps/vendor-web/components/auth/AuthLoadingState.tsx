export function AuthLoadingState({ label = "Loading..." }: Readonly<{ label?: string }>) {
  return (
    <div role="status" aria-live="polite" className="flex items-center gap-3 rounded-2xl border border-ink-950/10 bg-surface-50 px-4 py-3 text-sm text-ink-700">
      <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-brand-200 border-t-brand-700" />
      <span>{label}</span>
    </div>
  );
}
