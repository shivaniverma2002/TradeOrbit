"use client";

import { MetricCard } from "@/components/portal/MetricCard";
import { useVendorStore } from "@/lib/vendor-store";

export function MetricGrid() {
  const { snapshot } = useVendorStore();

  return (
    <section aria-labelledby="dashboard-metrics-heading">
      <h2 id="dashboard-metrics-heading" className="sr-only">
        Illustrative dashboard metrics
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {snapshot.metrics.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </div>
    </section>
  );
}
