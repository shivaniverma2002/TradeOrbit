import type { Metadata } from "next";
import { PermissionHint } from "@/components/portal/PermissionHint";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";
import { ProductEditor } from "@/components/products/ProductEditor";

type ProductDetailPageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Edit product",
  description: "Sample-only vendor product editing preview."
};

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = await params;

  return (
    <>
      <PortalPageHeader
        title="Edit sample product"
        description="Change local sample product details, variants and placeholders. No API call, publish action or moderation workflow is connected."
      />
      <div className="space-y-6">
        <ProductEditor key={id} productId={id} />
        <PermissionHint />
      </div>
    </>
  );
}
