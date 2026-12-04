import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PermissionDeniedState,
  SuccessNotice,
} from "@/components/admin/states";
import { PreviewBanner } from "@/components/admin/PreviewBanner";
import { FormNotice } from "@/components/common/FormNotice";
import { FRAUD_PREVIEW_RECORDS } from "@/lib/admin/fraud-preview-data";

const columns: readonly DataTableColumn<
  (typeof FRAUD_PREVIEW_RECORDS)[number]
>[] = [
  {
    id: "reference",
    header: "Fictional reference",
    // Cell shows the invented reference used as the table row identity.
    render: (row) => (
      <div className="min-w-[10rem]">
        <p className="font-semibold text-ink-900">{row.id}</p>
      </div>
    ),
  },
  {
    id: "source",
    header: "Generic source category",
    className: "max-w-[15rem]",
    // Cell labels a generic monitoring domain and warns it is not an approved taxonomy.
    render: (row) => (
      <div>
        <p>{row.sourceCategory}</p>
        <p className="mt-0.5 text-xs text-ink-500">
          Preview grouping only — not an approved taxonomy
        </p>
      </div>
    ),
  },
  {
    id: "description",
    header: "Neutral description",
    className: "max-w-[20rem]",
    // Cell displays the neutral, fictional description text.
    render: (row) => <span className="text-ink-700">{row.description}</span>,
  },
  {
    id: "note",
    header: "Preview-only review note",
    className: "max-w-[17rem]",
    // Cell displays the preview-only review note as static text.
    render: (row) => <span className="text-ink-700">{row.reviewNote}</span>,
  },
];

/**
 * FUNCTION: FraudComplianceQueueListing
 *
 * PURPOSE:
 * Renders a read-only fictional fraud/compliance queue specimen and static layout states.
 *
 * INPUT:
 * None — the component has no props and no runtime parameters.
 *
 * HOW IT WORKS:
 * 1. Uses `FRAUD_PREVIEW_RECORDS` directly as table rows; there is no local state, filter, sort, or pagination helper.
 * 2. `columns` render the reference, generic source category, neutral description, and preview-only review note.
 * 3. Shows `PreviewBanner`, header badges, and a boundary notice explaining that monitoring domains are generic only.
 * 4. Renders static `LoadingState`, `EmptyState`, `ErrorState`, `PermissionDeniedState`, and `SuccessNotice` specimens below the table; these are layout samples, not operational statuses or results of a permission check.
 *
 * OUTPUT:
 * A queue layout with invented records plus static state specimens.
 *
 * USED IN:
 * The `/preview/moderation/fraud` route renders this component.
 *
 * IMPORTANT NOTES:
 * No "use client" directive is needed because there are no hooks or event handlers. No real fraud/compliance monitoring, backend request, customer/payment/KYC/audit data, status workflow, severity, threshold, assignment, escalation, approval, refund, or payout-style action is performed. Operational definitions remain subject to stakeholder decisions, so TBD/Not defined text is not an approved value.
 */
export function FraudComplianceQueueListing() {
  return (
    <div className="space-y-5">
      <PreviewBanner />

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="admin-eyebrow">Moderation</p>
          <h1 id="fraud-heading" className="admin-page-title mt-1.5">
            Fraud / compliance queue
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            Read-only fictional Fraud / Compliance Queue IA preview. All
            displayed records are invented. No real fraud or compliance
            monitoring occurs.
          </p>
        </div>
        <FictionalDataBadge label="ALL VALUES FICTIONAL" />
      </header>

      <FormNotice tone="info" title="Preview boundary and unresolved decisions">
        <p>
          No real fraud or compliance monitoring occurs. No backend request is
          made, and no customer, payment, return, review, vendor, KYC,
          credential or audit data is shown.
        </p>
        <p className="mt-1">
          Operational case definitions, statuses, severity, thresholds,
          assignment, escalation and workflows remain subject to stakeholder
          decisions. TBD and Not defined text is not an approved value.
        </p>
      </FormNotice>

      <section
        aria-labelledby="fraud-table-heading"
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="fraud-table-heading"
            className="text-base font-semibold text-ink-900"
          >
            Fictional queue specimen
          </h2>
          <FictionalDataBadge label="FICTIONAL ROWS" />
        </div>
        <p className="mt-2 max-w-3xl text-xs leading-5 text-ink-500">
          Generic source categories identify documented monitoring domains only.
          They are not authoritative fraud categories or an approved signal
          taxonomy.
        </p>
        <div className="mt-4">
          <DataTable
            // Row keys use the invented reference; no row selection or action handler exists.
            caption="Fictional fraud and compliance queue specimen rows"
            columns={columns}
            rows={FRAUD_PREVIEW_RECORDS}
            getRowKey={(row) => row.id}
            scrollLabel="Fictional fraud and compliance queue table, horizontally scrollable"
          />
        </div>
      </section>

      <section
        aria-labelledby="fraud-state-heading"
        className="admin-card p-4 sm:p-5"
      >
        <h2
          id="fraud-state-heading"
          className="text-base font-semibold text-ink-900"
        >
          Static preview state specimens
        </h2>
        <p className="mt-2 max-w-3xl text-xs leading-5 text-ink-500">
          These are static layout specimens only. No state was triggered by a
          backend request, permission check, workflow action or user input.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <LoadingState label="Static loading specimen — no queue is loading" />
          <EmptyState
            title="Static empty specimen"
            description="No backend query was run."
          />
          <ErrorState
            title="Static error specimen"
            description="No request failed and no record changed."
          />
          <PermissionDeniedState />
        </div>
        <div className="mt-4">
          <SuccessNotice
            title="Static success notice specimen"
            description="No preview action occurred and nothing was saved."
          />
        </div>
      </section>
    </div>
  );
}
