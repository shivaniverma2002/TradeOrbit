import type { CatalogProduct } from "@/lib/catalog/types";
import ProductCard from "./ProductCard";
import { SkeletonCard } from "./CatalogStates";

export type ProductGridProps = {
  products: CatalogProduct[];
  savedSlugs: string[];
  loading: boolean;
  onToggleSaved: (slug: string, title: string) => void;
};

export default function ProductGrid({
  products,
  savedSlugs,
  loading,
  onToggleSaved
}: ProductGridProps) {
  return (
    <div
      aria-busy={loading}
      className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
    >
      {loading
        ? Array.from({ length: 6 }).map((_, index) => <SkeletonCard key={index} />)
        : products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              saved={savedSlugs.includes(product.slug)}
              onToggleSaved={onToggleSaved}
            />
          ))}
    </div>
  );
}
