import { mockCategories, mockProducts } from "./mock-data";
import { AVAILABILITY_FILTER_VALUES, queryProducts, RATING_FILTER_VALUES } from "./query";
import type {
  CatalogCategory,
  CatalogFilterOption,
  CatalogFilterOptions,
  CatalogProduct,
  CatalogQuery,
  CatalogResult,
  CatalogSource
} from "./types";

const availabilityLabels: Record<(typeof AVAILABILITY_FILTER_VALUES)[number], string> = {
  available: "In stock",
  limited: "Limited stock",
  unavailable: "Out of stock"
};

const ratingLabels: Record<(typeof RATING_FILTER_VALUES)[number], string> = {
  "4.5": "4.5 and up",
  "4": "4.0 and up",
  "3": "3.0 and up"
};

function uniqueSorted(values: string[]): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

function option(value: string, label = value): CatalogFilterOption {
  return { value, label };
}

export const mockCatalogSource: CatalogSource = {
  listCategories(): CatalogCategory[] {
    return mockCategories;
  },

  getCategory(slug: string): CatalogCategory | undefined {
    return mockCategories.find((category) => category.slug === slug);
  },

  getProduct(slug: string): CatalogProduct | undefined {
    return mockProducts.find((product) => product.slug === slug);
  },

  listProducts(categorySlug: string, query: CatalogQuery): CatalogResult {
    return queryProducts(mockProducts, categorySlug, query);
  },

  getFilterOptions(categorySlug: string): CatalogFilterOptions {
    const products = mockProducts.filter((product) => product.categorySlug === categorySlug);

    return {
      category: uniqueSorted(products.map((product) => product.subcategory)).map((value) => option(value)),
      brand: uniqueSorted(products.map((product) => product.brand)).map((value) => option(value)),
      rating: RATING_FILTER_VALUES.map((value) => option(value, ratingLabels[value])),
      availability: AVAILABILITY_FILTER_VALUES.map((value) =>
        option(value, availabilityLabels[value])
      ),
      attributes: uniqueSorted(products.flatMap((product) => product.attributes)).map((value) =>
        option(value)
      ),
      vendor: uniqueSorted(products.map((product) => product.vendor)).map((value) => option(value)),
      delivery: uniqueSorted(products.flatMap((product) => product.deliveryOptions)).map((value) =>
        option(value, `${value} (illustrative)`)
      )
    };
  }
};
