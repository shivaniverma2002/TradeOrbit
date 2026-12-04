import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
  formatNumber,
  type StatusDistributionItem,
} from "@/lib/admin/dashboard-preview-data";

/**
 * FUNCTION: StatusDistribution
 *
 * PURPOSE:
 * Shows the fictional order-status mix for the selected preview window as
 * text counts, percentages and proportional bars.
 *
 * INPUT:
 * - items: `readonly StatusDistributionItem[]` with status labels, counts and
 *   precomputed percentages from the local dataset.
 * - rangeLabel: `string` naming the preview window in the subtitle.
 *
 * HOW IT WORKS:
 * 1. Renders a labelled section with a "FICTIONAL STATUSES" badge.
 * 2. Maps each status item to a list row.
 * 3. Displays the count with `formatNumber` and the supplied `percentage`.
 * 4. Uses that percentage as the inline `width` of a decorative bar.
 *
 * OUTPUT:
 * A list of status rows with text summaries and visual proportion bars.
 *
 * USED IN:
 * Rendered beside `TopProducts` in the middle grid of `DashboardPreview`.
 *
 * IMPORTANT NOTES:
 * Percentages are fictional values supplied by the preview data, not computed
 * here. The bars are `aria-hidden`; counts and percentages remain as text.
 */
export function StatusDistribution({
  items,
  rangeLabel,
}: Readonly<{
  items: readonly StatusDistributionItem[];
  rangeLabel: string;
}>) {
  /**
   * FUNCTION: items.map callback
   *
   * PURPOSE:
   * Converts one fictional status record into a labelled proportion row.
   *
   * INPUT:
   * - item: a `StatusDistributionItem` with status, count and percentage.
   *
   * HOW IT WORKS:
   * 1. Uses `item.status` as the React list key.
   * 2. Shows the status in a `StatusBadge` with a fictional suffix.
   * 3. Formats `item.count` with `formatNumber` and prints the supplied
   *   percentage alongside it.
   * 4. Applies `item.percentage` as an inline width on the decorative bar.
   *
   * OUTPUT:
   * A single status row with text and a visual proportion indicator.
   *
   * USED IN:
   * The ordered status list inside `StatusDistribution`.
   *
   * IMPORTANT NOTES:
   * The bar is hidden from assistive technology; the text carries the
   * same fictional figures. No workflow state is derived from it.
   */
  return (
    <section
      id="order-status-distribution"
      aria-labelledby="order-status-heading"
      className="admin-card scroll-mt-24 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="order-status-heading"
            className="text-base font-semibold text-ink-900"
          >
            Order status distribution
          </h2>
          <p className="mt-1 text-xs leading-5 text-ink-500">
            Fictional {rangeLabel} order mix shown as text and proportional
            bars.
          </p>
        </div>
        <FictionalDataBadge label="FICTIONAL STATUSES" />
      </div>

      <ul className="mt-4 space-y-4">
        {/* Each status becomes one fictional count plus proportional bar. */}
        {items.map((item) => (
          <li key={item.status}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusBadge>{item.status} (fictional)</StatusBadge>
              <span className="text-xs font-semibold tabular-nums text-ink-700">
                {formatNumber(item.count)} fictional orders · {item.percentage}%
              </span>
            </div>
            <div
              aria-hidden="true"
              className="mt-2 h-2 overflow-hidden rounded-full bg-steel-100"
            >
              <div
                className="h-full rounded-full bg-brand-600/80"
                style={{ width: `${item.percentage}%` }}
              />
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-4 text-xs leading-5 text-ink-500">
        Status labels are fictional preview labels. No workflow state is
        authoritative and no backend record is displayed.
      </p>
    </section>
  );
}
