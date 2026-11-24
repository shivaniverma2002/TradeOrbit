import { Suspense } from "react";
import type { Metadata } from "next";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { CatalogSkeleton } from "@/components/catalog/CatalogStates";
import CategoryCatalogClient from "@/components/catalog/CategoryCatalogClient";
import { catalogSource } from "@/lib/catalog/source";
import type { SiteNavigationItem } from "@/lib/site-navigation";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

const categoryNavItems: SiteNavigationItem[] = [
  { label: "Home", href: "/" },
  { label: "Electronics", href: "/categories/electronics" },
  { label: "Fashion", href: "/categories/fashion" },
  { label: "Home & Living", href: "/categories/home-living" },
  { label: "Beauty", href: "/categories/beauty" }
];

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = catalogSource.getCategory(slug);

  return {
    title: category ? `${category.name} — Sample Category | TradeOrbit` : "Sample Category | TradeOrbit",
    description: category?.description ?? "Explore the isolated TradeOrbit mock catalog preview.",
    robots: { index: false, follow: false }
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;

  return (
    <div className="min-h-dvh bg-surface-50">
      <SiteHeader items={categoryNavItems} searchDisabled />
      <main>
        <Suspense fallback={<CatalogSkeleton />}>
          <CategoryCatalogClient slug={slug} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
