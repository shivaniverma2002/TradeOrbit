import type { AttentionLevel } from "@/lib/vendor-types";

const levelStyles: Record<AttentionLevel, string> = {
  info: "border-brand-200 bg-brand-50 text-brand-900",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
  success: "border-emerald-200 bg-emerald-50 text-emerald-900"
};

const levelLabels: Record<AttentionLevel, string> = {
  info: "Sample note",
  warning: "Sample action",
  success: "Sample update"
};

export function AttentionPanel({
  items
}: Readonly<{ items: { id: string; title: string; detail: string; level: AttentionLevel }[] }>) {
  return (
    <section aria-labelledby="attention-heading" className="min-w-0 rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 id="attention-heading" className="text-lg font-semibold text-ink-950">
            Needs attention
          </h2>
          <p className="mt-1 text-xs text-ink-500">Illustrative items only.</p>
        </div>
        <span className="rounded-full bg-surface-100 px-3 py-1 text-xs font-semibold text-ink-700">
          {items.length} sample
        </span>
      </div>
      <ul className="mt-5 space-y-3">
        {items.map((item) => (
          <li key={item.id} className={`rounded-2xl border px-4 py-3 ${levelStyles[item.level]}`}>
            <p className="text-xs font-bold uppercase tracking-[0.12em]">{levelLabels[item.level]}</p>
            <p className="mt-1 text-sm font-semibold">{item.title}</p>
            <p className="mt-1 text-xs leading-5 opacity-80">{item.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
