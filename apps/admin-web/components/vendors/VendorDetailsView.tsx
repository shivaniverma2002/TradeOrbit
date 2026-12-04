"use client";

import Link from "next/link";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState, ErrorState } from "@/components/admin/states";
import { PreviewBanner } from "@/components/admin/PreviewBanner";
import { FormNotice } from "@/components/common/FormNotice";
import { useVendorPreview } from "./VendorPreviewContext";
import {
  getVendorDocumentLabel,
  getVendorIndicatorLabel,
  PRODUCT_COUNT_PREVIEW_NOTE,
  type VendorStatusEvent,
} from "@/lib/admin/vendor-preview-data";

const eventColumns: readonly DataTableColumn<VendorStatusEvent>[] = [
  // Shows the fictional event id that identifies each history row.
  { id: "event", header: "Fictional event ID", render: (row) => row.id },
  // Displays a preformatted preview timestamp, not a backend date.
  { id: "occurred", header: "Occurred", render: (row) => row.occurredAtLabel },
  {
    id: "actor",
    header: "Fictional actor reference",
    // Shows the fictional actor reference; no real identity is resolved.
    render: (row) => row.actorReference,
  },
  // Source status stays TBD because transition rules are unresolved.
  { id: "from", header: "From", render: (row) => row.fromStatusValue },
  // Destination status stays TBD for the same reason.
  { id: "to", header: "To", render: (row) => row.toStatusValue },
  // Reason is withheld instead of being inferred from a business rule.
  { id: "reason", header: "Reason", render: (row) => row.reasonValue },
];

const backLinkClass =
  "inline-flex h-9 items-center rounded-lg border border-steel-200 bg-white px-3 text-[13px] font-medium text-ink-700 transition hover:border-steel-300 hover:text-ink-900";

/**
 * FUNCTION: VendorDetailsView
 *
 * PURPOSE:
 * Displays one fictional vendor preview record selected from the shared vendor
 * preview context.
 *
 * INPUT:
 * - id: string — route parameter identifying the selected preview vendor.
 *
 * HOW IT WORKS:
 * 1. Reads `getVendor` from `useVendorPreview` and looks up the given id.
 * 2. When no record exists, renders a not-found panel and a back link.
 * 3. Otherwise renders the preview banner, summary, store profile, limited
 *    contact data, registration and verification indicators, a product-count
 *    placeholder, the event-history table and preview metadata.
 *
 * OUTPUT:
 * The vendor detail preview page, or a not-found panel for unknown ids.
 *
 * USED IN:
 * Rendered by the `/preview/vendors/[id]` route after selection in VendorsListing.
 *
 * IMPORTANT NOTES:
 * - Client component reading in-memory context; no backend record is queried.
 * - Sensitive identity, document, private contact and financial-reference data
 *   are withheld; status values are TBD pending DEC-021.
 * - Approval, rejection, suspension, verification, commission, payout and
 *   role-to-route actions are not implemented.
 */
export function VendorDetailsView({ id }: Readonly<{ id: string }>) {
  const { getVendor } = useVendorPreview();
  const vendor = getVendor(id);

  if (!vendor) {
    return (
      <div className="space-y-4">
        <PreviewBanner />
        <ErrorState
          title="Fictional vendor not found"
          description="This preview record does not exist in local memory. No backend record was queried."
        />
        <Link href="/preview/vendors" className={backLinkClass}>
          Back to vendors
        </Link>
      </div>
    );
  }

  const profile = vendor.storeProfile;

  return (
    <div className="space-y-5">
      <PreviewBanner />

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="admin-eyebrow">Vendors / Vendor detail</p>
          <h1 className="admin-page-title mt-1.5">{profile.displayName}</h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            {vendor.tradeName} · {vendor.id} — fictional vendor-management
            preview. No backend record or storefront system was queried.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <FictionalDataBadge label="ALL VALUES FICTIONAL" />
            <FictionalDataBadge label="UNRESOLVED — DEC-021" />
            <FictionalDataBadge label="SENSITIVE FIELDS WITHHELD" />
          </div>
        </div>
        <Link href="/preview/vendors" className={backLinkClass}>
          Back to vendors
        </Link>
      </header>

      <FormNotice tone="info" title="Unresolved and sensitive fields withheld">
        Application, verification and account status values are shown as TBD —
        DEC-021 because exact state machines remain unresolved. Approval,
        rejection, suspension, verification, commission, payout, SLA and
        role-to-route rules are not implemented. Identity, document, private
        contact and financial-reference details are intentionally withheld.
      </FormNotice>

      <section
        aria-labelledby="vendor-summary-heading"
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="vendor-summary-heading"
            className="text-base font-semibold text-ink-900"
          >
            Vendor summary
          </h2>
          <FictionalDataBadge label="FICTIONAL SUMMARY" />
        </div>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
            <dt className="text-xs font-medium text-ink-500">
              Vendor identifier
            </dt>
            <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
              {vendor.id}
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
            <dt className="text-xs font-medium text-ink-500">Trade name</dt>
            <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
              {vendor.tradeName}
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
            <dt className="text-xs font-medium text-ink-500">Store name</dt>
            <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
              {profile.displayName}
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
            <dt className="text-xs font-medium text-ink-500">Store slug</dt>
            <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
              {profile.slug}
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
            <dt className="text-xs font-medium text-ink-500">Created</dt>
            <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
              {vendor.createdAtLabel}
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
            <dt className="text-xs font-medium text-ink-500">
              Checklist indicator
            </dt>
            <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
              <StatusBadge>
                {getVendorIndicatorLabel(vendor.onboardingChecklistIndicator)}
              </StatusBadge>
            </dd>
          </div>
        </dl>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <section
          aria-labelledby="vendor-profile-heading"
          className="admin-card p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="vendor-profile-heading"
              className="text-base font-semibold text-ink-900"
            >
              Vendor / store profile
            </h2>
            <FictionalDataBadge label="FICTIONAL PROFILE" />
          </div>
          <p className="mt-4 text-[13px] leading-6 text-ink-700">
            {profile.description}
          </p>
          <dl className="mt-4 grid gap-3">
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
              <dt className="text-xs font-medium text-ink-500">
                Logo / banner
              </dt>
              <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
                {profile.storefrontMediaAvailability}
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
              <dt className="text-xs font-medium text-ink-500">Policies</dt>
              <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
                {profile.policiesAvailability}
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
              <dt className="text-xs font-medium text-ink-500">
                Operating hours
              </dt>
              <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
                {profile.operatingHoursAvailability}
              </dd>
            </div>
          </dl>
        </section>

        <section
          aria-labelledby="vendor-contact-heading"
          className="admin-card p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="vendor-contact-heading"
              className="text-base font-semibold text-ink-900"
            >
              Contact and business information
            </h2>
            <FictionalDataBadge label="FICTIONAL CONTACT" />
          </div>
          <dl className="mt-4 grid gap-3">
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
              <dt className="text-xs font-medium text-ink-500">
                Public storefront contact
              </dt>
              <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
                {profile.publicContactLabel}
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
              <dt className="text-xs font-medium text-ink-500">
                Legal business name
              </dt>
              <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
                Withheld in preview
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
              <dt className="text-xs font-medium text-ink-500">
                Private owner contact
              </dt>
              <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
                Withheld in preview
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
              <dt className="text-xs font-medium text-ink-500">
                Registration identifiers
              </dt>
              <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
                Withheld in preview
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-5 text-ink-500">
            Only approved public storefront contact details are represented. No
            private or identity-bearing contact data is shown.
          </p>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <section
          aria-labelledby="vendor-registration-heading"
          className="admin-card p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="vendor-registration-heading"
              className="text-base font-semibold text-ink-900"
            >
              Registration and onboarding
            </h2>
            <FictionalDataBadge label="UNRESOLVED — DEC-021" />
          </div>
          <dl className="mt-4 grid gap-3">
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
              <dt className="text-xs font-medium text-ink-500">
                Application status value
              </dt>
              <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
                {vendor.applicationStatusValue}
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
              <dt className="text-xs font-medium text-ink-500">
                Verification status value
              </dt>
              <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
                {vendor.verificationStatusValue}
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
              <dt className="text-xs font-medium text-ink-500">
                Account status value
              </dt>
              <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
                {vendor.accountStatusValue}
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
              <dt className="text-xs font-medium text-ink-500">
                Onboarding checklist indicator
              </dt>
              <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
                <StatusBadge>
                  {getVendorIndicatorLabel(vendor.onboardingChecklistIndicator)}
                </StatusBadge>
              </dd>
            </div>
          </dl>
        </section>

        <section
          aria-labelledby="vendor-verification-heading"
          className="admin-card p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="vendor-verification-heading"
              className="text-base font-semibold text-ink-900"
            >
              Verification and document indicators
            </h2>
            <FictionalDataBadge label="FICTIONAL INDICATORS" />
          </div>
          <dl className="mt-4 grid gap-3">
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
              <dt className="text-xs font-medium text-ink-500">
                Verification indicator
              </dt>
              <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
                <StatusBadge>
                  {getVendorIndicatorLabel(vendor.verificationIndicator)}
                </StatusBadge>
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
              <dt className="text-xs font-medium text-ink-500">
                Document record indicator
              </dt>
              <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
                <StatusBadge>
                  {getVendorDocumentLabel(vendor.documentRecordCount)}
                </StatusBadge>
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-5 text-ink-500">
            Document types, expiry values, verification outcomes, identifiers
            and file references are withheld in this preview.
          </p>
        </section>
      </div>

      <section
        aria-labelledby="vendor-products-heading"
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="vendor-products-heading"
            className="text-base font-semibold text-ink-900"
          >
            Product summary
          </h2>
          <FictionalDataBadge label="NOT DERIVED" />
        </div>
        <div className="mt-4">
          <EmptyState
            title="Product count not derived in preview"
            description={PRODUCT_COUNT_PREVIEW_NOTE}
          />
        </div>
      </section>

      <section
        aria-labelledby="vendor-events-heading"
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="vendor-events-heading"
              className="text-base font-semibold text-ink-900"
            >
              Event and history records
            </h2>
            <p className="mt-1 text-xs leading-5 text-ink-500">
              Fictional event records only. No approved or rejected transition
              is asserted.
            </p>
          </div>
          <FictionalDataBadge label="FICTIONAL EVENTS" />
        </div>
        <div className="mt-4">
          {vendor.statusEvents.length ? (
            // Keys each fictional event row by its event id for stable rendering.
            <DataTable
              caption="Fictional vendor status event records"
              columns={eventColumns}
              rows={vendor.statusEvents}
              getRowKey={(row) => row.id}
              scrollLabel="Fictional vendor event history table, horizontally scrollable"
            />
          ) : (
            <EmptyState
              title="No fictional status event records"
              description="This preview vendor has no event-history specimen."
            />
          )}
        </div>
      </section>

      <section
        aria-labelledby="vendor-metadata-heading"
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="vendor-metadata-heading"
            className="text-base font-semibold text-ink-900"
          >
            Preview metadata
          </h2>
          <FictionalDataBadge label="NO BACKEND RECORD" />
        </div>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
            <dt className="text-xs font-medium text-ink-500">Preview source</dt>
            <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
              Local in-memory state
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
            <dt className="text-xs font-medium text-ink-500">Persistence</dt>
            <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
              Resets on reload
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
            <dt className="text-xs font-medium text-ink-500">
              Workflow actions
            </dt>
            <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
              Not implemented
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3.5 py-3">
            <dt className="text-xs font-medium text-ink-500">Backend record</dt>
            <dd className="mt-1 break-words text-[13px] font-medium text-ink-900">
              None
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
