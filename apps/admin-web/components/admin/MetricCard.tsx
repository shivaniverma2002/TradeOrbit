import type { ReactNode } from "react";

/**
 * FUNCTION: MetricCard
 *
 * PURPOSE:
 * Renders a compact dashboard metric tile with label, description, value, and optional comparison/icon.
 *
 * INPUT:
 * - label: string - metric name displayed at the top.
 * - description: string - short explanatory text for the metric.
 * - icon?: ReactNode - optional decorative icon element.
 * - value: string - primary metric value shown prominently.
 * - comparison?: string - optional secondary comparison/context text.
 *
 * HOW IT WORKS:
 * 1. Renders an `<article>` card container for a single metric.
 * 2. Displays label/description and conditionally renders an icon block.
 * 3. Renders the primary value and optional comparison text below it.
 *
 * OUTPUT:
 * Returns metric card JSX for admin dashboard/summary surfaces.
 *
 * USED IN:
 * Used in admin preview dashboard metric sections.
 *
 * IMPORTANT NOTES:
 * - Presentational component only; values are supplied by caller and may be fictional preview data.
 */
export function MetricCard({
  label,
  description,
  icon,
  value,
  comparison,
}: Readonly<{
  label: string;
  description: string;
  icon?: ReactNode;
  value: string;
  comparison?: string;
}>) {
  return (
    <article className="rounded-xl border border-steel-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-ink-500">{label}</p>
          <p className="mt-0.5 text-[11px] leading-4 text-ink-500">
            {description}
          </p>
        </div>
        {icon && (
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
            {icon}
          </div>
        )}
      </div>
      <p className="mt-4 text-2xl font-semibold tracking-tight text-ink-950">
        {value}
      </p>
      {comparison && <p className="mt-1 text-xs text-ink-500">{comparison}</p>}
    </article>
  );
}
