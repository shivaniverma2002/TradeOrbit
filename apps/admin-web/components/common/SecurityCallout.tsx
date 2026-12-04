import type { ReactNode } from "react";

/**
 * FUNCTION: SecurityCallout
 *
 * PURPOSE:
 * Renders a reusable security-themed informational panel with a title and body content.
 *
 * INPUT:
 * - title: string — heading shown in the callout.
 * - children: ReactNode — explanatory content rendered under the heading.
 * The props object is typed as `Readonly`, so props are not mutated.
 *
 * HOW IT WORKS:
 * 1. Renders an `<aside>` labelled "Security notice" for assistive technology.
 * 2. Shows a decorative shield SVG next to the heading.
 * 3. Places the supplied children in a small-text container beneath the heading.
 *
 * OUTPUT:
 * A bordered card presenting the security title and message.
 *
 * USED IN:
 * Authentication and account pages that explain security practices to the user.
 *
 * IMPORTANT NOTES:
 * Static presentational component; the SVG is `aria-hidden` and the aside label supplies the accessible region name.
 */
export function SecurityCallout({
  title,
  children,
}: Readonly<{ title: string; children: ReactNode }>) {
  return (
    <aside
      aria-label="Security notice"
      className="rounded-xl border border-steel-200 bg-white p-4"
    >
      <div className="flex gap-3">
        <svg
          viewBox="0 0 24 24"
          className="mt-0.5 size-5 shrink-0 text-brand-700"
          aria-hidden="true"
        >
          <path
            d="M12 3 5 6v5c0 4.2 2.9 7.6 7 9 4.1-1.4 7-4.8 7-9V6l-7-3Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
        <div>
          <h2 className="text-sm font-semibold text-ink-900">{title}</h2>
          <div className="mt-1 text-xs leading-5 text-ink-500">{children}</div>
        </div>
      </div>
    </aside>
  );
}
