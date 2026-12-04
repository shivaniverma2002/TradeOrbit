import type { Metadata } from "next";
import { PermissionHint } from "@/components/portal/PermissionHint";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";
import { ProductEditor } from "@/components/products/ProductEditor";

export const metadata: Metadata = {
  title: "Add product",
  description: "Sample-only vendor product draft preview."
};

export default function NewProductPage() {
  return (
    <>
      <PortalPageHeader
        title="Add sample product"
        description="Create a local product draft with sample variants and media placeholders. Publishing and review transitions are not available."
      />
      <div className="space-y-6">
        <ProductEditor />
        <PermissionHint />
      </div>
    </>
  );
}
