import type { CatalogRating } from "@/lib/catalog/types";

export type RatingDisplayProps = {
  rating?: CatalogRating;
  productName: string;
  className?: string;
};

export default function RatingDisplay({ rating, productName, className = "" }: RatingDisplayProps) {
  if (!rating) {
    return <p className={`mt-3 text-sm text-ink-500 ${className}`}>Sample rating not provided</p>;
  }

  return (
    <p className={`mt-3 flex items-center gap-2 text-sm text-ink-500 ${className}`}>
      <svg viewBox="0 0 20 20" className="size-4 text-amber-500" fill="currentColor" aria-hidden="true">
        <path d="M10 1.8l2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z" />
      </svg>
      <span>
        Sample rating {rating.average.toFixed(1)} ({rating.reviewCount}) for {productName}
      </span>
    </p>
  );
}
