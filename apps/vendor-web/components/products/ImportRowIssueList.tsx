import type { ImportIssue } from "@/lib/vendor-types";

export function ImportRowIssueList({ issue }: Readonly<{ issue: ImportIssue }>) {
  return (
    <article className="rounded-2xl border border-surface-200 bg-surface-50 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
          Row {issue.row}
        </span>
        <span className="text-sm font-semibold text-ink-900">{issue.issueType}</span>
      </div>
      <p className="mt-3 text-xs text-ink-500">Sample SKU: {issue.sku}</p>
      <p className="mt-2 text-sm leading-6 text-ink-700">{issue.message}</p>
      <p className="mt-2 text-xs leading-5 text-ink-500">{issue.suggestedAction}</p>
    </article>
  );
}
