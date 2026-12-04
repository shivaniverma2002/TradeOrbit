"use client";

import { barWidth } from "@/lib/vendor-format";
import { useVendorStore } from "@/lib/vendor-store";

export function AnalyticsPreviewChart() {
  const { snapshot } = useVendorStore();
  const maxValue = Math.max(...snapshot.analytics.map((point) => point.value), 1);

  return (
    <section
      aria-labelledby="analytics-chart-heading"
      className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="analytics-chart-heading" className="text-lg font-semibold text-ink-950">
            Illustrative sales trend
          </h2>
          <p className="mt-1 text-xs text-ink-500">
            Daily sample values are shown in thousands and reconcile to $128,430 sample sales. No reporting API is connected.
          </p>
        </div>
        <span className="rounded-full bg-surface-100 px-3 py-1 text-xs font-semibold text-ink-700">
          Static preview
        </span>
      </div>

      <div
        role="img"
        aria-label="Illustrative sample sales by weekday"
        className="mt-8 flex h-64 items-end gap-2 border-b border-surface-200 px-2 sm:gap-4"
      >
        {snapshot.analytics.map((point) => (
          <div key={point.id} className="flex h-full flex-1 flex-col justify-end" title={point.formattedValue}>
            <div
              className="w-full rounded-t-xl bg-brand-500/80 transition hover:bg-brand-600"
              style={{ height: barWidth(point.value, maxValue) }}
            />
          </div>
        ))}
      </div>
      <ol className="mt-3 grid grid-cols-7 gap-2 text-center text-xs text-ink-500 sm:gap-4">
        {snapshot.analytics.map((point) => (
          <li key={point.id}>
            <span className="font-semibold text-ink-700">{point.label}</span>
            <span className="mt-1 block text-[11px]">{point.formattedValue}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
