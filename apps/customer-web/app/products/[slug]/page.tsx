import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/common/Container";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { catalogSource } from "@/lib/catalog/source";

type ProductPlaceholderPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params
}: ProductPlaceholderPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = catalogSource.getProduct(slug);

  return {
    title: product ? `${product.title} — Placeholder | TradeOrbit` : "Placeholder | TradeOrbit",
    description: "Placeholder product detail page for the isolated TradeOrbit mock catalog.",
    robots: { index: false, follow: false }
  };
}

export default async function ProductPlaceholderPage({ params }: ProductPlaceholderPageProps) {
  const { slug } = await params;
  const product = catalogSource.getProduct(slug);

  return (
    <div className="min-h-dvh bg-surface-50">
      <SiteHeader searchDisabled />
      <main className="py-12">
        <Container>
          <div className="mx-auto max-w-3xl rounded-[2rem] border border-ink-950/5 bg-white p-8 shadow-sm sm:p-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
              Placeholder product detail
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl">
              {product?.title ?? "Sample product not found"}
            </h1>
            <p className="mt-4 text-sm leading-6 text-ink-500">
              This route exists only so category cards have an explicit destination. Product detail
              UI is not implemented yet, and all catalog values shown in this preview are
              illustrative sample data.
            </p>
            {product ? (
              <p className="mt-4 text-sm leading-6 text-ink-500">
                Category: {product.category} · Brand: {product.brand} · Vendor: {product.vendor}
              </p>
            ) : null}
            <Link
              href={product ? `/categories/${product.categorySlug}` : "/categories/electronics"}
              className="mt-8 inline-flex min-h-11 items-center rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
            >
              Back to sample category
            </Link>
          </div>
        </Container>
      </main>
      <SiteFooter />
    </div>
  );
}
