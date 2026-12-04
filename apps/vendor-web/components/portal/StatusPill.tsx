import type { StatusTone } from "@/lib/vendor-types";

const toneStyles: Record<StatusTone, string> = {
  brand: "border-brand-200 bg-brand-50 text-brand-800",
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  rose: "border-rose-200 bg-rose-50 text-rose-800",
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-800",
  slate: "border-slate-200 bg-slate-50 text-slate-700"
};

export function StatusPill({ status, tone }: Readonly<{ status: string; tone: StatusTone }>) {
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${toneStyles[tone]}`}>
      {status}
    </span>
  );
}
