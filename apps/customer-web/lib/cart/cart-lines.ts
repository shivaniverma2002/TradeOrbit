import { defaultQuery } from "@/lib/catalog/query";
import { catalogSource } from "@/lib/catalog/source";
import type { CatalogPrice, CatalogProduct, CatalogVariant } from "@/lib/catalog/types";
import { cartLineKey, type CartLine } from "@/lib/customer-state";

export type ResolvedCartLine = {
  key: string;
  line: CartLine;
  product?: CatalogProduct;
  variant?: CatalogVariant;
  unitPrice?: CatalogPrice;
  lineTotal?: number;
  unavailable: boolean;
};

export type CartTotals = {
  itemCount: number;
  subtotal: CatalogPrice;
  availableLineCount: number;
};

const fallbackProduct = catalogSource.searchProducts("", {
  ...defaultQuery(),
  pageSize: 1
}).items[0];

const FALLBACK_PRICE: CatalogPrice = fallbackProduct?.price ?? {
  amount: 0,
  currency: "USD",
  locale: "en-US"
};

export function resolveCartLines(lines: CartLine[]): ResolvedCartLine[] {
  return lines.map((line) => {
    const product = catalogSource.getProduct(line.slug);
    const detail = catalogSource.getProductDetail(line.slug);
    const variant = detail?.variants.find((candidate) => candidate.id === line.variantId);
    const available = product !== undefined && variant !== undefined;
    const unitPrice = available
      ? { ...product.price, amount: product.price.amount + (variant?.priceAdjustment ?? 0) }
      : undefined;

    return {
      key: cartLineKey(line.slug, line.variantId),
      line,
      product,
      variant,
      unitPrice,
      lineTotal: unitPrice ? unitPrice.amount * line.quantity : undefined,
      unavailable: !available
    };
  });
}

export function calculateCartTotals(resolved: ResolvedCartLine[]): CartTotals {
  const pricedLines = resolved.filter(
    (line): line is ResolvedCartLine & { unitPrice: CatalogPrice; lineTotal: number } =>
      line.unitPrice !== undefined && line.lineTotal !== undefined
  );
  const priceProfile = pricedLines[0]?.unitPrice ?? FALLBACK_PRICE;

  return {
    itemCount: resolved.reduce((total, line) => total + line.line.quantity, 0),
    subtotal: {
      ...priceProfile,
      amount: pricedLines.reduce((total, line) => total + line.lineTotal, 0)
    },
    availableLineCount: pricedLines.length
  };
}
