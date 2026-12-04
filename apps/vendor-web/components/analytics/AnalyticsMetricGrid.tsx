"use client";

import { MetricCard } from "@/components/portal/MetricCard";
import { useVendorStore } from "@/lib/vendor-store";

export function AnalyticsMetricGrid() {
  const { snapshot } = useVendorStore();

  return (
    <section aria-labelledby="analytics-metrics-heading">
      <h2 id="analytics-metrics-heading" className="sr-only">
        Illustrative analytics metrics
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {snapshot.analyticsMetrics.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </div>
    </section>
  );
}
