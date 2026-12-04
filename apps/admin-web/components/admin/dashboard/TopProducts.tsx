import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import {
  formatCurrency,
  formatNumber,
  type TopProduct,
} from "@/lib/admin/dashboard-preview-data";

/**
 * FUNCTION: TopProducts
 *
 * PURPOSE:
 * Lists fictional top-selling products with placeholder artwork, units sold
 * and revenue for the selected preview window.
 *
 * INPUT:
 * - products: `readonly TopProduct[]` from the selected fictional dataset.
 * - rangeLabel: `string` naming the preview window in the subtitle.
 *
 * HOW IT WORKS:
 * 1. Renders a labelled section with a "FICTIONAL PRODUCTS" badge.
 * 2. Maps `products` to rows separated by dividers.
 * 3. Displays the product's `placeholder` text in a decorative square, then
 *    shows its name, formatted units and formatted revenue.
 *
 * OUTPUT:
 * A responsive product list with placeholder artwork and fictional figures.
 *
 * USED IN:
 * Rendered beside `StatusDistribution` in the middle grid of
 * `DashboardPreview`.
 *
 * IMPORTANT NOTES:
 * The artwork is an initial-style placeholder, not a fetched product image.
 * Units and revenue are fictional; no catalogue lookup or backend action is
 * performed.
 */
export function TopProducts({
  products,
  rangeLabel,
}: Readonly<{
  products: readonly TopProduct[];
  rangeLabel: string;
}>) {
  /**
   * FUNCTION: products.map callback
   *
   * PURPOSE:
   * Converts one fictional product record into a list row.
   *
   * INPUT:
   * - product: a `TopProduct` with id, placeholder, name, unitsSold and
   *   revenue.
   *
   * HOW IT WORKS:
   * 1. Uses `product.id` as the React list key.
   * 2. Renders the placeholder text in an `aria-hidden` decorative tile.
   * 3. Formats `unitsSold` with `formatNumber` and `revenue` with
   *   `formatCurrency`.
   * 4. Adds labels that mark both figures as fictional.
   *
   * OUTPUT:
   * A single product row with name, units and revenue.
   *
   * USED IN:
   * The product list inside `TopProducts`.
   *
   * IMPORTANT NOTES:
   * Formatting is the only transformation; ranking is already present in
   * the supplied preview array and is not recalculated here.
   */
  return (
    <section
      id="top-selling-products"
      aria-labelledby="top-products-heading"
      className="admin-card scroll-mt-24 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="top-products-heading"
            className="text-base font-semibold text-ink-900"
          >
            Top-selling products
          </h2>
          <p className="mt-1 text-xs leading-5 text-ink-500">
            Fictional {rangeLabel} product performance with placeholder artwork.
          </p>
        </div>
        <FictionalDataBadge label="FICTIONAL PRODUCTS" />
      </div>

      <ul className="mt-4 divide-y divide-steel-200">
        {/* Each product becomes one fictional top-seller row. */}
        {products.map((product) => (
          <li
            key={product.id}
            className="grid gap-3 py-3 first:pt-0 last:pb-0 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:items-center sm:gap-4"
          >
            <div
              aria-hidden="true"
              className="grid size-11 place-items-center rounded-lg border border-steel-200 bg-steel-50 text-xs font-semibold text-ink-700"
            >
              {product.placeholder}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink-900">
                {product.name}
              </p>
              <p className="text-xs leading-5 text-ink-500">
                Fictional product card
              </p>
            </div>
            <div className="sm:text-right">
              <p className="whitespace-nowrap text-sm font-semibold text-ink-900">
                {formatNumber(product.unitsSold)}
              </p>
              <p className="text-xs leading-5 text-ink-500">
                Fictional units sold
              </p>
            </div>
            <div className="sm:text-right">
              <p className="whitespace-nowrap text-sm font-semibold text-ink-900">
                {formatCurrency(product.revenue)}
              </p>
              <p className="text-xs leading-5 text-ink-500">
                Fictional revenue
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
