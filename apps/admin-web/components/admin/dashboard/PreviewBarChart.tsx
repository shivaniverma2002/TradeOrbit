import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
  type ChartPoint,
} from "@/lib/admin/dashboard-preview-data";

/**
 * FUNCTION: PreviewBarChart
 *
 * PURPOSE:
 * Renders a fictional bar chart plus an accessible text table for one metric
 * (revenue or order count) from the selected preview dataset.
 *
 * INPUT:
 * - id: `string` used to build heading IDs and keep headings associated with
 *   their section.
 * - title: `string` shown as the chart heading.
 * - description: `string` shown under the heading.
 * - rangeLabel: `string` naming the fictional preview window.
 * - points: `readonly ChartPoint[]` containing period labels, revenue values
 *   and order counts.
 * - metric: `"revenue" | "orders"` selecting which value the bars represent.
 *
 * HOW IT WORKS:
 * 1. Extracts the chosen numeric field from every point into `values`.
 * 2. Calculates `maxValue` with `Math.max` to use as the bar-height baseline.
 * 3. Defines short and full formatting helpers that switch between currency
 *   and plain-number formatting based on `metric`.
 * 4. Renders a decorative bar area where each bar height is a percentage of
 *   `maxValue` with an 8 percent minimum for visibility.
 * 5. Renders a visually hidden table so the same fictional values are
 *   available to assistive technology.
 *
 * OUTPUT:
 * A labelled chart section with visual bars, a caption and an `sr-only` data
 * table.
 *
 * USED IN:
 * Used twice by `RevenueAnalytics`, once for fictional revenue and once for
 * fictional order volume.
 *
 * IMPORTANT NOTES:
 * The visual bar area is `aria-hidden`; the hidden table is the accessible
 * source of truth. All values are fictional and no backend request is made.
 */
export function PreviewBarChart({
  id,
  title,
  description,
  rangeLabel,
  points,
  metric,
}: Readonly<{
  id: string;
  title: string;
  description: string;
  rangeLabel: string;
  points: readonly ChartPoint[];
  metric: "revenue" | "orders";
}>) {
  /**
   * FUNCTION: points.map callback (values)
   *
   * PURPOSE:
   * Extracts the numeric series used to scale the chart bars.
   *
   * INPUT:
   * - point: a `ChartPoint` with fictional `revenue` and `orders` values.
   *
   * HOW IT WORKS:
   * 1. Checks the `metric` prop.
   * 2. Selects `point.revenue` for revenue charts or `point.orders` for
   *    order-volume charts.
   *
   * OUTPUT:
   * A number for the current period.
   *
   * USED IN:
   * Builds the `values` array consumed by `Math.max` to set the bar scale.
   *
   * IMPORTANT NOTES:
   * This is a local transformation of fictional preview data only.
   */
  const values = points.map((point) =>
    metric === "revenue" ? point.revenue : point.orders,
  );
  const maxValue = Math.max(...values);

  /**
   * FUNCTION: formatValue
   *
   * PURPOSE:
   * Formats a short label for the value printed above each visual bar.
   *
   * INPUT:
   * - value: `number` from the selected fictional data series.
   *
   * HOW IT WORKS:
   * 1. Branches on the `metric` prop.
   * 2. Uses `formatCompactCurrency` for revenue to keep labels compact.
   * 3. Uses `formatNumber` for order counts.
   *
   * OUTPUT:
   * A compact display string for the bar label.
   *
   * USED IN:
   * The small centred labels inside the decorative bar area.
   *
   * IMPORTANT NOTES:
   * The compact form is only for visual space; the hidden table uses the full
   * formatter instead.
   */
  const formatValue = (value: number) =>
    metric === "revenue" ? formatCompactCurrency(value) : formatNumber(value);

  /**
   * FUNCTION: formatFullValue
   *
   * PURPOSE:
   * Formats a complete value for the screen-reader-only data table.
   *
   * INPUT:
   * - value: `number` from the selected fictional data series.
   *
   * HOW IT WORKS:
   * 1. Branches on the `metric` prop.
   * 2. Uses `formatCurrency` for full revenue amounts.
   * 3. Uses `formatNumber` for full order counts.
   *
   * OUTPUT:
   * A complete, human-readable string for the selected metric.
   *
   * USED IN:
   * The `sr-only` table rows that mirror the visual bars.
   *
   * IMPORTANT NOTES:
   * Currency formatting is applied to fictional money values only.
   */
  const formatFullValue = (value: number) =>
    metric === "revenue" ? formatCurrency(value) : formatNumber(value);

  /**
   * FUNCTION: points.map callback (accessible rows)
   *
   * PURPOSE:
   * Mirrors each fictional chart point as an accessible table row.
   *
   * INPUT:
   * - point: a `ChartPoint` with a period label and fictional values.
   *
   * HOW IT WORKS:
   * 1. Uses `point.label` as the row key and row header.
   * 2. Selects the revenue or orders field using the `metric` prop.
   * 3. Passes that number through `formatFullValue` for the cell.
   *
   * OUTPUT:
   * A period/value row in the visually hidden table.
   *
   * USED IN:
   * The `sr-only` table that provides the chart's text alternative.
   *
   * IMPORTANT NOTES:
   * This table is the non-visual representation of fictional data;
   * it does not trigger requests or expose real transactions.
   */
  return (
    <section aria-labelledby={`${id}-title`} className="admin-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3
            id={`${id}-title`}
            className="text-base font-semibold text-ink-900"
          >
            {title}
          </h3>
          <p className="mt-1 text-xs leading-5 text-ink-500">{description}</p>
        </div>
        <FictionalDataBadge label="FICTIONAL CHART" />
      </div>

      <figure className="mt-4">
        <div
          aria-hidden="true"
          className="flex h-52 items-end gap-1.5 rounded-lg border border-steel-200 bg-steel-50 px-2 pb-3 pt-4 sm:gap-3 sm:px-4"
        >
          {points.map((point) => {
            /**
             * FUNCTION: points.map callback (bars)
             *
             * PURPOSE:
             * Converts each fictional data point into a labelled visual bar.
             *
             * INPUT:
             * - point: a `ChartPoint` with a period label and fictional values.
             *
             * HOW IT WORKS:
             * 1. Picks `revenue` or `orders` based on the `metric` prop.
             * 2. Divides that value by `maxValue`, multiplies by 68 and rounds to
             *    get a percentage height.
             * 3. Applies `Math.max(..., 8)` so small values remain visible.
             * 4. Returns a column containing the short formatted label, the bar
             *    whose inline `height` uses the calculated percentage, and the
             *    period label.
             *
             * OUTPUT:
             * One decorative bar column for the current period.
             *
             * USED IN:
             * The `aria-hidden` bar area inside the chart figure.
             *
             * IMPORTANT NOTES:
             * Heights are derived presentation values, not analytics. The same
             * data is exposed in the hidden table for assistive technology.
             */
            const value = metric === "revenue" ? point.revenue : point.orders;
            const height = Math.max(8, Math.round((value / maxValue) * 68));

            return (
              <div
                key={point.label}
                className="flex h-full min-w-0 flex-1 flex-col justify-end gap-2"
              >
                <span className="hidden text-center text-[11px] font-medium leading-4 text-ink-500 sm:block">
                  {formatValue(value)}
                </span>
                <div
                  className="w-full rounded-t-md bg-brand-600/80"
                  style={{ height: `${height}%` }}
                />
                <span className="truncate text-center text-[11px] font-medium leading-4 text-ink-500">
                  {point.label}
                </span>
              </div>
            );
          })}
        </div>
        <figcaption className="mt-3 text-xs leading-5 text-ink-500">
          Fictional {metric} values for {rangeLabel}. No backend request was
          made and no real transactions are represented.
        </figcaption>
        <table className="sr-only">
          <caption>
            Fictional {metric} values for {rangeLabel}
          </caption>
          <thead>
            <tr>
              <th scope="col">Period</th>
              <th scope="col">Fictional {metric}</th>
            </tr>
          </thead>
          <tbody>
            {/* Each point becomes one screen-reader table row of fictional values. */}
            {points.map((point) => (
              <tr key={point.label}>
                <th scope="row">{point.label}</th>
                <td>
                  {formatFullValue(
                    metric === "revenue" ? point.revenue : point.orders,
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    </section>
  );
}
