import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import ProductCard from "@/components/product/ProductCard";
import type { CatalogProduct } from "@/lib/catalog/types";

export type TrendingDealsProps = {
  products: CatalogProduct[];
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
};

export default function TrendingDeals({
  products,
  id = "deals",
  eyebrow = "Limited-time sample offers",
  title = "Trending deals",
  description = "Deal labels and original prices are demonstration values only and are not live offers."
}: TrendingDealsProps) {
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
