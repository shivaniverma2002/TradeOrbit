import type { ReactNode } from "react";

/**
 * FUNCTION: PreviewBanner
 *
 * PURPOSE:
 * Shows a prominent notice that the admin screen is a preview with fictional data and no backend requests.
 *
 * INPUT:
 * - children?: ReactNode - optional extra notice content rendered after the default message.
 *
 * HOW IT WORKS:
 * 1. Renders a `role="note"` container with an accessible preview label.
 * 2. Displays fixed preview messaging about fictional data and no backend request.
 * 3. Renders optional `children` after the default message for context-specific additions.
 *
 * OUTPUT:
 * Returns preview notice banner JSX.
 *
 * USED IN:
 * Used across admin preview pages to set expectations about non-live data.
 *
 * IMPORTANT NOTES:
 * - This is a disclosure UI element, not a technical security control.
 */
export function PreviewBanner({
  children,
}: Readonly<{ children?: ReactNode }>) {
  return (
    <div
      role="note"
      aria-label="Preview notice"
      className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-2 text-xs leading-5 text-ink-700"
    >
      <span className="font-semibold text-brand-700">Preview</span>
      <span>All data is fictional. No backend request was made.</span>
      {children}
    </div>
  );
}
