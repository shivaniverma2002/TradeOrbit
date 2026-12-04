import type { ReactNode } from "react";

/**
 * FUNCTION: Container
 *
 * PURPOSE:
 * Provides a reusable, centered width-constrained wrapper for page content.
 *
 * INPUT:
 * - children: ReactNode — the content to be laid out inside the wrapper.
 * - className?: string — optional extra Tailwind classes appended to the defaults; defaults to an empty string.
 * The props object is typed as `Readonly`, so props are not mutated.
 *
 * HOW IT WORKS:
 * 1. Applies centered margins, full width, a 1400px maximum width and responsive horizontal padding.
 * 2. Appends any caller-supplied `className` so callers can extend the layout without replacing it.
 * 3. Renders `children` inside the resulting `<div>`.
 *
 * OUTPUT:
 * A single `<div>` containing the provided children with consistent page gutters.
 *
 * USED IN:
 * Page and section layouts that need a shared max-width container.
 *
 * IMPORTANT NOTES:
 * Purely presentational; no state, data fetching or behavior is involved.
 */
export function Container({
  children,
  className = "",
}: Readonly<{ children: ReactNode; className?: string }>) {
  return (
    <div
      className={`mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8 ${className}`}
    >
      {children}
    </div>
  );
}
