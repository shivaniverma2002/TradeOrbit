import Image from "next/image";
import Link from "next/link";
import { formatSamplePrice, type SampleOrderItem } from "@/lib/customer-orders";

export type OrderItemsProps = {
  items: SampleOrderItem[];
  showPrices?: boolean;
};

export default function OrderItems({ items, showPrices = true }: OrderItemsProps) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <article
          key={`${item.productSlug}-${item.variantLabel}`}
          className="grid gap-4 rounded-2xl border border-ink-950/5 bg-white p-4 shadow-sm sm:grid-cols-[5rem_1fr_auto] sm:items-center"
        >
          <div className="relative aspect-square w-20 overflow-hidden rounded-xl bg-surface-100">
            <Image
              src={item.image.src}
              alt={item.image.alt}
              fill
              className="object-cover"
              sizes="80px"
              unoptimized
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-500">
              {item.vendor}
            </p>
            <Link
              href={`/products/${item.productSlug}`}
              className="mt-1 inline-block text-sm font-semibold text-ink-950 outline-none hover:text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
            >
              {item.title}
            </Link>
            <p className="mt-1 text-xs text-ink-500">
              {item.variantLabel} · Quantity {item.quantity}
            </p>
          </div>
          {showPrices ? (
            <div className="text-sm font-semibold text-ink-950 sm:text-right">
              {formatSamplePrice(item.unitPrice)}
              <p className="mt-1 text-xs font-normal text-ink-500">each</p>
            </div>
          ) : null}
        </article>
      ))}
    </div>
  );
}
