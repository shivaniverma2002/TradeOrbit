import type { Metadata } from "next";
import Link from "next/link";
import { OrderStatusSummary } from "@/components/orders/OrderStatusSummary";
import { OrdersSummaryCards } from "@/components/orders/OrdersSummaryCards";
import { RecentSampleOrders } from "@/components/orders/RecentSampleOrders";
import { PermissionHint } from "@/components/portal/PermissionHint";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";
import { SampleDataNotice } from "@/components/portal/SampleDataNotice";

export const metadata: Metadata = {
  title: "Sample orders overview",
};

export default function OrdersPage() {
  return (
    <div className="min-w-0">
      <PortalPageHeader
        eyebrow="Orders preview"
        title="Orders overview"
        description="Sample order counts, status labels and recent parent orders for vendor portal preview. No live order service is connected."
        actions={
          <>
            <Link
              href="/orders/list"
              className="inline-flex h-11 items-center rounded-2xl bg-brand-700 px-5 text-sm font-semibold text-white transition hover:bg-brand-800"
            >
              View sample order list
            </Link>
            <Link
              href="/orders/exceptions"
              className="inline-flex h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 transition hover:border-brand-200 hover:text-brand-800"
            >
              View sample exceptions
            </Link>
          </>
        }
      />
      <SampleDataNotice>
        Order references, amounts, statuses, dates and exceptions are
        illustrative sample values. Local preview state stays in memory and
        resets on reload. DEC-021 is unresolved, so no authoritative order state
        machine or deadline is applied.
      </SampleDataNotice>
      <div className="space-y-6">
        <OrdersSummaryCards />
        <OrderStatusSummary />
        <RecentSampleOrders />
        <PermissionHint />
      </div>
    </div>
  );
}
