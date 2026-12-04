import type { Metadata } from "next";
import { AnalyticsMetricGrid } from "@/components/analytics/AnalyticsMetricGrid";
import { AnalyticsPreviewChart } from "@/components/analytics/AnalyticsPreviewChart";
import { ChannelTable } from "@/components/analytics/ChannelTable";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";

export const metadata: Metadata = {
  title: "Analytics",
  description: "Illustrative vendor analytics preview."
};

export default function AnalyticsPage() {
  return (
    <>
      <PortalPageHeader
        title="Analytics"
        description="Static sample charts and source mix for interface review. Revenue, commission and conversion figures are illustrative only."
      />
      <div className="space-y-6">
        <AnalyticsMetricGrid />
        <AnalyticsPreviewChart />
        <ChannelTable />
      </div>
    </>
  );
}
