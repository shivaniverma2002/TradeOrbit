import type { ReactNode } from "react";

/**
 * FUNCTION: StatusBadge
 *
 * PURPOSE:
 * Renders a compact semantic status pill with tone-based styling for admin preview UI.
 *
 * INPUT:
 * - children: ReactNode - badge label/content.
 * - tone?: "neutral" | "success" | "warning" | "critical" | "info" - visual tone variant.
 *
 * HOW IT WORKS:
 * 1. Defines a `toneStyles` map from tone names to Tailwind class strings.
 * 2. Selects classes based on the `tone` prop (defaulting to neutral).
 * 3. Renders a styled `<span>` containing `children`.
 *
 * OUTPUT:
 * Returns a status badge JSX element.
 *
 * USED IN:
 * Used across admin tables/cards where preview statuses or labels need consistent styling.
 *
 * IMPORTANT NOTES:
 * - Tone is visual only; it does not validate business status or enforce permissions.
 */
export function StatusBadge({
  children,
  tone = "neutral",
}: Readonly<{
  children: ReactNode;
  tone?: "neutral" | "success" | "warning" | "critical" | "info";
}>) {
  const toneStyles = {
    neutral: "border-steel-200 bg-steel-50 text-ink-500",
    success: "border-emerald-200 bg-emerald-50 text-emerald-700",
    warning: "border-amber-200 bg-amber-50 text-amber-700",
    critical: "border-red-200 bg-red-50 text-red-700",
    info: "border-brand-200 bg-brand-50 text-brand-700",
  } as const;

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${toneStyles[tone]}`}
    >
      {children}
    </span>
  );
}
