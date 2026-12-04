import type { Metadata } from "next";
import Link from "next/link";
import { OrderDetail } from "@/components/orders/OrderDetail";
import { PermissionHint } from "@/components/portal/PermissionHint";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";
import { SampleDataNotice } from "@/components/portal/SampleDataNotice";

type OrderDetailPageProps = {
  params: Promise<{ orderId: string }>;
};

export const metadata: Metadata = {
  title: "Sample order detail",
  description:
    "Sample vendor order detail with temporary local preview actions.",
};

export default async function OrderDetailPage({
  params,
}: OrderDetailPageProps) {
  const { orderId } = await params;

  return (
    <div className="min-w-0">
      <PortalPageHeader
        eyebrow="Orders preview"
        title="Sample order detail"
        description="Inspect one illustrative order and record temporary sample decisions, fulfilment milestones, partial quantities and notes. Changes stay in this browser session; no backend, persistence or authoritative transition is connected."
        actions={
          <Link
            href="/orders/list"
            className="inline-flex h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 transition hover:border-brand-200 hover:text-brand-800"
          >
            Back to sample order list
          </Link>
        }
      />
      <SampleDataNotice>
        Order references, customer labels, prices, fulfilment quantities,
        shipment milestones, events and notes are illustrative demo data.
        Actions here create temporary sample previews in this browser session
        only and reset on reload. No vendor account, authentication, backend
        record, carrier or persistent action is connected.
      </SampleDataNotice>
      <div className="space-y-6">
        <OrderDetail key={orderId} orderId={orderId} />
        <PermissionHint />
      </div>
    </div>
  );
}
