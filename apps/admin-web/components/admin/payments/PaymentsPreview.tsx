import type { ReactNode } from "react";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { FilterBar } from "@/components/admin/FilterBar";
import { MetricCard } from "@/components/admin/MetricCard";
import { PreviewBanner } from "@/components/admin/PreviewBanner";
import {
  DECISION_ROWS,
  OVERVIEW_CARDS,
  PAYMENT_PREVIEW_TEXT,
  REQUIREMENT_ROWS,
  STRUCTURE_ROWS,
  type DecisionRow,
  type OverviewCardRow,
  type RequirementRow,
  type StructureRow,
} from "@/lib/admin/payments-preview-data";

/**
 * FUNCTION: renderOverviewCard
 *
 * PURPOSE:
 * Renders one static overview card for the Payments preview.
 *
 * INPUT:
 * - item: OverviewCardRow - one local card definition containing an id, label,
 *   description and placeholder value.
 *
 * HOW IT WORKS:
 * 1. Reads the four fields from the supplied row.
 * 2. Passes them into the shared MetricCard component.
 * 3. Uses the row id as the React key for stable list rendering.
 *
 * OUTPUT:
 * Returns one MetricCard element with fictional or unresolved text only.
 *
 * NOTES:
 * - This renderer does not calculate a metric or read backend data.
 * - The value may be "—", "TBD" or "Decision required".
 */
function renderOverviewCard(item: OverviewCardRow) {
  return (
    <MetricCard
      key={item.id}
      label={item.label}
      description={item.description}
      value={item.value}
    />
  );
}

/**
 * FUNCTION: renderStructureRow
 *
 * PURPOSE:
 * Renders one static information-structure row for a planned finance area.
 *
 * INPUT:
 * - item: StructureRow - one local row containing an area name, a description
 *   of the planned structure and its non-implementation boundary.
 *
 * HOW IT WORKS:
 * 1. Creates a list item with the row id as its React key.
 * 2. Displays the area name as a heading.
 * 3. Displays the structure and boundary text as plain paragraphs.
 *
 * OUTPUT:
 * Returns one list item element describing a planned preview section.
 *
 * NOTES:
 * - The row is informational only and contains no action control.
 * - It never presents an approved status label or finance value.
 */
function renderStructureRow(item: StructureRow) {
  return (
    <li
      key={item.id}
      className="rounded-lg border border-steel-200 bg-steel-50 p-4"
    >
      <h3 className="text-sm font-semibold text-ink-900">{item.area}</h3>
      <p className="mt-2 text-[13px] leading-6 text-ink-700">
        {item.structure}
      </p>
      <p className="mt-2 text-xs leading-5 text-ink-500">{item.boundary}</p>
    </li>
  );
}

/**
 * FUNCTION: renderDecisionRow
 *
 * PURPOSE:
 * Renders one unresolved-decision row in the static decision register.
 *
 * INPUT:
 * - item: DecisionRow - one local row containing a decision id, decision
 *   description, source reference and placeholder display value.
 *
 * HOW IT WORKS:
 * 1. Creates a table row with the decision id as its React key.
 * 2. Places each local field in its own table cell.
 * 3. Keeps the placeholder value visible so no decision appears resolved.
 *
 * OUTPUT:
 * Returns one table row element for the decision register.
 *
 * NOTES:
 * - The row does not approve a decision or expose a workflow action.
 * - "TBD — DEC-021" is preserved exactly for unresolved status taxonomies.
 */
function renderDecisionRow(item: DecisionRow) {
  return (
    <tr key={item.id} className="border-b border-steel-100 last:border-b-0">
      <td className="whitespace-nowrap px-3 py-3 align-top font-medium text-ink-900">
        {item.id}
      </td>
      <td className="px-3 py-3 align-top text-ink-700">{item.decision}</td>
      <td className="px-3 py-3 align-top text-ink-500">{item.reference}</td>
      <td className="whitespace-nowrap px-3 py-3 align-top text-ink-500">
        {item.value}
      </td>
    </tr>
  );
}

/**
 * FUNCTION: getRequirementKey
 *
 * PURPOSE:
 * Gives the shared DataTable a stable React key for each requirement row.
 *
 * INPUT:
 * - item: RequirementRow - one local requirement-reference row.
 *
 * HOW IT WORKS:
 * 1. Reads the requirement id from the supplied row.
 * 2. Returns that id to the table component for list reconciliation.
 *
 * OUTPUT:
 * Returns the requirement id as a string.
 *
 * NOTES:
 * - This helper only supplies a key and never reads or writes application data.
 */
function getRequirementKey(item: RequirementRow) {
  return item.id;
}

/**
 * FUNCTION: renderRequirementId
 *
 * PURPOSE:
 * Renders the requirement identifier cell in the requirement reference table.
 *
 * INPUT:
 * - item: RequirementRow - the row whose id should be displayed.
 *
 * HOW IT WORKS:
 * 1. Reads the local `id` field.
 * 2. Wraps it in a span with emphasis styling.
 *
 * OUTPUT:
 * Returns ReactNode containing the requirement id.
 *
 * NOTES:
 * - The id is documentation text, not a clickable link or API reference.
 */
function renderRequirementId(item: RequirementRow): ReactNode {
  return <span className="font-medium text-ink-900">{item.id}</span>;
}

/**
 * FUNCTION: renderRequirementCapability
 *
 * PURPOSE:
 * Renders the planned capability description cell in the requirement table.
 *
 * INPUT:
 * - item: RequirementRow - the row whose capability text should be displayed.
 *
 * HOW IT WORKS:
 * 1. Reads the local `capability` field.
 * 2. Returns it as styled table text.
 *
 * OUTPUT:
 * Returns ReactNode containing the capability description.
 *
 * NOTES:
 * - This text describes documented scope only and is not implemented here.
 */
function renderRequirementCapability(item: RequirementRow): ReactNode {
  return <span className="text-ink-700">{item.capability}</span>;
}

/**
 * FUNCTION: renderRequirementReference
 *
 * PURPOSE:
 * Renders the documentation source cell in the requirement table.
 *
 * INPUT:
 * - item: RequirementRow - the row whose source reference should be displayed.
 *
 * HOW IT WORKS:
 * 1. Reads the local `reference` field.
 * 2. Returns it as muted documentation text.
 *
 * OUTPUT:
 * Returns ReactNode containing an exact file path and line reference.
 *
 * NOTES:
 * - The reference is plain text and is not a navigation link.
 */
function renderRequirementReference(item: RequirementRow): ReactNode {
  return <span className="text-ink-500">{item.reference}</span>;
}

/**
 * FUNCTION: renderRequirementTreatment
 *
 * PURPOSE:
 * Renders how the preview treats each documented finance requirement.
 *
 * INPUT:
 * - item: RequirementRow - the row whose preview treatment should be displayed.
 *
 * HOW IT WORKS:
 * 1. Reads the local `treatment` field.
 * 2. Returns it as muted table text.
 *
 * OUTPUT:
 * Returns ReactNode containing the preview treatment description.
 *
 * NOTES:
 * - Treatment text states non-implementation and never claims a working flow.
 */
function renderRequirementTreatment(item: RequirementRow): ReactNode {
  return <span className="text-ink-500">{item.treatment}</span>;
}

const REQUIREMENT_COLUMNS: readonly DataTableColumn<RequirementRow>[] = [
  {
    id: "requirement",
    header: "Requirement",
    render: renderRequirementId,
  },
  {
    id: "capability",
    header: "Planned capability",
    render: renderRequirementCapability,
  },
  {
    id: "reference",
    header: "Source reference",
    render: renderRequirementReference,
  },
  {
    id: "treatment",
    header: "Preview treatment",
    render: renderRequirementTreatment,
  },
];

/**
 * FUNCTION: PaymentsPreview
 *
 * PURPOSE:
 * Renders the static, fictional Payments overview preview surface.
 *
 * INPUT:
 * None. The component reads only local constants from the preview data file.
 *
 * HOW IT WORKS:
 * 1. Shows a preview banner and two visible fictional-data badges.
 * 2. Shows the Payments title and the planned-capability description.
 * 3. Renders disabled placeholder controls with an explicit no-action note.
 * 4. Renders overview cards, four information-structure sections, an
 *    unresolved-decision register and a requirement-reference table.
 * 5. Reuses shared Admin components for tables, cards, filters and notices.
 *
 * OUTPUT:
 * Returns the complete Payments preview content as JSX.
 *
 * NOTES:
 * - This is a UI-only preview. It performs no backend request, finance
 *   calculation, status transition, export, download or authorization check.
 * - No provider names, money values, dates, counts, percentages, trend
 *   directions or approved status labels are displayed.
 */
export function PaymentsPreview() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <PreviewBanner>{PAYMENT_PREVIEW_TEXT.bannerNotice}</PreviewBanner>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="admin-eyebrow">Payments and returns</p>
          <h1 id="payments-heading" className="admin-page-title mt-1.5">
            {PAYMENT_PREVIEW_TEXT.title}
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            {PAYMENT_PREVIEW_TEXT.description}
          </p>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            This screen is a static information design preview. Every visible
            entry is local, fictional and non-authoritative.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <FictionalDataBadge label="PREVIEW ONLY" />
          <FictionalDataBadge label="FICTIONAL DATA" />
        </div>
      </header>

      <FilterBar
        heading="Preview controls"
        headingId="payments-controls-heading"
        description={PAYMENT_PREVIEW_TEXT.controlsNote}
      >
        <div className="grid w-full gap-3 lg:grid-cols-3">
          <div>
            <label htmlFor="payments-flow" className="admin-label">
              Payment flow
            </label>
            <input
              id="payments-flow"
              type="text"
              disabled
              placeholder="TBD — DEC-021"
              aria-describedby="payments-controls-note"
              className="admin-control mt-1"
            />
          </div>
          <div>
            <label htmlFor="payments-provider" className="admin-label">
              Provider selection
            </label>
            <select
              id="payments-provider"
              disabled
              aria-describedby="payments-controls-note"
              className="admin-control mt-1"
            >
              <option>Decision required</option>
            </select>
          </div>
          <div>
            <label htmlFor="payments-rule-source" className="admin-label">
              Rule source
            </label>
            <input
              id="payments-rule-source"
              type="text"
              disabled
              placeholder="Decision required"
              aria-describedby="payments-controls-note"
              className="admin-control mt-1"
            />
          </div>
        </div>
        <p
          id="payments-controls-note"
          className="mt-3 text-xs leading-5 text-ink-500"
        >
          Disabled fields are placeholders. They do not filter data or start a
          finance operation.
        </p>
      </FilterBar>

      <section
        aria-labelledby="payments-overview-heading"
        className="admin-card p-4 sm:p-5"
      >
        <h2
          id="payments-overview-heading"
          className="text-base font-semibold text-ink-900"
        >
          Overview structure
        </h2>
        <p className="mt-1 text-xs leading-5 text-ink-500">
          Placeholder cards show planned areas only. No real metric is
          represented.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {OVERVIEW_CARDS.map(renderOverviewCard)}
        </div>
      </section>

      <section aria-labelledby="payments-structure-heading">
        <h2
          id="payments-structure-heading"
          className="mb-3 text-base font-semibold text-ink-900"
        >
          Static information sections
        </h2>
        <ul className="grid gap-3 lg:grid-cols-2">
          {STRUCTURE_ROWS.map(renderStructureRow)}
        </ul>
      </section>

      <section
        aria-labelledby="payments-decisions-heading"
        className="admin-card p-4 sm:p-5"
      >
        <h2
          id="payments-decisions-heading"
          className="text-base font-semibold text-ink-900"
        >
          Unresolved decisions
        </h2>
        <p className="mt-1 text-xs leading-5 text-ink-500">
          No approval is implied by this preview.
        </p>
        <div className="mt-4 overflow-x-auto rounded-lg border border-steel-200">
          <table className="w-full min-w-[760px] border-collapse text-left text-[13px] text-ink-900">
            <caption className="sr-only">
              Unresolved finance decisions and placeholder values
            </caption>
            <thead className="bg-steel-50 text-xs font-semibold text-ink-500">
              <tr>
                <th
                  scope="col"
                  className="border-b border-steel-200 px-3 py-2.5"
                >
                  Decision
                </th>
                <th
                  scope="col"
                  className="border-b border-steel-200 px-3 py-2.5"
                >
                  Topic
                </th>
                <th
                  scope="col"
                  className="border-b border-steel-200 px-3 py-2.5"
                >
                  Source reference
                </th>
                <th
                  scope="col"
                  className="border-b border-steel-200 px-3 py-2.5"
                >
                  Display value
                </th>
              </tr>
            </thead>
            <tbody>{DECISION_ROWS.map(renderDecisionRow)}</tbody>
          </table>
        </div>
      </section>

      <section
        aria-labelledby="payments-requirements-heading"
        className="admin-card p-4 sm:p-5"
      >
        <h2
          id="payments-requirements-heading"
          className="text-base font-semibold text-ink-900"
        >
          Finance requirements and their source references
        </h2>
        <p className="mt-1 text-xs leading-5 text-ink-500">
          Requirement text is summarized from approved documentation. This
          preview does not implement the listed behavior.
        </p>
        <div className="mt-4">
          <DataTable
            columns={REQUIREMENT_COLUMNS}
            rows={REQUIREMENT_ROWS}
            getRowKey={getRequirementKey}
            caption="Finance requirements, source references and preview treatment"
            scrollLabel="Scrollable finance requirement references"
          />
        </div>
      </section>

      <section
        aria-labelledby="payments-boundary-heading"
        className="rounded-xl border border-steel-200 bg-white p-4 sm:p-5"
      >
        <h2
          id="payments-boundary-heading"
          className="text-base font-semibold text-ink-900"
        >
          No real finance functionality
        </h2>
        <p className="mt-2 text-[13px] leading-6 text-ink-700">
          This page does not create or capture payments, initiate refunds,
          create or approve payouts, execute settlements, calculate commission
          reserves or holdbacks, calculate tax, generate invoices, reconcile
          records, export files, call an API, persist data or enforce roles.
        </p>
      </section>
    </div>
  );
}
