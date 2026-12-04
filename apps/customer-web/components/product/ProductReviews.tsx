"use client";

import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import ProductReviewForm from "@/components/product/ProductReviewForm";
import type { CatalogReview } from "@/lib/catalog/types";
import { getSubmittedReviewsForProduct, useCustomerState } from "@/lib/customer-state";

export type ProductReviewsProps = {
  productSlug: string;
  reviews: CatalogReview[];
  productName: string;
};

export default function ProductReviews({ productSlug, reviews, productName }: ProductReviewsProps) {
  useCustomerState();
  const submittedReviews = getSubmittedReviewsForProduct(productSlug);
  const allReviews = [...submittedReviews, ...reviews];

  return (
    <section className="py-16">
      <Container>
        <SectionHeading
          eyebrow="Illustrative feedback"
          title={`Sample reviews for ${productName}`}
          description="Review text and verification flags are mock content used to demonstrate the review layout. Locally recorded reviews remain in this visit only."
          badge="Demo data"
        />

        <ProductReviewForm productSlug={productSlug} productName={productName} />

        {allReviews.length === 0 ? (
          <p className="mt-8 rounded-[1.5rem] border border-ink-950/5 bg-white p-6 text-sm leading-6 text-ink-500 shadow-sm">
            No sample reviews are available for this demonstration product.
          </p>
        ) : (
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            {allReviews.map((review) => (
              <article
                key={review.id}
                className="rounded-[1.5rem] border border-ink-950/5 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-ink-950">{review.author}</p>
                  <p className="text-sm text-amber-600">Sample {review.rating}/5</p>
                </div>
                <h3 className="mt-3 font-semibold text-ink-950">{review.title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink-500">{review.body}</p>
                <p className="mt-4 text-xs text-ink-500">
                  {review.date} · {review.verifiedPurchase ? "Mock verified purchase" : "No verified-purchase claim"}
                </p>
              </article>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
