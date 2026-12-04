"use client";

import { AttentionPanel } from "./AttentionPanel";
import { MetricGrid } from "./MetricGrid";
import { RecentOrdersTable } from "./RecentOrdersTable";
import { PermissionHint } from "@/components/portal/PermissionHint";
import { useVendorStore } from "@/lib/vendor-store";

export function DashboardPreview() {
  const { snapshot } = useVendorStore();

  return (
    <div className="space-y-6">
      <MetricGrid />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div className="min-w-0">
          <AttentionPanel items={snapshot.attention} />
        </div>
        <div className="min-w-0">
          <RecentOrdersTable orders={snapshot.orders} />
        </div>
      </div>
      <div className="max-w-3xl">
        <PermissionHint />
      </div>
    </div>
  );
}
