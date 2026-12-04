import type { Metadata } from "next";
import { PermissionHint } from "@/components/portal/PermissionHint";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";
import { PoliciesForm } from "@/components/store/PoliciesForm";

export const metadata: Metadata = {
  title: "Store policies",
  description: "Sample-only vendor storefront policy placeholder preview."
};

export default function StorePoliciesPage() {
  return (
    <>
      <PortalPageHeader
        title="Store policies"
        description="Review placeholder shipping, returns, privacy and support copy for interface design only. No policy rule or legal value is approved here."
      />
      <div className="space-y-6">
        <PoliciesForm />
        <PermissionHint />
      </div>
    </>
  );
}
