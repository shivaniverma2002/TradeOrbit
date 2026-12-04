/**
 * FUNCTION: FictionalDataBadge
 *
 * PURPOSE:
 * Displays a small badge indicating that visible admin data is fictional preview content.
 *
 * INPUT:
 * - label?: string - optional badge text; defaults to "Fictional data".
 *
 * HOW IT WORKS:
 * 1. Accepts an optional `label` prop with a default value.
 * 2. Renders a styled inline `<span>` containing the label text.
 *
 * OUTPUT:
 * Returns badge JSX for preview data labeling.
 *
 * USED IN:
 * Used in admin preview surfaces where fictional/sample data must be clearly marked.
 *
 * IMPORTANT NOTES:
 * - This is a visual disclosure only; it does not enforce data isolation or security.
 */
export function FictionalDataBadge({
  label = "Fictional data",
}: Readonly<{ label?: string }>) {
  return (
    <span className="inline-flex shrink-0 items-center rounded border border-steel-200 bg-steel-50 px-2 py-0.5 text-[11px] font-medium text-ink-500">
      {label}
    </span>
  );
}
