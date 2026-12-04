import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/catalog/Breadcrumbs";
import ProductGrid from "@/components/catalog/ProductGrid";
import Container from "@/components/common/Container";
import InlineFeedback from "@/components/common/InlineFeedback";
import SectionHeading from "@/components/common/SectionHeading";
import CustomerShell from "@/components/layout/CustomerShell";
import SearchFilters from "@/components/search/SearchFilters";
import SearchForm from "@/components/search/SearchForm";
import SearchPagination from "@/components/search/SearchPagination";
import SearchToolbar from "@/components/search/SearchToolbar";
import { parseCatalogQuery, validatePriceRange } from "@/lib/catalog/query";
import { buildSearchHref } from "@/lib/catalog/search";
import { catalogSource } from "@/lib/catalog/source";

export const metadata: Metadata = {
  title: "Search Sample Products | TradeOrbit",
  description: "Search and filter the isolated TradeOrbit demonstration catalog.",
  robots: { index: false, follow: false }
};

type SearchPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const queryParams = {
    get(name: string) {
      const value = params[name];
      return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
    },
    getAll(name: string) {
      const value = params[name];
      if (Array.isArray(value)) {
        return value;
      }
      return value === undefined ? [] : [value];
    }
  };
  const term = queryParams.get("q")?.trim() ?? "";
  const query = parseCatalogQuery(queryParams);
  const priceError = validatePriceRange(query);
  const filterOptions = catalogSource.getFilterOptions("");
  const result = catalogSource.searchProducts(term, query);
  const suggestions = term ? catalogSource.suggestProducts(term, 3) : [];

  return (
    <CustomerShell>
      <Container>
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Search" }]} />
        <section className="pb-10">
          <SectionHeading
            as="h1"
            eyebrow="Demo catalog"
            title="Search sample products"
            description="Search, filter and sort within isolated mock data. Results do not reflect live inventory or pricing."
            badge="Demo data"
          />
          <div className="mt-8 max-w-4xl">
            <SearchForm initialTerm={term} query={query} />
          </div>
        </section>

        {priceError ? (
          <div className="mb-6 max-w-4xl">
            <InlineFeedback tone="error">{priceError}</InlineFeedback>
          </div>
        ) : null}

        <div className="grid gap-8 pb-16 lg:grid-cols-[16rem_1fr] lg:items-start">
          <SearchFilters term={term} query={query} options={filterOptions} />
          <div>
            <SearchToolbar term={term} query={query} total={result.total} />
            <div className="mt-6">
              {priceError ? null : result.items.length === 0 ? (
                <div className="rounded-[1.5rem] border border-ink-950/5 bg-white p-8 text-center shadow-sm">
                  <h3 className="text-lg font-semibold text-ink-950">No sample products matched</h3>
                  <p className="mt-3 text-sm leading-6 text-ink-500">
                    Try a broader term, clear sample filters, or choose one of the suggestions below.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link
                      href={buildSearchHref("", { ...query, page: 1 })}
                      className="inline-flex min-h-11 items-center rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
                    >
                      Clear sample search
                    </Link>
                    <Link
                      href="/categories/electronics"
                      className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
                    >
                      Browse a sample category
                    </Link>
                  </div>
                  {suggestions.length > 0 ? (
                    <div className="mt-8 text-left">
                      <p className="text-xs font-semibold uppercase tracking-widest text-ink-500">
                        Closest sample matches
                      </p>
                      <ul className="mt-3 grid gap-2 sm:grid-cols-3">
                        {suggestions.map((product) => (
                          <li key={product.id}>
                            <Link
                              href={`/products/${product.slug}`}
                              className="block rounded-2xl border border-ink-950/5 bg-surface-50 p-3 text-sm font-medium text-ink-800 outline-none transition hover:border-brand-200 hover:text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
                            >
                              {product.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              ) : (
                <ProductGrid products={result.items} loading={false} />
              )}
            </div>
            <SearchPagination
              term={term}
              query={query}
              currentPage={result.page}
              totalPages={result.totalPages}
            />
          </div>
        </div>
      </Container>
    </CustomerShell>
  );
}
