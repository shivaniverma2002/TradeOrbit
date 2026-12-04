/**
 * Fictional catalogue product fixtures and presentation helpers for the Admin
 * preview. `PRODUCT_CATEGORIES`, `PRODUCT_STATUSES`, and `PRODUCT_IMAGE_OPTIONS`
 * are const arrays whose member unions derive the `ProductCategory`,
 * `ProductStatus`, and `ProductImageOptionId` types. `Product` and `ProductInput`
 * are readonly records; `compareAtPrice?` is optional because not every sample
 * has a comparison price. These constants and helpers feed the product listing,
 * details, forms, and image component; none is backend data.
 */

export const PRODUCT_CATEGORIES = [
  "Electronics",
  "Fashion",
  "Home & Living",
  "Beauty",
  "Seasonal Picks",
] as const;

export const PRODUCT_STATUSES = [
  "Draft",
  "Submitted",
  "Under review",
  "Approved",
  "Rejected",
  "Published",
  "Inactive",
  "Out of stock",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const PRODUCT_IMAGE_OPTIONS = [
  {
    id: "orbit-blue",
    label: "Orbit blue placeholder",
    initials: "OB",
    className: "from-brand-200 to-brand-600",
  },
  {
    id: "steel-slate",
    label: "Steel slate placeholder",
    initials: "SS",
    className: "from-steel-200 to-steel-800",
  },
  {
    id: "mint-preview",
    label: "Mint preview placeholder",
    initials: "MP",
    className: "from-emerald-200 to-emerald-600",
  },
  {
    id: "rose-preview",
    label: "Rose preview placeholder",
    initials: "RP",
    className: "from-rose-200 to-rose-500",
  },
  {
    id: "amber-preview",
    label: "Amber preview placeholder",
    initials: "AP",
    className: "from-amber-200 to-amber-500",
  },
] as const;

export type ProductImageOptionId = (typeof PRODUCT_IMAGE_OPTIONS)[number]["id"];

export const FALLBACK_PRODUCT_IMAGE_OPTION = {
  id: "orbit-blue",
  label: "Orbit blue placeholder",
  initials: "OB",
  className: "from-brand-200 to-brand-600",
} as const;

export type Product = Readonly<{
  id: string;
  name: string;
  sku: string;
  description: string;
  category: ProductCategory;
  price: number;
  compareAtPrice?: number;
  stock: number;
  status: ProductStatus;
  lastUpdated: string;
  imageOptionId: ProductImageOptionId;
}>;

export type ProductInput = Readonly<{
  name: string;
  sku: string;
  description: string;
  category: ProductCategory;
  price: number;
  compareAtPrice?: number;
  stock: number;
  status: ProductStatus;
  imageOptionId: ProductImageOptionId;
}>;

export const INITIAL_PRODUCTS: readonly Product[] = [
  {
    id: "FICT-PRD-001",
    name: "Fictional Canvas Tote",
    sku: "FICT-CAN-001",
    description: "Fictional everyday tote used for admin catalogue preview.",
    category: "Fashion",
    price: 30,
    compareAtPrice: 38,
    stock: 412,
    status: "Published",
    lastUpdated: "Fictional day 1",
    imageOptionId: "orbit-blue",
  },
  {
    id: "FICT-PRD-002",
    name: "Fictional Desk Lamp",
    sku: "FICT-LMP-002",
    description: "Fictional desk lighting sample with no real specification.",
    category: "Home & Living",
    price: 50,
    stock: 318,
    status: "Published",
    lastUpdated: "Fictional day 2",
    imageOptionId: "amber-preview",
  },
  {
    id: "FICT-PRD-003",
    name: "Fictional Travel Mug",
    sku: "FICT-MUG-003",
    description: "Fictional insulated mug placeholder for catalogue preview.",
    category: "Seasonal Picks",
    price: 25,
    compareAtPrice: 32,
    stock: 276,
    status: "Approved",
    lastUpdated: "Fictional day 3",
    imageOptionId: "mint-preview",
  },
  {
    id: "FICT-PRD-004",
    name: "Fictional Notebook Set",
    sku: "FICT-NTB-004",
    description: "Fictional stationery set used to demonstrate product fields.",
    category: "Home & Living",
    price: 20,
    stock: 241,
    status: "Draft",
    lastUpdated: "Fictional day 4",
    imageOptionId: "steel-slate",
  },
  {
    id: "FICT-PRD-005",
    name: "Fictional Wireless Headphones",
    sku: "FICT-AUD-005",
    description: "Fictional audio sample with no manufacturer or real model.",
    category: "Electronics",
    price: 120,
    compareAtPrice: 145,
    stock: 96,
    status: "Under review",
    lastUpdated: "Fictional day 5",
    imageOptionId: "rose-preview",
  },
  {
    id: "FICT-PRD-006",
    name: "Fictional Compact Camera",
    sku: "FICT-CAM-006",
    description: "Fictional imaging placeholder for catalogue previews.",
    category: "Electronics",
    price: 320,
    stock: 42,
    status: "Published",
    lastUpdated: "Fictional day 6",
    imageOptionId: "steel-slate",
  },
  {
    id: "FICT-PRD-007",
    name: "Fictional Botanical Serum",
    sku: "FICT-BTY-007",
    description: "Fictional beauty sample with no real ingredients or claims.",
    category: "Beauty",
    price: 34,
    stock: 184,
    status: "Submitted",
    lastUpdated: "Fictional day 7",
    imageOptionId: "mint-preview",
  },
  {
    id: "FICT-PRD-008",
    name: "Fictional Knit Scarf",
    sku: "FICT-SCF-008",
    description: "Fictional apparel placeholder for local preview only.",
    category: "Fashion",
    price: 28,
    stock: 0,
    status: "Out of stock",
    lastUpdated: "Fictional day 8",
    imageOptionId: "rose-preview",
  },
  {
    id: "FICT-PRD-009",
    name: "Fictional Portable Speaker",
    sku: "FICT-SPK-009",
    description: "Fictional portable audio sample for the products queue.",
    category: "Electronics",
    price: 88,
    compareAtPrice: 110,
    stock: 132,
    status: "Published",
    lastUpdated: "Fictional day 9",
    imageOptionId: "orbit-blue",
  },
  {
    id: "FICT-PRD-010",
    name: "Fictional Ceramic Planter",
    sku: "FICT-PLT-010",
    description: "Fictional home accessory used to demonstrate stock values.",
    category: "Home & Living",
    price: 22,
    stock: 74,
    status: "Inactive",
    lastUpdated: "Fictional day 10",
    imageOptionId: "amber-preview",
  },
  {
    id: "FICT-PRD-011",
    name: "Fictional Holiday Gift Set",
    sku: "FICT-GFT-011",
    description: "Fictional seasonal bundle placeholder with no real contents.",
    category: "Seasonal Picks",
    price: 45,
    stock: 58,
    status: "Rejected",
    lastUpdated: "Fictional day 11",
    imageOptionId: "rose-preview",
  },
  {
    id: "FICT-PRD-012",
    name: "Fictional Daily Moisturiser",
    sku: "FICT-SKN-012",
    description: "Fictional skincare sample with no real formulation claims.",
    category: "Beauty",
    price: 18,
    stock: 210,
    status: "Approved",
    lastUpdated: "Fictional day 12",
    imageOptionId: "mint-preview",
  },
];

/**
 * FUNCTION: formatNumber
 *
 * PURPOSE:
 * Formats a fictional stock quantity with grouping separators.
 *
 * INPUT:
 * - value: number; the stock count to display.
 *
 * HOW IT WORKS:
 * 1. Creates an `en-US` `Intl.NumberFormat` with default numeric options.
 * 2. Formats the supplied value as a plain number.
 *
 * OUTPUT:
 * A grouped numeric string such as `1,648`.
 *
 * USED IN:
 * `ProductsListing` and `ProductDetailsView` display stock levels with it.
 *
 * IMPORTANT NOTES:
 * This helper only formats numbers; it does not validate or calculate stock.
 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

/**
 * FUNCTION: formatProductPrice
 *
 * PURPOSE:
 * Formats a fictional product price as US dollars with up to two decimals.
 *
 * INPUT:
 * - value: number; the price to display.
 *
 * HOW IT WORKS:
 * 1. Creates an `en-US` `Intl.NumberFormat` with currency style and USD.
 * 2. Allows up to two fractional digits and formats the value.
 *
 * OUTPUT:
 * A currency string such as `$30` or `$18.50`.
 *
 * USED IN:
 * Product listing and detail views use it for current and comparison prices.
 *
 * IMPORTANT NOTES:
 * USD is hard-coded to match the preview fixtures; no dynamic currency or
 * pricing logic is involved.
 */
export function formatProductPrice(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * FUNCTION: getProductImageOption
 *
 * PURPOSE:
 * Resolves a placeholder image definition for a product preview card.
 *
 * INPUT:
 * - optionId: ProductImageOptionId; the union-typed id stored on a product.
 *
 * HOW IT WORKS:
 * 1. Searches `PRODUCT_IMAGE_OPTIONS` for a matching `id`.
 * 2. Falls back to `FALLBACK_PRODUCT_IMAGE_OPTION` if no match is found.
 *
 * OUTPUT:
 * A readonly placeholder option containing `id`, `label`, `initials`, and a Tailwind
 * gradient `className`.
 *
 * USED IN:
 * `ProductImage` calls it to choose the displayed initials and gradient.
 *
 * IMPORTANT NOTES:
 * The fallback keeps the UI renderable for unexpected ids; it does not fetch a
 * real image or validate a backend reference.
 */
export function getProductImageOption(optionId: ProductImageOptionId) {
  // Finds the requested placeholder and falls back to the default preview option.
  return (
    PRODUCT_IMAGE_OPTIONS.find((option) => option.id === optionId) ??
    FALLBACK_PRODUCT_IMAGE_OPTION
  );
}
