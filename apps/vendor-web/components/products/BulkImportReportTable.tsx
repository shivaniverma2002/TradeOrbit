"use client";

import { useState } from "react";
import { TextField } from "@/components/common/TextField";
import { DataTable, type DataTableColumn } from "@/components/portal/DataTable";
import type { ImportIssue } from "@/lib/vendor-types";
import { ImportRowIssueList } from "./ImportRowIssueList";

export function BulkImportReportTable({ issues }: Readonly<{ issues: ImportIssue[] }>) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();

  const filteredIssues = issues.filter((issue) =>
    [issue.row.toString(), issue.sku, issue.issueType, issue.message, issue.suggestedAction]
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery)
  );

  const columns: DataTableColumn<ImportIssue>[] = [
    {
      key: "row",
      header: "Row",
      cell: (issue) => <span className="font-semibold text-ink-900">{issue.row}</span>
    },
    {
      key: "sku",
      header: "Sample SKU",
      cell: (issue) => <span className="text-ink-700">{issue.sku}</span>
    },
    {
      key: "issue",
      header: "Issue",
      cell: (issue) => <ImportRowIssueList issue={issue} />
    }
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <TextField
          id="bulk-import-issue-filter"
          label="Filter sample issue rows"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          hint="Filter by row, SKU, issue text or suggested action."
        />
        <button
          type="button"
          onClick={() => setQuery("")}
          disabled={!query}
          className="h-12 rounded-2xl border border-surface-200 px-5 text-sm font-semibold text-ink-700 transition hover:border-brand-200 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Clear filter
        </button>
      </div>
      <DataTable
        caption="Sample bulk import validation report"
        columns={columns}
        rows={filteredIssues}
        rowKey={(issue) => issue.id}
        emptyMessage="No sample issue rows match this filter. Clear the filter to see the sample report."
      />
      <p className="text-xs leading-5 text-ink-500">
        Showing {filteredIssues.length} of {issues.length} sample issue rows. This filter runs locally; no import data is
        uploaded or processed.
      </p>
    </div>
  );
}
