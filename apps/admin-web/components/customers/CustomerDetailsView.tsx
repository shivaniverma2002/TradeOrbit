"use client";

import Link from "next/link";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { EmptyState, ErrorState } from "@/components/admin/states";
import { PreviewBanner } from "@/components/admin/PreviewBanner";
import { FormNotice } from "@/components/common/FormNotice";
import { useCustomerPreview } from "./CustomerPreviewContext";
import {
  CUSTOMER_ORDER_SUMMARY_NOTE,
  CUSTOMER_PREVIEW_BOUNDARY_NOTE,
} from "@/lib/admin/customer-preview-data";

/**
 * FUNCTION: CustomerDetailsView
 *
 * PURPOSE:
 * Renders the read-only detail page for one fictional customer selected from the customer queue.
 *
 * INPUT:
 * - id: string — customer profile identifier supplied by the `/preview/customers/[id]` route prop (`Readonly<{ id: string }>`).
 *
 * HOW IT WORKS:
 * 1. Reads `getCustomer` from `useCustomerPreview()` and looks up `id` in local context state.
 * 2. If no specimen matches, shows `PreviewBanner`, `ErrorState`, and a link back to `/preview/customers`; no backend is queried.
 * 3. Otherwise renders the preview banner, header badges, and notices describing preview boundaries.
 * 4. Displays profile, contact, registration, address, order-summary, activity, and metadata sections from fictional fields.
 * 5. Uses `EmptyState` for absent addresses, an underived order summary, and unrepresented activity records.
 *
 * OUTPUT:
 * A client-rendered customer detail layout, or a local "not found" specimen plus a return link.
 *
 * USED IN:
 * The `/preview/customers/[id]` route passes the route `id` here; the row links in `CustomersListing` navigate to it.
 *
 * IMPORTANT NOTES:
 * "use client" component. All records are fictional and held in memory. Account status, loyalty, phone, and registration values are read-only placeholders. No suspension, blocking, deletion, refund, cancellation, KYC, identity-verification, order join, or account-status action is available, and sensitive fields are withheld.
 */
export function CustomerDetailsView({ id }: Readonly<{ id: string }>) {
  const { getCustomer } = useCustomerPreview();
  const customer = getCustomer(id);

  if (!customer) {
    return (
      <div className="space-y-4 sm:space-y-5">
        <PreviewBanner />
        <ErrorState
          title="Fictional customer not found"
          description="This preview record does not exist in local memory. No backend record was queried."
        />
        <Link
          href="/preview/customers"
          className="inline-flex h-9 shrink-0 items-center rounded-lg border border-steel-200 bg-white px-3 text-[13px] font-medium text-ink-700 transition hover:border-steel-300 hover:text-ink-900"
        >
          Back to customers
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <PreviewBanner />

      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="admin-eyebrow">Customers / Customer detail</p>
          <h1 className="admin-page-title mt-1.5">{customer.displayName}</h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            {customer.id} · {customer.userId} — fictional, read-only customer
            detail preview. No backend record or customer account was queried.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <FictionalDataBadge label="ALL VALUES FICTIONAL" />
            <FictionalDataBadge label="READ ONLY" />
            <FictionalDataBadge label="UNRESOLVED — DEC-021" />
            <FictionalDataBadge label="NO ORDER JOIN" />
          </div>
        </div>
        <Link
          href="/preview/customers"
          className="inline-flex h-9 shrink-0 items-center rounded-lg border border-steel-200 bg-white px-3 text-[13px] font-medium text-ink-700 transition hover:border-steel-300 hover:text-ink-900"
        >
          Back to customers
        </Link>
      </header>

      <FormNotice tone="info" title="Preview boundaries">
        {CUSTOMER_PREVIEW_BOUNDARY_NOTE} Account status and loyalty values are
        shown only as read-only placeholders where the fields exist in the
        documented model. No suspension, blocking, deletion, refund,
        cancellation, identity-verification or account-status action is
        available.
      </FormNotice>

      <section
        aria-labelledby="customer-profile-heading"
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2
            id="customer-profile-heading"
            className="text-base font-semibold text-ink-900"
          >
            Customer profile
          </h2>
          <FictionalDataBadge label="FICTIONAL PROFILE" />
        </div>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-xs font-medium text-ink-500">Display name</dt>
            <dd className="mt-1 text-[13px] font-medium text-ink-950 break-words">
              {customer.displayName}
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-xs font-medium text-ink-500">
              Customer profile identifier
            </dt>
            <dd className="mt-1 text-[13px] font-medium text-ink-950 break-words">
              {customer.id}
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-xs font-medium text-ink-500">
              User account identifier
            </dt>
            <dd className="mt-1 text-[13px] font-medium text-ink-950 break-words">
              {customer.userId}
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-xs font-medium text-ink-500">
              Profile status value
            </dt>
            <dd className="mt-1 text-[13px] font-medium text-ink-950 break-words">
              {customer.statusValue}
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-xs font-medium text-ink-500">
              Loyalty tier value
            </dt>
            <dd className="mt-1 text-[13px] font-medium text-ink-950 break-words">
              {customer.loyaltyTierValue}
            </dd>
          </div>
        </dl>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section
          aria-labelledby="customer-contact-heading"
          className="admin-card p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h2
              id="customer-contact-heading"
              className="text-base font-semibold text-ink-900"
            >
              Contact information
            </h2>
            <FictionalDataBadge label="FICTIONAL CONTACT" />
          </div>
          <dl className="mt-4 grid gap-2.5">
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
              <dt className="text-xs font-medium text-ink-500">
                Email address
              </dt>
              <dd className="mt-1 text-[13px] font-medium text-ink-950 break-words">
                {customer.email}
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
              <dt className="text-xs font-medium text-ink-500">Phone field</dt>
              <dd className="mt-1 text-[13px] font-medium text-ink-950 break-words">
                {customer.phoneAvailability}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-5 text-ink-500">
            These are fictional contact placeholders only. No real customer
            contact details, password material, payment tokens or identity
            documents are represented.
          </p>
        </section>

        <section
          aria-labelledby="customer-registration-heading"
          className="admin-card p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h2
              id="customer-registration-heading"
              className="text-base font-semibold text-ink-900"
            >
              Registration information
            </h2>
            <FictionalDataBadge label="FICTIONAL REGISTRATION" />
          </div>
          <dl className="mt-4 grid gap-2.5">
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
              <dt className="text-xs font-medium text-ink-500">
                User account created
              </dt>
              <dd className="mt-1 text-[13px] font-medium text-ink-950 break-words">
                {customer.createdAtLabel}
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
              <dt className="text-xs font-medium text-ink-500">
                Customer profile created
              </dt>
              <dd className="mt-1 text-[13px] font-medium text-ink-950 break-words">
                {customer.createdAtLabel}
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
              <dt className="text-xs font-medium text-ink-500">
                Account status value
              </dt>
              <dd className="mt-1 text-[13px] font-medium text-ink-950 break-words">
                {customer.statusValue}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-5 text-ink-500">
            Exact customer status values, verification outcomes and transitions
            are unresolved; no status action or workflow is represented.
          </p>
        </section>
      </div>

      <section
        aria-labelledby="customer-addresses-heading"
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2
            id="customer-addresses-heading"
            className="text-base font-semibold text-ink-900"
          >
            Address information
          </h2>
          <FictionalDataBadge label="FICTIONAL ADDRESSES" />
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {customer.addresses.length ? (
            /**
             * FUNCTION: customer.addresses.map callback
             *
             * PURPOSE:
             * Renders each fictional saved address as a labelled card in the address section.
             *
             * INPUT:
             * - address: entry from `customer.addresses` (local fictional address object).
             *
             * HOW IT WORKS:
             * 1. Uses `address.id` as the React key.
             * 2. Shows the identifier, default-record badge, type, default indicator, line/city/region/postal/country fields.
             * 3. The surrounding ternary shows `EmptyState` instead when the array is empty.
             *
             * OUTPUT:
             * One address card per in-memory record.
             *
             * USED IN:
             * The "Address information" section of this detail preview.
             *
             * IMPORTANT NOTES:
             * These are fictional addresses only; no address is inferred from other data and no edit or delete action exists.
             */
            customer.addresses.map((address) => (
              <div
                key={address.id}
                className="rounded-lg border border-steel-200 bg-steel-50 p-3 sm:p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-medium text-ink-700">
                    {address.id}
                  </p>
                  <FictionalDataBadge label={address.defaultIndicator} />
                </div>
                <dl className="mt-3 grid gap-x-4 gap-y-2.5 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-medium text-ink-500">
                      Address type
                    </dt>
                    <dd className="mt-1 text-[13px] text-ink-950 break-words">
                      {address.addressTypeValue}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-500">
                      Default record
                    </dt>
                    <dd className="mt-1 text-[13px] text-ink-950 break-words">
                      {address.defaultIndicator}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-500">Line 1</dt>
                    <dd className="mt-1 text-[13px] text-ink-950 break-words">
                      {address.line1}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-500">Line 2</dt>
                    <dd className="mt-1 text-[13px] text-ink-950 break-words">
                      {address.line2}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-500">City</dt>
                    <dd className="mt-1 text-[13px] text-ink-950 break-words">
                      {address.city}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-500">Region</dt>
                    <dd className="mt-1 text-[13px] text-ink-950 break-words">
                      {address.region}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-500">
                      Postal code
                    </dt>
                    <dd className="mt-1 text-[13px] text-ink-950 break-words">
                      {address.postalCode}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-500">
                      Country code
                    </dt>
                    <dd className="mt-1 text-[13px] text-ink-950 break-words">
                      {address.countryCode}
                    </dd>
                  </div>
                </dl>
              </div>
            ))
          ) : (
            <div className="lg:col-span-2">
              <EmptyState
                title="No fictional saved addresses"
                description="This customer specimen has no address records; no address was inferred from other data."
              />
            </div>
          )}
        </div>
      </section>

      <section
        aria-labelledby="customer-orders-heading"
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2
            id="customer-orders-heading"
            className="text-base font-semibold text-ink-900"
          >
            Order summary
          </h2>
          <FictionalDataBadge label="NOT DERIVED" />
        </div>
        <div className="mt-4">
          <EmptyState
            title="Order summary not derived in preview"
            description={CUSTOMER_ORDER_SUMMARY_NOTE}
          />
        </div>
      </section>

      <section
        aria-labelledby="customer-activity-heading"
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2
            id="customer-activity-heading"
            className="text-base font-semibold text-ink-900"
          >
            Relevant activity and history
          </h2>
          <FictionalDataBadge label="NOT REPRESENTED" />
        </div>
        <div className="mt-4">
          <EmptyState
            title="No fictional activity records included"
            description="Support tickets, disputes, consent records, audit events, wishlist items and recently viewed records are not represented in this preview."
          />
        </div>
      </section>

      <section
        aria-labelledby="customer-metadata-heading"
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2
            id="customer-metadata-heading"
            className="text-base font-semibold text-ink-900"
          >
            Preview metadata
          </h2>
          <FictionalDataBadge label="NO BACKEND RECORD" />
        </div>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-xs font-medium text-ink-500">Preview source</dt>
            <dd className="mt-1 text-[13px] font-medium text-ink-950 break-words">
              Local in-memory state
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-xs font-medium text-ink-500">Persistence</dt>
            <dd className="mt-1 text-[13px] font-medium text-ink-950 break-words">
              Resets on reload
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-xs font-medium text-ink-500">
              Workflow actions
            </dt>
            <dd className="mt-1 text-[13px] font-medium text-ink-950 break-words">
              Not implemented
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-xs font-medium text-ink-500">
              Sensitive fields
            </dt>
            <dd className="mt-1 text-[13px] font-medium text-ink-950 break-words">
              Withheld
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
