"use client";

import { useState, type ChangeEvent } from "react";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { FilterBar } from "@/components/admin/FilterBar";
import { MetricCard } from "@/components/admin/MetricCard";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PermissionDeniedState,
} from "@/components/admin/states";
import { PreviewBanner } from "@/components/admin/PreviewBanner";
import {
  PLACEHOLDER_KPIS,
  PREVIEW_STATE_OPTIONS,
  REPORT_CONTROLS_NOTE,
  REPORT_DEFINITION_NOTE,
  REPORT_EXPORT_NOTE,
  REPORT_FAMILIES,
  type PlaceholderKpi,
  type PreviewState,
  type ReportFamilyRow,
} from "@/lib/admin/reports-preview-data";

const controlClass = "admin-control h-10";

const placeholderTextClass = "text-ink-500";

/**
 * FUNCTION: renderReportFamily
 *
 * PURPOSE:
 * Renders the planned report family name for one table row.
 *
 * INPUT:
 * - row: ReportFamilyRow - one fictional report-family entry.
 *
 * HOW IT WORKS:
 * 1. Reads the `reportFamily` label from the row.
 * 2. Wraps it in bold text so the report name stands out.
 *
 * OUTPUT:
 * Returns the JSX shown in the "Report family" column.
 *
 * USED IN:
 * The report-family column of the shared DataTable.
 *
 * IMPORTANT NOTES:
 * The label comes from the requirements only; no metric value is calculated.
 */
function renderReportFamily(row: ReportFamilyRow) {
  return <span className="font-medium text-ink-900">{row.reportFamily}</span>;
}

/**
 * FUNCTION: renderSourceRequirement
 *
 * PURPOSE:
 * Renders the source requirement reference for one table row.
 *
 * INPUT:
 * - row: ReportFamilyRow - one fictional report-family entry.
 *
 * HOW IT WORKS:
 * 1. Reads the `sourceRequirement` string from the row.
 * 2. Displays it as small text so the reference stays readable.
 *
 * OUTPUT:
 * Returns the JSX shown in the "Source requirement" column.
 *
 * USED IN:
 * The source-requirement column of the shared DataTable.
 *
 * IMPORTANT NOTES:
 * This is documentation traceability only, not a link or a backend request.
 */
function renderSourceRequirement(row: ReportFamilyRow) {
  return (
    <span className="text-[11px] leading-5 text-ink-500">
      {row.sourceRequirement}
    </span>
  );
}

/**
 * FUNCTION: renderDefinitionStatus
 *
 * PURPOSE:
 * Renders the definition status for one report family.
 *
 * INPUT:
 * - row: ReportFamilyRow - one fictional report-family entry.
 *
 * HOW IT WORKS:
 * 1. Reads the `definitionStatus` value from the row.
 * 2. Shows it in a neutral StatusBadge because no definition is approved.
 *
 * OUTPUT:
 * Returns the JSX shown in the "Definition status" column.
 *
 * USED IN:
 * The definition-status column of the shared DataTable.
 *
 * IMPORTANT NOTES:
 * This badge is informational only; it does not represent a workflow status.
 */
function renderDefinitionStatus(row: ReportFamilyRow) {
  return <StatusBadge tone="neutral">{row.definitionStatus}</StatusBadge>;
}

/**
 * FUNCTION: getReportRowKey
 *
 * PURPOSE:
 * Gives each report-family row a stable React key.
 *
 * INPUT:
 * - row: ReportFamilyRow - one fictional report-family entry.
 *
 * HOW IT WORKS:
 * 1. Returns the row's `id`, which comes from the local fixture.
 *
 * OUTPUT:
 * Returns a string key for the shared DataTable.
 *
 * USED IN:
 * The `getRowKey` prop of the report-family DataTable.
 *
 * IMPORTANT NOTES:
 * The id is a local preview identifier, not a database record id.
 */
function getReportRowKey(row: ReportFamilyRow) {
  return row.id;
}

/**
 * FUNCTION: renderPlaceholderKpi
 *
 * PURPOSE:
 * Renders one placeholder KPI card with no numeric value.
 *
 * INPUT:
 * - item: PlaceholderKpi - one local placeholder definition.
 *
 * HOW IT WORKS:
 * 1. Passes the label to MetricCard.
 * 2. Uses the fixture value, which is always the "—" placeholder.
 * 3. Shows "Decision required" as the comparison text.
 *
 * OUTPUT:
 * Returns a MetricCard element for the preview grid.
 *
 * USED IN:
 * The placeholder KPI card grid in ReportsAnalyticsPreview.
 *
 * IMPORTANT NOTES:
 * No revenue, conversion, commission, payout, or other metric is calculated.
 */
function renderPlaceholderKpi(item: PlaceholderKpi) {
  return (
    <MetricCard
      key={item.id}
      label={item.label}
      description="No approved definition."
      value={item.value}
      comparison={item.definitionStatus}
    />
  );
}

/**
 * FUNCTION: renderPreviewStateOption
 *
 * PURPOSE:
 * Renders one option in the local preview-state specimen select.
 *
 * INPUT:
 * - option: one entry from `PREVIEW_STATE_OPTIONS` with a value and label.
 *
 * HOW IT WORKS:
 * 1. Uses the option value as both the React key and the select value.
 * 2. Displays the option label to the user.
 *
 * OUTPUT:
 * Returns an `<option>` element for the local specimen select.
 *
 * USED IN:
 * The "Preview state specimen" select in ReportsAnalyticsPreview.
 *
 * IMPORTANT NOTES:
 * This option only changes local presentation; it is not a report filter.
 */
function renderPreviewStateOption(
  option: (typeof PREVIEW_STATE_OPTIONS)[number],
) {
  return (
    <option key={option.value} value={option.value}>
      {option.label}
    </option>
  );
}

// Uses only the report-family labels and requirement references from the SRS.
const reportColumns: readonly DataTableColumn<ReportFamilyRow>[] = [
  {
    id: "reportFamily",
    header: "Report family",
    render: renderReportFamily,
  },
  {
    id: "sourceRequirement",
    header: "Source requirement",
    render: renderSourceRequirement,
  },
  {
    id: "definitionStatus",
    header: "Definition status",
    render: renderDefinitionStatus,
  },
];

/**
 * FUNCTION: ReportsAnalyticsPreview
 *
 * PURPOSE:
 * Renders the fictional, read-only Reports & Analytics preview screen.
 *
 * INPUT:
 * None. All data comes from local preview constants.
 *
 * HOW IT WORKS:
 * 1. Shows preview, fictional-data and no-backend disclosures.
 * 2. Shows disabled date/filter placeholders and a local specimen switch.
 * 3. In the data specimen, renders placeholder KPI cards and a report-family
 *    table with requirement references and unresolved definition statuses.
 * 4. In other specimens, renders static loading, empty, error, or
 *    permission-denied state components.
 *
 * OUTPUT:
 * Returns the Reports & Analytics preview page body.
 *
 * USED IN:
 * The `/preview/reports` Admin preview route.
 *
 * IMPORTANT NOTES:
 * This component performs no report generation, date filtering, export,
 * financial calculation, backend request, or permission check.
 */
export function ReportsAnalyticsPreview() {
  const [previewState, setPreviewState] = useState<PreviewState>("data");

  /**
   * FUNCTION: handlePreviewStateChange
   *
   * PURPOSE:
   * Updates which static preview-state specimen is displayed.
   *
   * INPUT:
   * - event: ChangeEvent<HTMLSelectElement> - change event from the specimen select.
   *
   * HOW IT WORKS:
   * 1. Reads the selected value from the select element.
   * 2. Stores it as a PreviewState in local React state.
   *
   * OUTPUT:
   * Returns void and causes the component to show a different layout branch.
   *
   * USED IN:
   * The "Preview state specimen" select in the report controls.
   *
   * IMPORTANT NOTES:
   * This only changes local presentation. It does not run a report or check
   * user permissions.
   */
  function handlePreviewStateChange(event: ChangeEvent<HTMLSelectElement>) {
    setPreviewState(event.target.value as PreviewState);
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PreviewBanner>
        <span>No backend data is used and no report was generated.</span>
      </PreviewBanner>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="admin-eyebrow">Reports & Analytics</p>
          <h1 id="reports-heading" className="admin-page-title mt-1.5">
            Reports & Analytics
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            Preview of planned TradeOrbit reporting capabilities.
          </p>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            Definitions, values, date rules and filters are unresolved. Every
            visible metric placeholder is local only.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <FictionalDataBadge label="PREVIEW ONLY" />
          <FictionalDataBadge label="FICTIONAL DATA" />
        </div>
      </header>

      <FilterBar
        heading="Report controls"
        headingId="reports-controls-heading"
        description={REPORT_CONTROLS_NOTE}
      >
        <div className="grid w-full gap-3 lg:grid-cols-3">
          <div>
            <label htmlFor="reports-date-range" className="admin-label">
              Date range
            </label>
            <input
              id="reports-date-range"
              type="text"
              disabled
              placeholder="Decision required"
              className={`${controlClass} mt-1`}
            />
          </div>
          <div>
            <label htmlFor="reports-filter" className="admin-label">
              Report filters
            </label>
            <input
              id="reports-filter"
              type="text"
              disabled
              placeholder="Decision required"
              className={`${controlClass} mt-1`}
            />
          </div>
          <div>
            <label htmlFor="reports-preview-state" className="admin-label">
              Preview state specimen
            </label>
            <select
              id="reports-preview-state"
              value={previewState}
              onChange={handlePreviewStateChange}
              className={`${controlClass} mt-1`}
            >
              {/* Reuses one named renderer for the static layout choices. */}
              {PREVIEW_STATE_OPTIONS.map(renderPreviewStateOption)}
            </select>
            <p className={`mt-1 text-xs ${placeholderTextClass}`}>
              This switch only changes the local specimen shown below.
            </p>
          </div>
        </div>
      </FilterBar>

      {previewState === "loading" ? (
        <section aria-labelledby="reports-state-heading">
          <h2
            id="reports-state-heading"
            className="mb-3 text-base font-semibold text-ink-900"
          >
            Static loading specimen
          </h2>
          <LoadingState label="Loading fictional report preview content" />
        </section>
      ) : previewState === "empty" ? (
        <section aria-labelledby="reports-state-heading">
          <h2
            id="reports-state-heading"
            className="mb-3 text-base font-semibold text-ink-900"
          >
            Static empty specimen
          </h2>
          <EmptyState
            title="No fictional report values are displayed"
            description="This specimen shows the empty layout without querying a backend."
          />
        </section>
      ) : previewState === "error" ? (
        <section aria-labelledby="reports-state-heading">
          <h2
            id="reports-state-heading"
            className="mb-3 text-base font-semibold text-ink-900"
          >
            Static error specimen
          </h2>
          <ErrorState
            title="Fictional report preview could not be rendered"
            description="This is a local specimen. No request failed and no data changed."
          />
        </section>
      ) : previewState === "permission" ? (
        <section aria-labelledby="reports-state-heading">
          <h2
            id="reports-state-heading"
            className="mb-3 text-base font-semibold text-ink-900"
          >
            Static permission-denied specimen
          </h2>
          <PermissionDeniedState
            title="Static permission-denied specimen"
            description="No permission check ran and no report access was evaluated."
          />
        </section>
      ) : (
        <div className="space-y-6">
          <section
            aria-labelledby="reports-kpi-heading"
            className="admin-card p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2
                  id="reports-kpi-heading"
                  className="text-base font-semibold text-ink-900"
                >
                  Placeholder KPI cards
                </h2>
                <p className={`mt-1 text-xs leading-5 ${placeholderTextClass}`}>
                  {REPORT_DEFINITION_NOTE}
                </p>
              </div>
              <FictionalDataBadge label="NO METRIC VALUES" />
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {/* Reuses one named renderer so every KPI card stays placeholder-only. */}
              {PLACEHOLDER_KPIS.map(renderPlaceholderKpi)}
            </div>
          </section>

          <section
            aria-labelledby="reports-table-heading"
            className="admin-card p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2
                  id="reports-table-heading"
                  className="text-base font-semibold text-ink-900"
                >
                  Planned report families
                </h2>
                <p className={`mt-1 text-xs leading-5 ${placeholderTextClass}`}>
                  Report names and references are preserved from
                  FR-BI-001–FR-BI-007.
                </p>
              </div>
              <FictionalDataBadge label="DEFINITIONS DECISION REQUIRED" />
            </div>
            <div className="mt-4">
              <DataTable
                caption="Planned Admin report families with unresolved definitions"
                columns={reportColumns}
                rows={REPORT_FAMILIES}
                getRowKey={getReportRowKey}
                scrollLabel="Planned report families table, horizontally scrollable"
              />
            </div>
            <p className={`mt-3 text-xs leading-5 ${placeholderTextClass}`}>
              {REPORT_EXPORT_NOTE}
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
