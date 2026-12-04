import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/catalog/Breadcrumbs";
import ProductGrid from "@/components/catalog/ProductGrid";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import CustomerShell from "@/components/layout/CustomerShell";
import VendorProfile from "@/components/marketing/VendorProfile";
import { catalogSource } from "@/lib/catalog/source";

type VendorPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: VendorPageProps): Promise<Metadata> {
  const { id } = await params;
  const vendor = catalogSource.getVendor(id);

  return {
    title: vendor
      ? `${vendor.name} — Sample Vendor | TradeOrbit`
      : "Sample Vendor Not Found | TradeOrbit",
    description: vendor
      ? `Demonstration public storefront for ${vendor.name} using isolated mock catalog data.`
      : "The requested sample vendor is not available in the demonstration catalog.",
    robots: { index: false, follow: false }
  };
}

export default async function VendorPage({ params }: VendorPageProps) {
  const { id } = await params;
  const vendor = catalogSource.getVendor(id);

  if (!vendor) {
    notFound();
  }

  const products = catalogSource.listVendorProducts(id);

  return (
    <CustomerShell>
      <VendorProfile vendor={vendor} products={products} />
      <Container>
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: vendor.name }]}
        />
        <section className="py-12">
          <SectionHeading
            eyebrow="Mock storefront"
            title={`Products from ${vendor.name}`}
            description="Vendor approval, product ownership and policies are demonstration content only."
            badge="Demo data"
          />
          <div className="mt-8">
            {products.length > 0 ? (
              <ProductGrid products={products} loading={false} />
            ) : (
              <div className="rounded-[1.5rem] border border-ink-950/5 bg-white p-8 text-center shadow-sm">
                <p className="text-sm leading-6 text-ink-500">
                  This sample vendor has no mapped products in the demonstration catalog.
                </p>
                <Link
                  href="/search"
                  className="mt-5 inline-flex min-h-11 items-center rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
                >
                  Search sample catalog
                </Link>
              </div>
            )}
          </div>
        </section>
      </Container>
    </CustomerShell>
  );
}
