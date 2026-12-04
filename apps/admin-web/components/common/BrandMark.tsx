import Link from "next/link";

/**
 * FUNCTION: BrandMark
 *
 * PURPOSE:
 * Renders the TradeOrbit Admin logo as a link, optionally in a compact icon-only form.
 *
 * INPUT:
 * - compact?: boolean — when true, hides the wordmark and shrinks the icon; defaults to `false`.
 * - href?: string — destination of the logo link; defaults to `/login`.
 * - ariaLabel?: string — accessible label for the link; defaults to "TradeOrbit Admin sign in".
 * The props object is typed as `Readonly`, so props are not mutated.
 *
 * HOW IT WORKS:
 * 1. Renders a next/link with the supplied href and aria-label.
 * 2. Draws a shield-style SVG icon inside a brand-colored square whose size depends on `compact`.
 * 3. Shows the "TradeOrbit Admin" wordmark only when `compact` is false.
 *
 * OUTPUT:
 * A linked brand mark suitable for authentication screens and other app headers.
 *
 * USED IN:
 * Authentication layouts and screens that need a clickable product identity mark.
 *
 * IMPORTANT NOTES:
 * The decorative SVG is `aria-hidden`; the link's accessible name comes from `ariaLabel`, and the default destination is the sign-in page.
 */
export function BrandMark({
  compact = false,
  href = "/login",
  ariaLabel = "TradeOrbit Admin sign in",
}: Readonly<{ compact?: boolean; href?: string; ariaLabel?: string }>) {
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className="inline-flex items-center gap-2.5 rounded-lg font-semibold tracking-tight text-ink-950"
    >
      <span
        className={`grid shrink-0 place-items-center rounded-lg bg-brand-600 text-white ${
          compact ? "size-8" : "size-10"
        }`}
      >
        <svg
          viewBox="0 0 32 32"
          className={compact ? "size-5" : "size-6"}
          aria-hidden="true"
        >
          <path
            d="M16 3 27 8v8c0 6.1-4.4 10.8-11 13-6.6-2.2-11-6.9-11-13V8l11-5Z"
            fill="currentColor"
            opacity="0.16"
          />
          <path
            d="M16 6.5 24 10v6c0 4.5-3.1 8-8 9.5-4.9-1.5-8-5-8-9.5v-6l8-3.5Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="m12.5 16 2.3 2.3 4.7-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className="text-lg">
          TradeOrbit <span className="text-brand-700">Admin</span>
        </span>
      )}
    </Link>
  );
}
