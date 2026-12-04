import type { ImportReport } from "@/lib/vendor-types";

export function BulkImportSummary({ report }: Readonly<{ report: ImportReport }>) {
  const cards = [
    { label: "Sample rows", value: report.totalRows },
    { label: "Sample valid", value: report.validRows },
    { label: "Sample rejected", value: report.rejectedRows },
    { label: "Sample warnings", value: report.warningRows }
  ];

  return (
    <section aria-label="Sample import summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <article key={card.label} className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-500">{card.label}</p>
          <p className="mt-3 text-3xl font-semibold text-ink-950">{card.value}</p>
          <p className="mt-2 text-xs leading-5 text-ink-500">Static report value only</p>
        </article>
      ))}
    </section>
  );
}
