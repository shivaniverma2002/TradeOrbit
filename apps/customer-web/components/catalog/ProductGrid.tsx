import type { CatalogProduct } from "@/lib/catalog/types";
import ProductCard from "@/components/product/ProductCard";
import { SkeletonCard } from "./CatalogStates";

export type ProductGridProps = {
  products: CatalogProduct[];
  loading: boolean;
};

export default function ProductGrid({ products, loading }: ProductGridProps) {
  return (
    <div aria-busy={loading} className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {loading
        ? Array.from({ length: 6 }).map((_, index) => <SkeletonCard key={index} />)
        : products.map((product) => <ProductCard key={product.id} product={product} />)}
    </div>
  );
}
