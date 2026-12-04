import { FormNotice } from "@/components/common/FormNotice";
import { vendorApiContractNotice, vendorApiContracts } from "@/lib/vendor-api-contracts";
import type { ImportReport } from "@/lib/vendor-types";

export function BulkImportPreview({ report }: Readonly<{ report: ImportReport }>) {
  return (
    <section aria-labelledby="bulk-import-preview-title" className="space-y-5 rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:p-6">
      <div>
        <h2 id="bulk-import-preview-title" className="text-lg font-semibold text-ink-950">
          Static preview and validation report
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink-500">
          This preview shows a fabricated import report. No file input, upload, parsing, dry run or import action is
          connected.
        </p>
      </div>

      <FormNotice tone="info" title="Sample file only">
        The displayed file name is <span className="font-semibold">{report.fileName}</span>. Nothing was read, validated
        against a backend, or imported.
      </FormNotice>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-dashed border-surface-200 bg-surface-50 p-4">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-500">Preview state</p>
          <p className="mt-2 text-sm font-semibold text-ink-900">{report.statusLabel}</p>
        </div>
        <div className="rounded-2xl border border-dashed border-surface-200 bg-surface-50 p-4">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-500">
            Future API contract placeholder
          </p>
          <p className="mt-2 break-all text-sm font-semibold text-ink-900">{vendorApiContracts.bulkImport}</p>
          <p className="mt-2 text-xs leading-5 text-ink-500">{vendorApiContractNotice}</p>
        </div>
      </div>

      <button
        type="button"
        disabled
        className="w-full rounded-2xl border border-surface-200 px-5 py-3 text-sm font-semibold text-ink-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        Upload unavailable in preview
      </button>
    </section>
  );
}
