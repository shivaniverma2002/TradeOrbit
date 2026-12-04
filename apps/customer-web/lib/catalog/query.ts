import type {
  CatalogFilterKey,
  CatalogFilters,
  CatalogProduct,
  CatalogQuery,
  CatalogResult,
  CatalogSort
} from "./types";

export const DEFAULT_PAGE_SIZE = 9;
export const RATING_FILTER_VALUES = ["4.5", "4", "3"] as const;
export const AVAILABILITY_FILTER_VALUES = ["available", "limited", "unavailable"] as const;

const FILTER_KEYS: CatalogFilterKey[] = [
  "category",
  "brand",
  "rating",
  "availability",
  "attributes",
  "vendor",
  "delivery"
];

const SORT_VALUES: CatalogSort[] = [
  "relevance",
  "price-asc",
  "price-desc",
  "popularity",
  "newest",
  "rating"
];

type QueryParams = {
  get(name: string): string | null;
  getAll(name: string): string[];
};

export function emptyFilters(): CatalogFilters {
  return {
    category: [],
    brand: [],
    rating: [],
    availability: [],
    attributes: [],
    vendor: [],
    delivery: []
  };
}

export function defaultQuery(): CatalogQuery {
  return {
    filters: emptyFilters(),
    sort: "relevance",
    page: 1,
    pageSize: DEFAULT_PAGE_SIZE
  };
}

function parsePositiveInteger(value: string | null, fallback: number): number {
  if (!value) {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function parseNonNegativeNumber(value: string | null): number | undefined {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function parseSort(value: string | null): CatalogSort {
  return SORT_VALUES.find((sort) => sort === value) ?? "relevance";
}

function unique(values: string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

export function parseCatalogQuery(params: QueryParams): CatalogQuery {
  const filters = emptyFilters();

  for (const key of FILTER_KEYS) {
    filters[key] = unique(params.getAll(`filter[${key}]`));
  }

  filters.rating = filters.rating.filter((value) =>
    (RATING_FILTER_VALUES as readonly string[]).includes(value)
  );
  filters.availability = filters.availability.filter((value) =>
    (AVAILABILITY_FILTER_VALUES as readonly string[]).includes(value)
  );

  return {
    filters,
    sort: parseSort(params.get("sort")),
    page: parsePositiveInteger(params.get("page"), 1),
    pageSize: parsePositiveInteger(params.get("pageSize"), DEFAULT_PAGE_SIZE),
    priceMin: parseNonNegativeNumber(params.get("priceMin")),
    priceMax: parseNonNegativeNumber(params.get("priceMax"))
  };
}

export function buildQuerySearchParams(query: CatalogQuery): URLSearchParams {
  const params = new URLSearchParams();

  for (const key of FILTER_KEYS) {
    for (const value of query.filters[key]) {
      params.append(`filter[${key}]`, value);
    }
  }

  if (query.priceMin !== undefined) {
    params.set("priceMin", String(query.priceMin));
  }

  if (query.priceMax !== undefined) {
    params.set("priceMax", String(query.priceMax));
  }

  if (query.sort !== "relevance") {
    params.set("sort", query.sort);
  }

  if (query.page > 1) {
    params.set("page", String(query.page));
  }

  if (query.pageSize !== DEFAULT_PAGE_SIZE) {
    params.set("pageSize", String(query.pageSize));
  }

  return params;
}

export function buildQueryHref(pathname: string, query: CatalogQuery): string {
  const search = buildQuerySearchParams(query).toString();
  return search ? `${pathname}?${search}` : pathname;
}

export function validatePriceRange(query: CatalogQuery): string | undefined {
  if (query.priceMin !== undefined && query.priceMax !== undefined && query.priceMin > query.priceMax) {
    return "Minimum sample price cannot be greater than maximum sample price.";
  }

  return undefined;
}

function matchesValues(values: string[], selected: string[]): boolean {
  return selected.length === 0 || selected.some((value) => values.includes(value));
}

function matchesRating(product: CatalogProduct, selected: string[]): boolean {
  if (selected.length === 0) {
    return true;
  }

  const rating = product.rating?.average;
  if (rating === undefined) {
    return false;
  }

  return selected.some((value) => rating >= Number(value));
}

function compareProducts(a: CatalogProduct, b: CatalogProduct, sort: CatalogSort): number {
  let result = 0;

  switch (sort) {
    case "price-asc":
      result = a.price.amount - b.price.amount;
      break;
    case "price-desc":
      result = b.price.amount - a.price.amount;
      break;
    case "popularity":
      result = b.samplePopularity - a.samplePopularity;
      break;
    case "newest":
      result = Date.parse(b.sampleAddedAt) - Date.parse(a.sampleAddedAt);
      break;
    case "rating":
      result = (b.rating?.average ?? -1) - (a.rating?.average ?? -1);
      break;
    case "relevance":
    default:
      result = b.samplePopularity - a.samplePopularity;
      break;
  }

  return result === 0 ? a.title.localeCompare(b.title) : result;
}

export function paginate(products: CatalogProduct[], query: CatalogQuery): CatalogResult {
  const total = products.length;
  const totalPages = Math.max(1, Math.ceil(total / query.pageSize));
  const page = Math.min(Math.max(1, query.page), totalPages);
  const start = (page - 1) * query.pageSize;

  return {
    items: products.slice(start, start + query.pageSize),
    page,
    pageSize: query.pageSize,
    total,
    totalPages
  };
}

export function sortProducts(products: CatalogProduct[], sort: CatalogSort): CatalogProduct[] {
  return [...products].sort((a, b) => compareProducts(a, b, sort));
}

export function queryCatalogProducts(
  products: CatalogProduct[],
  query: CatalogQuery
): CatalogResult {
  const filtered = products
    .filter((product) =>
      query.priceMin === undefined || product.price.amount >= query.priceMin
        ? query.priceMax === undefined || product.price.amount <= query.priceMax
        : false
    )
    .filter((product) => matchesValues([product.subcategory], query.filters.category))
    .filter((product) => matchesValues([product.brand], query.filters.brand))
    .filter((product) => matchesRating(product, query.filters.rating))
    .filter((product) => matchesValues([product.availability.tone], query.filters.availability))
    .filter((product) => matchesValues(product.attributes, query.filters.attributes))
    .filter((product) => matchesValues([product.vendor], query.filters.vendor))
    .filter((product) => matchesValues(product.deliveryOptions, query.filters.delivery));

  return paginate(sortProducts(filtered, query.sort), query);
}

export function queryProducts(
  products: CatalogProduct[],
  categorySlug: string,
  query: CatalogQuery
): CatalogResult {
  return queryCatalogProducts(
    products.filter((product) => product.categorySlug === categorySlug),
    query
  );
}
