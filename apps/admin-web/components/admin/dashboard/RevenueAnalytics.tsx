import type { DashboardPreviewData } from "@/lib/admin/dashboard-preview-data";
import { PreviewBarChart } from "./PreviewBarChart";

/**
 * FUNCTION: RevenueAnalytics
 *
 * PURPOSE:
 * Groups the two fictional chart views under a single revenue-analytics
 * heading for the selected preview window.
 *
 * INPUT:
 * - data: `DashboardPreviewData` containing `rangeLabel` and the shared
 *   fictional `series` chart points.
 *
 * HOW IT WORKS:
 * 1. Renders a labelled section explaining that charts update locally with the
 *    fictional time range.
 * 2. Builds two `PreviewBarChart` instances from the same `data.series`.
 * 3. Selects `metric="revenue"` for the first chart and `metric="orders"` for
 *    the second, with descriptions derived from `data.rangeLabel`.
 *
 * OUTPUT:
 * A two-column grid of fictional revenue and order-volume charts.
 *
 * USED IN:
 * Rendered directly below `OverviewMetrics` in `DashboardPreview`.
 *
 * IMPORTANT NOTES:
 * The component only forwards data; it does not compute analytics or fetch
 * anything. Both charts are explicitly fictional and non-actionable.
 */
export function RevenueAnalytics({
  data,
}: Readonly<{ data: DashboardPreviewData }>) {
  return (
    <section aria-labelledby="revenue-analytics-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="revenue-analytics-heading"
            className="text-base font-semibold text-ink-900"
          >
            Revenue analytics
          </h2>
          <p className="mt-1 text-xs leading-5 text-ink-500">
            Charts update locally when the fictional time range changes.
          </p>
        </div>
      </div>

      <div className="mt-4 grid items-stretch gap-5 xl:grid-cols-2">
        <PreviewBarChart
          id="fictional-revenue-chart"
          title="Fictional revenue"
          description={`Fictional revenue sampled across ${data.rangeLabel}.`}
          rangeLabel={data.rangeLabel}
          points={data.series}
          metric="revenue"
        />
        <PreviewBarChart
          id="fictional-order-volume-chart"
          title="Fictional order volume"
          description={`Fictional order counts sampled across ${data.rangeLabel}.`}
          rangeLabel={data.rangeLabel}
          points={data.series}
          metric="orders"
        />
      </div>
    </section>
  );
}
