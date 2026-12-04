import type { Metadata } from "next";
import Link from "next/link";
import { PermissionHint } from "@/components/portal/PermissionHint";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";
import { ProductTable } from "@/components/products/ProductTable";

export const metadata: Metadata = {
  title: "Products",
  description: "Sample-only vendor product listing and management preview."
};

export default function ProductsPage() {
  return (
    <>
      <PortalPageHeader
        title="Products"
        description="Review sample listings, statuses and price labels. Catalogue actions are local-only previews with no moderation, publishing or inventory integration."
        actions={
          <>
            <Link
              href="/products/new"
              className="inline-flex rounded-2xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-900"
            >
              Add sample product
            </Link>
            <Link
              href="/products/import"
              className="inline-flex rounded-2xl border border-brand-200 bg-white px-5 py-3 text-sm font-semibold text-brand-800 transition hover:border-brand-300"
            >
              Bulk import preview
            </Link>
          </>
        }
      />
      <div className="space-y-6">
        <ProductTable />
        <PermissionHint />
      </div>
    </>
  );
}
