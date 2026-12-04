import type { Metadata } from "next";
import Link from "next/link";
import { InventoryMovementTable } from "@/components/inventory/InventoryMovementTable";
import { PermissionHint } from "@/components/portal/PermissionHint";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";
import { SampleDataNotice } from "@/components/portal/SampleDataNotice";

export const metadata: Metadata = {
  title: "Sample stock movements",
};

export default function InventoryMovementsPage() {
  return (
    <div className="min-w-0">
      <PortalPageHeader
        eyebrow="Inventory preview"
        title="Sample movement history"
        description="Review illustrative stock movement labels and locally appended sample adjustments."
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
        Movement records are sample-only, are not an audit log and disappear
        when this page is reloaded.
      </SampleDataNotice>
      <div className="space-y-6">
        <InventoryMovementTable />
        <PermissionHint />
      </div>
    </div>
  );
}
