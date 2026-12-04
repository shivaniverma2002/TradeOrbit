import type { Metadata } from "next";
import Link from "next/link";
import { InventoryAttentionPanel } from "@/components/inventory/InventoryAttentionPanel";
import { LocationPreview } from "@/components/inventory/LocationPreview";
import { StockSummaryCards } from "@/components/inventory/StockSummaryCards";
import { PermissionHint } from "@/components/portal/PermissionHint";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";
import { SampleDataNotice } from "@/components/portal/SampleDataNotice";

export const metadata: Metadata = {
  title: "Inventory sample preview",
};

export default function InventoryPage() {
  return (
    <div className="min-w-0">
      <PortalPageHeader
        eyebrow="Inventory preview"
        title="Inventory overview"
        description="Sample-only stock levels, thresholds and movement labels for vendor portal preview. No live inventory service is connected."
        actions={
          <>
            <Link
              href="/inventory/stock"
              className="inline-flex h-11 items-center rounded-2xl bg-brand-700 px-5 text-sm font-semibold text-white transition hover:bg-brand-800"
            >
              View sample stock
            </Link>
            <Link
              href="/inventory/movements"
              className="inline-flex h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 transition hover:border-brand-200 hover:text-brand-800"
            >
              View sample movements
            </Link>
          </>
        }
      />
      <SampleDataNotice>
        Inventory quantities, statuses, thresholds and movements are
        illustrative sample values. Local adjustments stay in memory and reset
        on reload.
      </SampleDataNotice>
      <div className="space-y-6">
        <StockSummaryCards />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <InventoryAttentionPanel />
          <LocationPreview />
        </div>
        <PermissionHint />
      </div>
    </div>
  );
}
