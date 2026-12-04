import type { Metadata } from "next";
import { PermissionHint } from "@/components/portal/PermissionHint";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";
import { BulkImportPreview } from "@/components/products/BulkImportPreview";
import { BulkImportReportTable } from "@/components/products/BulkImportReportTable";
import { BulkImportSummary } from "@/components/products/BulkImportSummary";
import { sampleVendorSnapshot } from "@/lib/vendor-sample-data";

export const metadata: Metadata = {
  title: "Bulk import",
  description: "Sample-only vendor bulk import preview and validation report."
};

export default function BulkImportPage() {
  const [report] = sampleVendorSnapshot.importReports;

  if (!report) {
    return null;
  }

  return (
    <>
      <PortalPageHeader
        title="Bulk import preview"
        description="Inspect a static sample validation report. No file reading, upload, dry run or catalogue import is performed by this preview."
      />
      <div className="space-y-6">
        <BulkImportPreview report={report} />
        <BulkImportSummary report={report} />
        <section aria-labelledby="bulk-import-report-title" className="space-y-4">
          <h2 id="bulk-import-report-title" className="text-lg font-semibold text-ink-950">
            Sample validation report
          </h2>
          <BulkImportReportTable issues={report.issues} />
        </section>
        <PermissionHint />
      </div>
    </>
  );
}
