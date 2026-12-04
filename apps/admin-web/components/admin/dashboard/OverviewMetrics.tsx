import { MetricCard } from "@/components/admin/MetricCard";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import {
  CustomersIcon,
  OrdersIcon,
  SalesIcon,
  SellersIcon,
} from "@/components/admin/icons";
import type { DashboardMetric } from "@/lib/admin/dashboard-preview-data";

const metricIcons = {
  revenue: <SalesIcon />,
  orders: <OrdersIcon />,
  customers: <CustomersIcon />,
  vendors: <SellersIcon />,
} as const;

/**
 * FUNCTION: OverviewMetrics
 *
 * PURPOSE:
 * Displays the four fictional high-level dashboard figures as reusable metric
 * cards for the currently selected preview window.
 *
 * INPUT:
 * - metrics: `readonly DashboardMetric[]` supplied by the selected fictional
 *   dashboard dataset.
 * - rangeLabel: `string` describing the preview window in the subtitle.
 *
 * HOW IT WORKS:
 * 1. Renders a labelled section with a `FictionalDataBadge`.
 * 2. Iterates over `metrics` with `Array.prototype.map`.
 * 3. For each metric, chooses a prebuilt icon from `metricIcons` using the
 *   metric's `icon` key and forwards the label, description, value and
 *   comparison to `MetricCard`.
 *
 * OUTPUT:
 * A responsive grid of `MetricCard` elements showing fictional KPI values.
 *
 * USED IN:
 * Rendered near the top of `DashboardPreview` whenever the data specimen is
 * shown.
 *
 * IMPORTANT NOTES:
 * The icons are static JSX constants rather than fetched assets. The values
 * are fictional preview figures; this component performs no calculation or
 * backend request.
 */
export function OverviewMetrics({
  metrics,
  rangeLabel,
}: Readonly<{
  metrics: readonly DashboardMetric[];
  rangeLabel: string;
}>) {
  /**
   * FUNCTION: metrics.map callback
   *
   * PURPOSE:
   * Converts each fictional metric record into a presentational KPI card.
   *
   * INPUT:
   * - metric: a `DashboardMetric` containing an id, label, description,
   *   icon key, value and comparison text.
   *
   * HOW IT WORKS:
   * 1. Uses `metric.id` as the React list key.
   * 2. Looks up the matching icon element in the `metricIcons` map.
   * 3. Passes the remaining fields through to `MetricCard` unchanged.
   *
   * OUTPUT:
   * One `MetricCard` showing a fictional overview figure.
   *
   * USED IN:
   * The overview metrics grid inside `OverviewMetrics`.
   *
   * IMPORTANT NOTES:
   * This callback only maps local preview data to UI; it does not derive
   * new analytics or contact any service.
   */
  return (
    <section aria-labelledby="overview-metrics-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="overview-metrics-heading"
            className="text-base font-semibold text-ink-900"
          >
            Overview metrics
          </h2>
          <p className="mt-1 text-xs leading-5 text-ink-500">
            Fictional values for the selected {rangeLabel} preview window.
          </p>
        </div>
        <FictionalDataBadge label="ALL FIGURES FICTIONAL" />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Each metric becomes one fictional KPI card. */}
        {metrics.map((metric) => (
          <MetricCard
            key={metric.id}
            label={metric.label}
            description={metric.description}
            icon={metricIcons[metric.icon]}
            value={metric.value}
            comparison={metric.comparison}
          />
        ))}
      </div>
    </section>
  );
}
