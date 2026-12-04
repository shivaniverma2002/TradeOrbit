import type { Metadata } from "next";
import { PermissionHint } from "@/components/portal/PermissionHint";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";
import { BankReferencePreviewPanel } from "@/components/store/BankReferencePreviewPanel";

export const metadata: Metadata = {
  title: "Bank reference",
  description: "Masked sample-only bank reference preview."
};

export default function BankReferencePage() {
  return (
    <>
      <PortalPageHeader
        title="Bank reference"
        description="View a masked reference preview with fabricated labels. No bank details, uploads, verification calls or payout records are connected."
      />
      <div className="space-y-6">
        <BankReferencePreviewPanel />
        <PermissionHint />
      </div>
    </>
  );
}
