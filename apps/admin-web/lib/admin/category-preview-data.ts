/**
 * Fictional catalogue category fixtures for the Admin preview. `Category` is a
 * readonly record with a stable id and a union-typed `imageOptionId`, while
 * `CategoryInput` omits that generated id for create and edit forms. The
 * exported array and helpers feed the category listing, details, form, and
 * product-count views; none of this data comes from a backend.
 */

import {
  PRODUCT_IMAGE_OPTIONS,
  type Product,
  type ProductImageOptionId,
} from "@/lib/admin/product-preview-data";

export const CATEGORY_IMAGE_OPTIONS = PRODUCT_IMAGE_OPTIONS;

export type CategoryImageOptionId = ProductImageOptionId;

export type Category = Readonly<{
  id: string;
  name: string;
  slug: string;
  description: string;
  imageOptionId: CategoryImageOptionId;
}>;

export type CategoryInput = Readonly<{
  name: string;
  slug: string;
  description: string;
  imageOptionId: CategoryImageOptionId;
}>;

export const INITIAL_CATEGORIES: readonly Category[] = [
  {
    id: "cat-electronics",
    name: "Electronics",
    slug: "electronics",
    description:
      "Sample audio, cameras, wearables and everyday tech for the catalog preview.",
    imageOptionId: "orbit-blue",
  },
  {
    id: "cat-fashion",
    name: "Fashion",
    slug: "fashion",
    description:
      "Sample apparel, accessories and wardrobe pieces for the catalog preview.",
    imageOptionId: "rose-preview",
  },
  {
    id: "cat-home-living",
    name: "Home & Living",
    slug: "home-living",
    description:
      "Sample desk, kitchen and living products for the catalog preview.",
    imageOptionId: "mint-preview",
  },
  {
    id: "cat-beauty",
    name: "Beauty",
    slug: "beauty",
    description: "Sample personal-care products for the catalog preview.",
    imageOptionId: "amber-preview",
  },
  {
    id: "cat-seasonal-picks",
    name: "Seasonal Picks",
    slug: "seasonal-picks",
    description:
      "This sample category is intentionally empty so the empty-category state can be reviewed.",
    imageOptionId: "steel-slate",
  },
];

/**
 * FUNCTION: isValidCategoryImageOption
 *
 * PURPOSE:
 * Checks whether a string is one of the fictional image placeholder ids that
 * a preview category is allowed to use.
 *
 * INPUT:
 * - value: string; the candidate id, typically read from a form value.
 *
 * HOW IT WORKS:
 * 1. Searches `CATEGORY_IMAGE_OPTIONS`, which reuses the product placeholder
 *    options, for an option whose `id` equals `value`.
 * 2. Returns the search result as a type predicate so TypeScript narrows a
 *    matching string to `CategoryImageOptionId`.
 *
 * OUTPUT:
 * `true` when the id matches a known placeholder, otherwise `false`.
 *
 * USED IN:
 * `CategoryForm` uses it to validate the submitted image choice and to decide
 * whether the selected placeholder can be highlighted in the form.
 *
 * IMPORTANT NOTES:
 * The allowed values are local preview constants; this is not backend schema
 * validation and does not authorize any category mutation.
 */
export function isValidCategoryImageOption(
  value: string,
): value is CategoryImageOptionId {
  // Compares each known placeholder id with the candidate before narrowing its type.
  return CATEGORY_IMAGE_OPTIONS.some((option) => option.id === value);
}

/**
 * FUNCTION: countPreviewProductsForCategory
 *
 * PURPOSE:
 * Counts fictional products whose category name matches the supplied preview
 * category.
 *
 * INPUT:
 * - categoryName: string; the exact category name to match.
 * - products: readonly Product[]; the local product preview records to inspect.
 *
 * HOW IT WORKS:
 * 1. Filters the supplied records by strict equality between `product.category`
 *    and `categoryName`.
 * 2. Returns the length of the filtered array.
 *
 * OUTPUT:
 * A zero-based count of matching fictional products, including zero for the
 * intentionally empty seasonal category.
 *
 * USED IN:
 * `CategoriesListing` uses it to build the product-count column, and
 * `CategoryDetailsView` shows the count for the opened category.
 *
 * IMPORTANT NOTES:
 * The join is by display name only because these are local fixtures; no
 * database relationship or backend aggregation is involved.
 */
export function countPreviewProductsForCategory(
  categoryName: string,
  products: readonly Product[],
): number {
  // Keeps only products whose local category label equals the requested name.
  return products.filter((product) => product.category === categoryName).length;
}
