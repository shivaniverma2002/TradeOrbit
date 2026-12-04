import { buildQuerySearchParams, paginate, queryCatalogProducts } from "./query";
import type { CatalogProduct, CatalogQuery, CatalogResult } from "./types";

function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function tokensFor(term: string): string[] {
  return normalize(term).split(" ").filter(Boolean);
}

function scoreProduct(product: CatalogProduct, tokens: string[]): number {
  if (tokens.length === 0) {
    return 1;
  }

  const title = normalize(product.title);
  const brand = normalize(product.brand);
  const category = normalize(`${product.category} ${product.subcategory}`);
  const attributes = normalize(product.attributes.join(" "));
  const vendor = normalize(product.vendor);

  return tokens.reduce((score, token) => {
    if (title.includes(token)) {
      return score + 8;
    }
    if (brand.includes(token)) {
      return score + 6;
    }
    if (category.includes(token)) {
      return score + 4;
    }
    if (attributes.includes(token)) {
      return score + 3;
    }
    if (vendor.includes(token)) {
      return score + 2;
    }
    return score;
  }, 0);
}

export function searchCatalogProducts(
  products: CatalogProduct[],
  term: string,
  query: CatalogQuery
): CatalogResult {
  const tokens = tokensFor(term);

  if (tokens.length === 0) {
    return queryCatalogProducts(products, query);
  }

  const matches = products
    .map((product) => ({ product, score: scoreProduct(product, tokens) }))
    .filter((match) => match.score > 0);

  if (query.sort !== "relevance") {
    return queryCatalogProducts(
      matches.map((match) => match.product),
      query
    );
  }

  const scoreBySlug = new Map(matches.map((match) => [match.product.slug, match.score]));
  const filtered = queryCatalogProducts(matches.map((match) => match.product), {
    ...query,
    page: 1,
    pageSize: Math.max(matches.length, 1),
    sort: "popularity"
  });
  const ordered = [...filtered.items].sort((a, b) => {
    const scoreDifference = (scoreBySlug.get(b.slug) ?? 0) - (scoreBySlug.get(a.slug) ?? 0);
    return scoreDifference === 0 ? a.title.localeCompare(b.title) : scoreDifference;
  });

  return paginate(ordered, query);
}

export function buildSearchHref(term: string, query: CatalogQuery): string {
  const params = buildQuerySearchParams(query);
  const trimmed = term.trim();

  if (trimmed) {
    params.set("q", trimmed);
  }

  const search = params.toString();
  return search ? `/search?${search}` : "/search";
}

export function suggestCatalogProducts(
  products: CatalogProduct[],
  term: string,
  limit = 5
): CatalogProduct[] {
  const tokens = tokensFor(term);

  if (tokens.length === 0) {
    return [];
  }

  return products
    .map((product) => ({ product, score: scoreProduct(product, tokens) }))
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score || a.product.title.localeCompare(b.product.title))
    .slice(0, limit)
    .map((match) => match.product);
}
