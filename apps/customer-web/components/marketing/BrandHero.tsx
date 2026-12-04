import Container from "@/components/common/Container";
import type { CatalogBrand } from "@/lib/catalog/types";

export type BrandHeroProps = {
  brand: CatalogBrand;
  productCount: number;
};

export default function BrandHero({ brand, productCount }: BrandHeroProps) {
  return (
    <section className="bg-gradient-to-br from-brand-700 via-brand-600 to-indigo-600 py-14 text-white sm:py-20">
      <Container>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-100">
          Sample brand landing page
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
          {brand.name}
        </h1>
        <p className="mt-4 max-w-2xl leading-7 text-white/80">{brand.description}</p>
        <p className="mt-6 text-sm font-medium text-white/70">
          {productCount} mock product{productCount === 1 ? "" : "s"} in this sample brand collection.
        </p>
      </Container>
    </section>
  );
}
