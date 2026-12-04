import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OrdersTable } from "@/components/orders/OrdersTable";
import { PermissionHint } from "@/components/portal/PermissionHint";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";
import { SampleDataNotice } from "@/components/portal/SampleDataNotice";

export const metadata: Metadata = {
  title: "Sample order list",
};

export default function OrdersListPage() {
  return (
    <div className="min-w-0">
      <PortalPageHeader
        eyebrow="Orders preview"
        title="Sample order list"
        description="Search, filter, sort and locally accept selected illustrative sample orders. All controls are local to this preview."
        actions={
          <Link
            href="/orders"
            className="inline-flex h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 transition hover:border-brand-200 hover:text-brand-800"
          >
            Orders overview
          </Link>
        }
      />
      <SampleDataNotice>
        Order IDs, product labels, dates, amounts and statuses are sample-only.
        Bulk accept applies only to selected visible sample orders awaiting a
        decision and resets on reload. No authoritative order rules, deadlines
        or live order records are used.
      </SampleDataNotice>
      <div className="space-y-6">
        <Suspense
          fallback={
            <p className="text-sm text-ink-500">Preparing sample order rows…</p>
          }
        >
          <OrdersTable />
        </Suspense>
        <PermissionHint />
      </div>
    </div>
  );
}
