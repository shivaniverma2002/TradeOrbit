"use client";

import { useCallback, useState } from "react";
import Container from "@/components/common/Container";
import ActiveFilterChips from "./ActiveFilterChips";
import Breadcrumbs from "./Breadcrumbs";
import CatalogToolbar from "./CatalogToolbar";
import CategoryHero from "./CategoryHero";
import FilterDrawer from "./FilterDrawer";
import FilterPanel from "./FilterPanel";
import FilterSidebar from "./FilterSidebar";
import Pagination from "./Pagination";
import ProductGrid from "./ProductGrid";
import {
  CatalogSkeleton,
  CategoryNavigationLinks,
  InvalidCategoryState,
  MessageState
} from "./CatalogStates";
import { catalogSource } from "@/lib/catalog/source";
import { useCatalog } from "@/lib/catalog/use-catalog";

export type CategoryCatalogClientProps = {
  slug: string;
};

export default function CategoryCatalogClient({ slug }: CategoryCatalogClientProps) {
  const catalog = useCatalog(slug);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);

  const categories = catalogSource.listCategories();

  const filterPanel = (
    <FilterPanel
      idPrefix="catalog"
      options={catalog.filterOptions}
      query={catalog.query}
      priceDraft={catalog.priceDraft}
      priceValidation={catalog.priceDraftValidation}
      activeFilterCount={catalog.activeFilterCount}
      onToggleFilter={catalog.toggleFilter}
      onChangePriceDraft={catalog.setPriceDraft}
      onApplyPrice={catalog.applyPriceRange}
      onClearFilters={catalog.clearFilters}
    />
  );

  if (catalog.state.loading && !catalog.state.result) {
    return <CatalogSkeleton />;
  }

  if (catalog.state.error) {
    return (
      <Container className="py-10">
        <MessageState
          title="Sample catalog unavailable"
          description={catalog.state.error}
          actionLabel="Retry sample catalog"
          onAction={catalog.retry}
        />
        <p role="status" aria-live="polite" className="sr-only">
          {catalog.announcement}
        </p>
      </Container>
    );
  }

  if (!catalog.state.category) {
    return (
      <Container className="py-10">
        <InvalidCategoryState />
        <CategoryNavigationLinks />
        <p role="status" aria-live="polite" className="sr-only">
          {catalog.announcement}
        </p>
      </Container>
    );
  }

  const result = catalog.state.result;
  const hasActiveFilters = catalog.activeFilterCount > 0;

  return (
    <>
      <p role="status" aria-live="polite" className="sr-only">
        {catalog.announcement}
      </p>

      <Container className="pt-5">
        <div className="rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-900">
          Sample catalog preview. Prices, ratings, availability, delivery notes and inventory are
          illustrative only and do not come from a live backend.
        </div>
      </Container>

      <Container>
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: catalog.state.category.name }
          ]}
        />
      </Container>

      <CategoryHero category={catalog.state.category} categories={categories} />

      <Container className="pb-16">
        {result && result.total === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2rem] border border-ink-950/5 bg-white p-6 shadow-sm">
            <div>
              <h2 className="text-xl font-semibold text-ink-950">
                {hasActiveFilters ? "No sample products match these filters" : "This sample category is empty"}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-ink-500">
                {hasActiveFilters
                  ? "Remove a filter, clear all filters, or try a different sample category."
                  : catalog.state.category.description}
              </p>
            </div>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={catalog.clearFilters}
                className="min-h-11 rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
              >
                Clear all filters
              </button>
            ) : null}
            <CategoryNavigationLinks />
          </div>
        ) : (
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
            <FilterSidebar
              idPrefix="desktop"
              options={catalog.filterOptions}
              query={catalog.query}
              priceDraft={catalog.priceDraft}
              priceValidation={catalog.priceDraftValidation}
              activeFilterCount={catalog.activeFilterCount}
              onToggleFilter={catalog.toggleFilter}
              onChangePriceDraft={catalog.setPriceDraft}
              onApplyPrice={catalog.applyPriceRange}
              onClearFilters={catalog.clearFilters}
            />

            <div className="min-w-0 flex-1">
              <CatalogToolbar
                query={catalog.query}
                total={result?.total}
                loading={catalog.state.loading}
                activeFilterCount={catalog.activeFilterCount}
                onOpenFilters={openDrawer}
                onChangeSort={catalog.changeSort}
              />

              <ActiveFilterChips
                query={catalog.query}
                options={catalog.filterOptions}
                onRemoveFilter={catalog.toggleFilter}
                onClearPrice={catalog.clearPriceRange}
                onClearAll={catalog.clearFilters}
              />

              <ProductGrid
                products={result?.items ?? []}
                savedSlugs={catalog.savedSlugs}
                loading={catalog.state.loading}
                onToggleSaved={catalog.toggleSaved}
              />

              <Pagination
                page={result?.page ?? 1}
                totalPages={result?.totalPages ?? 1}
                disabled={catalog.state.loading}
                onChange={catalog.changePage}
              />
            </div>
          </div>
        )}
      </Container>

      <FilterDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        activeFilterCount={catalog.activeFilterCount}
      >
        {filterPanel}
      </FilterDrawer>
    </>
  );
}
