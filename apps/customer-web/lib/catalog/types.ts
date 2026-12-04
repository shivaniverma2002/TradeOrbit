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
  image: string;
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

export type CatalogVariant = {
  id: string;
  label: string;
  priceAdjustment: number;
};

export type CatalogSpecification = {
  label: string;
  value: string;
};

export type CatalogReview = {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  verifiedPurchase: boolean;
};

export type CatalogProductDetail = {
  slug: string;
  description: string;
  gallery: { src: string; alt: string }[];
  variants: CatalogVariant[];
  specifications: CatalogSpecification[];
  vendorId: string;
  deliveryEstimate: string;
  returnPolicy: string;
  reviews: CatalogReview[];
  relatedProductIds: string[];
  frequentlyBoughtTogetherIds: string[];
};

export type CatalogBrand = {
  id: string;
  slug: string;
  name: string;
  description: string;
};

export type CatalogCampaign = {
  id: string;
  slug: string;
  eyebrow: string;
  title: string;
  description: string;
  terms: string;
};

export type CatalogVendor = {
  id: string;
  name: string;
  headline: string;
  description: string;
  ratingLabel: string;
  policySummary: string[];
  operatingHours: string;
  contactNote: string;
};

export interface CatalogSource {
  listCategories(): CatalogCategory[];
  getCategory(slug: string): CatalogCategory | undefined;
  getProduct(slug: string): CatalogProduct | undefined;
  listProducts(categorySlug: string, query: CatalogQuery): CatalogResult;
  getFilterOptions(categorySlug: string): CatalogFilterOptions;
  getProductDetail(slug: string): CatalogProductDetail | undefined;
  listBrands(): CatalogBrand[];
  getBrand(slug: string): CatalogBrand | undefined;
  listBrandProducts(slug: string): CatalogProduct[];
  listCampaigns(): CatalogCampaign[];
  getCampaign(slug: string): CatalogCampaign | undefined;
  listCampaignProducts(slug: string): CatalogProduct[];
  getVendor(id: string): CatalogVendor | undefined;
  listVendorProducts(id: string): CatalogProduct[];
  getRelatedProducts(slug: string): CatalogProduct[];
  getFrequentlyBoughtTogether(slug: string): CatalogProduct[];
  searchProducts(term: string, query: CatalogQuery): CatalogResult;
  suggestProducts(term: string, limit?: number): CatalogProduct[];
}
