import type { PortalMetric, TrendDirection } from "@/lib/vendor-types";

const trendStyles: Record<TrendDirection, string> = {
  up: "text-emerald-700",
  down: "text-rose-700",
  flat: "text-ink-500"
};

const trendSymbols: Record<TrendDirection, string> = {
  up: "+",
  down: "-",
  flat: "="
};

export function MetricCard({ metric }: Readonly<{ metric: PortalMetric }>) {
  return (
    <article className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-500">{metric.label}</p>
      <p className="mt-4 text-3xl font-semibold tracking-tight text-ink-950">{metric.value}</p>
      <p className="mt-2 text-xs leading-5 text-ink-500">{metric.caption}</p>
      <p className={`mt-5 text-xs font-semibold ${trendStyles[metric.trend]}`}>
        <span aria-hidden="true">{trendSymbols[metric.trend]}</span> {metric.trendLabel}
      </p>
    </article>
  );
}
