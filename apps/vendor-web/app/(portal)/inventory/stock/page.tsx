import type { Metadata } from "next";
import Link from "next/link";
import { InventoryTable } from "@/components/inventory/InventoryTable";
import { PermissionHint } from "@/components/portal/PermissionHint";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";
import { SampleDataNotice } from "@/components/portal/SampleDataNotice";

export const metadata: Metadata = {
  title: "Sample stock list",
};

export default function InventoryStockPage() {
  return (
    <div className="min-w-0">
      <PortalPageHeader
        eyebrow="Inventory preview"
        title="Sample stock list"
        description="Search, filter and sort illustrative SKU-level sample stock. All controls are local to this preview."
        actions={
          <Link
            href="/inventory"
            className="inline-flex h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 transition hover:border-brand-200 hover:text-brand-800"
          >
            Inventory overview
          </Link>
        }
      />
      <SampleDataNotice>
        Stock statuses and thresholds are labelled sample values only. No
        authoritative availability, reservation or oversell rule is calculated.
      </SampleDataNotice>
      <div className="space-y-6">
        <InventoryTable />
        <PermissionHint />
      </div>
    </div>
  );
}
