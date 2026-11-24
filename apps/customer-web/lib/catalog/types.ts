export type CatalogAvailabilityTone = "available" | "limited" | "unavailable";

export type CatalogPrice = {
  amount: number;
  currency: string;
  locale: string;
};

export type CatalogRating = {
  average: number;
  reviewCount: number;
};

export type CatalogCategory = {
  id: string;
  slug: string;
  name: string;
  description: string;
};

export type CatalogProduct = {
  id: string;
  slug: string;
  title: string;
  categorySlug: string;
  category: string;
  subcategory: string;
  brand: string;
  vendor: string;
  price: CatalogPrice;
  originalPrice?: CatalogPrice;
  rating?: CatalogRating;
  availability: {
    label: string;
    tone: CatalogAvailabilityTone;
  };
  deliveryReturnNote: string;
  attributes: string[];
  deliveryOptions: string[];
  media?: {
    src: string;
    alt: string;
  };
  samplePopularity: number;
  sampleAddedAt: string;
};

export type CatalogFilterKey =
  | "category"
  | "brand"
  | "rating"
  | "availability"
  | "attributes"
  | "vendor"
  | "delivery";

export type CatalogFilters = Record<CatalogFilterKey, string[]>;

export type CatalogSort =
  | "relevance"
  | "price-asc"
  | "price-desc"
  | "popularity"
  | "newest"
  | "rating";

export type CatalogQuery = {
  filters: CatalogFilters;
  sort: CatalogSort;
  page: number;
  pageSize: number;
  priceMin?: number;
  priceMax?: number;
};

export type CatalogFilterOption = {
  value: string;
  label: string;
};

export type CatalogFilterOptions = Record<CatalogFilterKey, CatalogFilterOption[]>;

export type CatalogResult = {
  items: CatalogProduct[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export interface CatalogSource {
  listCategories(): CatalogCategory[];
  getCategory(slug: string): CatalogCategory | undefined;
  getProduct(slug: string): CatalogProduct | undefined;
  listProducts(categorySlug: string, query: CatalogQuery): CatalogResult;
  getFilterOptions(categorySlug: string): CatalogFilterOptions;
}
