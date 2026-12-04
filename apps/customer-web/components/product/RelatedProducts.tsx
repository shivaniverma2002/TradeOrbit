import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import ProductCard from "@/components/product/ProductCard";
import type { CatalogProduct } from "@/lib/catalog/types";

export type RelatedProductsProps = {
  products: CatalogProduct[];
  title: string;
  eyebrow: string;
  description: string;
  showCompare?: boolean;
};

export default function RelatedProducts({
  products,
  title,
  eyebrow,
  description,
  showCompare = false
}: RelatedProductsProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section className="bg-surface-100 py-16">
      <Container>
        <SectionHeading eyebrow={eyebrow} title={title} description={description} badge="Demo data" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} showCompare={showCompare} />
          ))}
        </div>
      </Container>
    </section>
  );
}
