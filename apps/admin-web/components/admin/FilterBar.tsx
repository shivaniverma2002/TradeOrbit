import type { ReactNode } from "react";

/**
 * FUNCTION: FilterBar
 *
 * PURPOSE:
 * Provides a consistent container for admin filter controls, with optional heading and description.
 *
 * INPUT:
 * - children: ReactNode - filter inputs/actions rendered inside the container.
 * - heading?: string - optional section heading text.
 * - headingId?: string - optional id used for `aria-labelledby`.
 * - description?: string - optional supporting description under the heading.
 * - className?: string - optional extra classes for layout customization.
 *
 * HOW IT WORKS:
 * 1. Renders a `<section>` that can be labeled by `headingId` for accessibility.
 * 2. Conditionally renders a heading/description block when `heading` is provided.
 * 3. Renders `children` below the heading area as the filter control content.
 *
 * OUTPUT:
 * Returns a styled filter section wrapper JSX.
 *
 * USED IN:
 * Used by admin listing pages to group preview filter controls consistently.
 *
 * IMPORTANT NOTES:
 * - This component is layout/semantics only; actual filter state lives in parent components.
 */
export function FilterBar({
  children,
  heading,
  headingId,
  description,
  className = "",
}: Readonly<{
  children: ReactNode;
  heading?: string;
  headingId?: string;
  description?: string;
  className?: string;
}>) {
  return (
    <section
      aria-labelledby={headingId}
      className={`rounded-xl border border-steel-200 bg-white p-4 ${className}`}
    >
      {heading && (
        <div className="mb-4 border-b border-steel-100 pb-3">
          <h2 id={headingId} className="text-base font-semibold text-ink-900">
            {heading}
          </h2>
          {description && (
            <p className="mt-1 text-xs leading-5 text-ink-500">{description}</p>
          )}
        </div>
      )}
      {children}
    </section>
  );
}
