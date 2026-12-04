import type { Metadata } from "next";
import Link from "next/link";
import { OrderExceptionsQueue } from "@/components/orders/OrderExceptionsQueue";
import { PermissionHint } from "@/components/portal/PermissionHint";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";
import { SampleDataNotice } from "@/components/portal/SampleDataNotice";

export const metadata: Metadata = {
  title: "Sample order exceptions",
};

export default function OrdersExceptionsPage() {
  return (
    <div className="min-w-0">
      <PortalPageHeader
        eyebrow="Orders preview"
        title="Sample exception queue"
        description="Review illustrative exception labels derived from in-memory sample orders."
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
        Exceptions are preview labels only, not an authoritative exception
        queue. No deadlines, live carrier data or order detail workflow is
        connected.
      </SampleDataNotice>
      <div className="space-y-6">
        <OrderExceptionsQueue />
        <PermissionHint />
      </div>
    </div>
  );
}
