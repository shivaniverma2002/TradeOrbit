import type { Metadata } from "next";
import Link from "next/link";
import { VariantStockEditor } from "@/components/inventory/VariantStockEditor";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";
import { SampleDataNotice } from "@/components/portal/SampleDataNotice";

export const metadata: Metadata = {
  title: "Sample variant stock",
};

type VariantPageProps = {
  params: Promise<{ variantId: string }>;
};

export default async function VariantStockPage({ params }: VariantPageProps) {
  const { variantId } = await params;

  return (
    <div className="min-w-0">
      <PortalPageHeader
        eyebrow="Inventory preview"
        title="Sample variant stock"
        description="Inspect one illustrative variant and record local sample movements. Unknown variant ids show a local empty state."
        actions={
          <Link
            href="/inventory/stock"
            className="inline-flex h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 transition hover:border-brand-200 hover:text-brand-800"
          >
            Back to sample stock
          </Link>
        }
      />
      <SampleDataNotice>
        Adjustment semantics are preview labels only. No backend, stock
        commitment or persistent record is created.
      </SampleDataNotice>
      <VariantStockEditor key={variantId} variantId={variantId} />
    </div>
  );
}
