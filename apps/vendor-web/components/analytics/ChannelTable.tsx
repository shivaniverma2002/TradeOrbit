"use client";

import { DataTable } from "@/components/portal/DataTable";
import type { DataTableColumn } from "@/components/portal/DataTable";
import { useVendorStore } from "@/lib/vendor-store";
import type { PortalChannelRow, TrendDirection } from "@/lib/vendor-types";

const trendStyles: Record<TrendDirection, string> = {
  up: "text-emerald-700",
  down: "text-rose-700",
  flat: "text-ink-500"
};

const columns: DataTableColumn<PortalChannelRow>[] = [
  {
    key: "channel",
    header: "Sample source",
    cell: (row) => <span className="font-semibold text-ink-900">{row.channel}</span>
  },
  {
    key: "share",
    header: "Illustrative share",
    cell: (row) => row.share
  },
  {
    key: "orders",
    header: "Sample orders",
    cell: (row) => row.orders
  },
  {
    key: "trend",
    header: "Preview change",
    cell: (row) => <span className={`font-semibold ${trendStyles[row.trend]}`}>{row.trendLabel}</span>
  }
];

export function ChannelTable() {
  const { snapshot } = useVendorStore();

  return (
    <section aria-labelledby="channels-heading">
      <div className="mb-3">
        <h2 id="channels-heading" className="text-lg font-semibold text-ink-950">
          Sample source mix
        </h2>
        <p className="mt-1 text-xs text-ink-500">Representative analytics preview data.</p>
      </div>
      <DataTable
        caption="Illustrative vendor analytics by sample source"
        columns={columns}
        rows={snapshot.channels}
        rowKey={(row) => row.id}
        emptyMessage="No sample channel data is available."
      />
    </section>
  );
}
