import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/catalog/Breadcrumbs";
import ProductGrid from "@/components/catalog/ProductGrid";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import CustomerShell from "@/components/layout/CustomerShell";
import BrandHero from "@/components/marketing/BrandHero";
import { catalogSource } from "@/lib/catalog/source";

type BrandPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: BrandPageProps): Promise<Metadata> {
  const { slug } = await params;
  const brand = catalogSource.getBrand(slug);

  return {
    title: brand ? `${brand.name} — Sample Brand | TradeOrbit` : "Sample Brand Not Found | TradeOrbit",
    description: brand
      ? `Demonstration brand landing page for ${brand.name} using isolated mock catalog data.`
      : "The requested sample brand is not available in the demonstration catalog.",
    robots: { index: false, follow: false }
  };
}

export default async function BrandPage({ params }: BrandPageProps) {
  const { slug } = await params;
  const brand = catalogSource.getBrand(slug);

  if (!brand) {
    notFound();
  }

  const products = catalogSource.listBrandProducts(slug);
  const relatedBrands = catalogSource.listBrands().filter((item) => item.slug !== slug);

  return (
    <CustomerShell>
      <BrandHero brand={brand} productCount={products.length} />
      <Container>
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: brand.name }]}
        />
        <section className="py-12">
          <SectionHeading
            eyebrow="Mock collection"
            title={`Sample products from ${brand.name}`}
            description="Brand association, pricing and availability are demonstration values only."
            badge="Demo data"
          />
          <div className="mt-8">
            {products.length > 0 ? (
              <ProductGrid products={products} loading={false} />
            ) : (
              <div className="rounded-[1.5rem] border border-ink-950/5 bg-white p-8 text-center shadow-sm">
                <p className="text-sm leading-6 text-ink-500">
                  No mock products are currently mapped to this sample brand.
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

        <section className="pb-16">
          <SectionHeading
            eyebrow="More demo brands"
            title="Explore other sample brands"
            description="Each brand page uses the same isolated mock catalog and has no live merchant data."
          />
          <div className="mt-8 flex flex-wrap gap-3">
            {relatedBrands.map((item) => (
              <Link
                key={item.id}
                href={`/brands/${item.slug}`}
                className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 bg-white px-4 text-sm font-semibold text-ink-700 outline-none transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
              >
                {item.name}
              </Link>
            ))}
          </div>
        </section>
      </Container>
    </CustomerShell>
  );
}
