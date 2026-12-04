"use client";

import Link from "next/link";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import ProductCard from "@/components/product/ProductCard";
import type { CatalogProduct } from "@/lib/catalog/types";
import { useCustomerState } from "@/lib/customer-state";

export type FeaturedProductsProps = {
  products: CatalogProduct[];
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
};

export default function FeaturedProducts({
  products,
  id = "featured-products",
  eyebrow = "Handpicked",
  title = "Featured products",
  description = "Sample product cards with pricing, ratings and discount labels for interface demonstration."
}: FeaturedProductsProps) {
  return (
    <section id={id} className="py-16 lg:py-20">
      <Container>
        <SectionHeading eyebrow={eyebrow} title={title} description={description} badge="Demo data" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </Container>
    </section>
  );
}

export function RecentlyViewedProducts({ products }: { products: CatalogProduct[] }) {
  const customerState = useCustomerState();
  const viewed = customerState.recentlyViewed
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is CatalogProduct => product !== undefined);

  return (
    <section className="bg-surface-100 py-16 lg:py-20">
      <Container>
        <SectionHeading
          eyebrow="Your demo activity"
          title="Recently viewed"
          description="Products in this section come from in-memory activity during this preview session."
          badge="Session only"
        />
        {viewed.length === 0 ? (
          <div className="mt-8 rounded-[2rem] border border-ink-950/5 bg-white p-8 text-center shadow-sm">
            <p className="text-sm leading-6 text-ink-500">
              Open a sample product to see it here. Activity is not stored in browser storage.
            </p>
            <Link
              href="/search"
              className="mt-5 inline-flex min-h-11 items-center rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
            >
              Browse sample products
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {viewed.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
