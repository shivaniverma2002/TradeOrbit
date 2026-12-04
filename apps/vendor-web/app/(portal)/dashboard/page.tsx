import type { Metadata } from "next";
import { DashboardPreview } from "@/components/dashboard/DashboardPreview";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Illustrative vendor dashboard preview."
};

export default function DashboardPage() {
  return (
    <>
      <PortalPageHeader
        title="Dashboard"
        description="An illustrative overview of sample sales, orders, returns, payouts and attention items."
        actions={
          <span className="inline-flex items-center rounded-2xl border border-brand-200 bg-white px-4 py-2 text-xs font-semibold text-brand-800">
            Demo workspace
          </span>
        }
      />
      <DashboardPreview />
    </>
  );
}
