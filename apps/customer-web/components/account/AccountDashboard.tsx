"use client";

import Link from "next/link";
import InlineFeedback from "@/components/common/InlineFeedback";
import { getSampleOrders } from "@/lib/customer-orders";
import {
  getCartItemCount,
  getWishlistItemCount,
  useCustomerHydration,
  useCustomerState
} from "@/lib/customer-state";

export default function AccountDashboard() {
  useCustomerHydration();
  const customerState = useCustomerState();
  const fullName =
    `${customerState.profile.firstName} ${customerState.profile.lastName}`.trim() ||
    "Sample customer";
  const defaultAddress = customerState.addresses.find((address) => address.isDefault);
  const sampleOrderCount = getSampleOrders().length;

  return (
    <div className="space-y-6">
      <InlineFeedback>
        Sample profile and address changes are local to this visit. Wishlist and cart items are
        saved in this browser only. No backend profile, address, order, or payment service is
        connected.
      </InlineFeedback>

      <section className="rounded-[1.5rem] border border-ink-950/5 bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-700">
          Sample profile
        </p>
        <h2 className="mt-2 text-xl font-semibold text-ink-950">{fullName}</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-ink-500">Email</dt>
            <dd className="mt-1 font-medium text-ink-900">{customerState.profile.email}</dd>
          </div>
          <div>
            <dt className="text-ink-500">Phone</dt>
            <dd className="mt-1 font-medium text-ink-900">{customerState.profile.phone}</dd>
          </div>
          <div>
            <dt className="text-ink-500">Default sample address</dt>
            <dd className="mt-1 font-medium text-ink-900">
              {defaultAddress ? defaultAddress.label : "No default sample address"}
            </dd>
          </div>
          <div>
            <dt className="text-ink-500">Saved cart</dt>
            <dd className="mt-1 font-medium text-ink-900">
              {getCartItemCount(customerState.cart)} sample item
              {getCartItemCount(customerState.cart) === 1 ? "" : "s"}
            </dd>
          </div>
        </dl>
        <Link
          href="/account/profile"
          className="mt-6 inline-flex min-h-11 items-center rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Edit sample profile
        </Link>
      </section>

      <section aria-labelledby="account-shortcuts-heading">
        <h2 id="account-shortcuts-heading" className="text-base font-semibold text-ink-950">
          Account shortcuts
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Link
            href="/wishlist"
            className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm outline-none transition hover:border-brand-200 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-700">
              Wishlist
            </p>
            <p className="mt-2 text-lg font-semibold text-ink-950">
              {getWishlistItemCount(customerState.wishlist)} saved sample item
              {getWishlistItemCount(customerState.wishlist) === 1 ? "" : "s"}
            </p>
            <p className="mt-1 text-sm text-ink-500">Open the local demo wishlist.</p>
          </Link>

          <Link
            href="/account/addresses"
            className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm outline-none transition hover:border-brand-200 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-700">
              Addresses
            </p>
            <p className="mt-2 text-lg font-semibold text-ink-950">
              {customerState.addresses.length} sample address
              {customerState.addresses.length === 1 ? "" : "es"}
            </p>
            <p className="mt-1 text-sm text-ink-500">Manage demo addresses for this visit.</p>
          </Link>

          <Link
            href="/account/orders"
            id="orders"
            className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm outline-none transition hover:border-brand-200 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-700">Orders</p>
            <p className="mt-2 text-lg font-semibold text-ink-950">
              {sampleOrderCount} sample orders
            </p>
            <p className="mt-1 text-sm leading-6 text-ink-500">
              Review sample order history, shipment milestones, invoices, and return details.
            </p>
          </Link>

          <Link
            href="/account/profile"
            className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm outline-none transition hover:border-brand-200 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-700">Profile</p>
            <p className="mt-2 text-lg font-semibold text-ink-950">Name and contact details</p>
            <p className="mt-1 text-sm text-ink-500">Update the local sample profile form.</p>
          </Link>
        </div>
      </section>
    </div>
  );
}
