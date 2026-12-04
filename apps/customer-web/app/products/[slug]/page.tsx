import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/catalog/Breadcrumbs";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import CustomerShell from "@/components/layout/CustomerShell";
import DeliveryReturnPanel from "@/components/product/DeliveryReturnPanel";
import ProductGallery from "@/components/product/ProductGallery";
import ProductOptions from "@/components/product/ProductOptions";
import ProductReviews from "@/components/product/ProductReviews";
import RelatedProducts from "@/components/product/RelatedProducts";
import { catalogSource } from "@/lib/catalog/source";

type ProductDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = catalogSource.getProduct(slug);

  return {
    title: product ? `${product.title} — Sample Product | TradeOrbit` : "Sample Product Not Found | TradeOrbit",
    description: product
      ? `Demonstration product detail for ${product.title}. All catalog values are illustrative mock data.`
      : "The requested sample product is not available in the demonstration catalog.",
    robots: { index: false, follow: false }
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  const product = catalogSource.getProduct(slug);
  const detail = catalogSource.getProductDetail(slug);

  if (!product || !detail) {
    notFound();
  }

  const category = catalogSource.getCategory(product.categorySlug);
  const vendorName = catalogSource.getVendor(detail.vendorId)?.name;
  const frequentlyBoughtTogether = catalogSource.getFrequentlyBoughtTogether(slug);
  const relatedProducts = catalogSource.getRelatedProducts(slug);

  return (
    <CustomerShell>
      <Container>
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Categories", href: "/#categories" },
            {
              label: category?.name ?? product.category,
              href: `/categories/${product.categorySlug}`
            },
            { label: product.title }
          ]}
        />

        <div className="grid gap-10 pb-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <ProductGallery gallery={detail.gallery} title={product.title} />
          <ProductOptions product={product} detail={detail} vendorName={vendorName} />
        </div>

        <section className="grid gap-8 border-t border-ink-950/5 py-16 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Sample description"
              title="About this demonstration product"
              badge="Demo data"
            />
            <p className="mt-6 text-sm leading-7 text-ink-500">{detail.description}</p>
          </div>
          <div className="rounded-[1.5rem] border border-ink-950/5 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-ink-950">Illustrative specifications</h3>
            <dl className="mt-4 divide-y divide-ink-950/5 text-sm">
              {detail.specifications.map((specification) => (
                <div key={specification.label} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]">
                  <dt className="font-medium text-ink-700">{specification.label}</dt>
                  <dd className="text-ink-500">{specification.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <div className="pb-16">
          <DeliveryReturnPanel detail={detail} />
        </div>

        <ProductReviews
          productSlug={product.slug}
          reviews={detail.reviews}
          productName={product.title}
        />
      </Container>

      <RelatedProducts
        products={frequentlyBoughtTogether}
        eyebrow="Illustrative suggestions"
        title="Frequently bought together in this demo"
        description="These pairings are sample merchandising choices, not purchase recommendations."
        showCompare
      />
      <RelatedProducts
        products={relatedProducts}
        eyebrow="Same sample category"
        title="Related products"
        description="Explore more mock products from the same demonstration category."
        showCompare
      />
    </CustomerShell>
  );
}
