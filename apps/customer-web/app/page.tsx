import type { Metadata } from "next";
import CustomerShell from "@/components/layout/CustomerShell";
import CategorySection from "@/components/marketplace/CategorySection";
import FeaturedProducts, {
  RecentlyViewedProducts
} from "@/components/marketplace/FeaturedProducts";
import HeroSection from "@/components/marketplace/HeroSection";
import PromotionalBanner from "@/components/marketplace/PromotionalBanner";
import TrendingDeals from "@/components/marketplace/TrendingDeals";
import VendorSpotlight from "@/components/marketplace/VendorSpotlight";
import { defaultQuery } from "@/lib/catalog/query";
import { catalogSource } from "@/lib/catalog/source";

export const metadata: Metadata = {
  title: "TradeOrbit | Demo Marketplace",
  description: "A responsive demonstration marketplace homepage for TradeOrbit."
};

export default function HomePage() {
  const categories = catalogSource.listCategories();
  const allProducts = catalogSource.searchProducts("", {
    ...defaultQuery(),
    pageSize: 100
  }).items;
  const byPopularity = [...allProducts].sort(
    (left, right) => right.samplePopularity - left.samplePopularity
  );
  const byNewest = [...allProducts].sort((left, right) =>
    right.sampleAddedAt.localeCompare(left.sampleAddedAt)
  );
  const onSale = allProducts.filter(
    (product) =>
      product.originalPrice !== undefined && product.originalPrice.amount > product.price.amount
  );

  return (
    <CustomerShell>
      <HeroSection />
      <CategorySection categories={categories} />
      <FeaturedProducts products={byPopularity.slice(0, 4)} />
      <div className="bg-white">
        <TrendingDeals
          products={(onSale.length > 0 ? onSale : byPopularity).slice(0, 4)}
          description="Deal labels and original prices are demonstration values only and are not live offers."
        />
      </div>
      <FeaturedProducts
        id="best-sellers"
        eyebrow="Most viewed in the sample catalog"
        title="Best sellers"
        description="Popularity values are illustrative sample data used to demonstrate merchandising sections."
        products={byPopularity.slice(4, 8)}
      />
      <TrendingDeals
        id="new-arrivals"
        eyebrow="Recently added sample records"
        title="New arrivals"
        description="Catalog dates are demonstration values only and do not indicate real launch dates."
        products={byNewest.slice(0, 4)}
      />
      <RecentlyViewedProducts products={allProducts} />
      <VendorSpotlight />
      <PromotionalBanner />
    </CustomerShell>
  );
}
