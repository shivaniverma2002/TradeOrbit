import type { Metadata } from "next";
import { PermissionHint } from "@/components/portal/PermissionHint";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";
import { BusinessHoursEditor } from "@/components/store/BusinessHoursEditor";

export const metadata: Metadata = {
  title: "Business hours",
  description: "Sample-only vendor business hours preview."
};

export default function BusinessHoursPage() {
  return (
    <>
      <PortalPageHeader
        title="Business hours"
        description="Adjust an illustrative weekly hours grid. Timezone conversion, publishing and availability commitments are not connected."
      />
      <div className="space-y-6">
        <BusinessHoursEditor />
        <PermissionHint />
      </div>
    </>
  );
}
