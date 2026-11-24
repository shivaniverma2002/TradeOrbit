"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { catalogSource } from "@/lib/catalog/source";
import {
  buildQueryHref,
  emptyFilters,
  parseCatalogQuery,
  validatePriceRange
} from "@/lib/catalog/query";
import type {
  CatalogCategory,
  CatalogFilterKey,
  CatalogFilterOptions,
  CatalogQuery,
  CatalogResult,
  CatalogSort
} from "@/lib/catalog/types";

type CatalogState = {
  loading: boolean;
  category?: CatalogCategory;
  result?: CatalogResult;
  error?: string;
};

type PriceDraft = {
  min: string;
  max: string;
};

function parsePriceInput(value: string): { amount?: number; invalid: boolean } {
  const trimmed = value.trim();

  if (!trimmed) {
    return { invalid: false };
  }

  const amount = Number(trimmed);
  return Number.isFinite(amount) && amount >= 0 ? { amount, invalid: false } : { invalid: true };
}

export function useCatalog(slug: string) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const paramsKey = searchParams.toString();
  const demoError = searchParams.get("demoError") === "1";

  const query = useMemo(() => parseCatalogQuery(searchParams), [paramsKey]);
  const queryKey = buildQueryHref(pathname, query);
  const [state, setState] = useState<CatalogState>({ loading: true });
  const [announcement, setAnnouncement] = useState("");
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [priceDraft, setPriceDraft] = useState<PriceDraft>({ min: "", max: "" });

  const filterOptions: CatalogFilterOptions = useMemo(
    () => catalogSource.getFilterOptions(slug),
    [slug]
  );

  useEffect(() => {
    setPriceDraft({
      min: query.priceMin === undefined ? "" : String(query.priceMin),
      max: query.priceMax === undefined ? "" : String(query.priceMax)
    });
  }, [query.priceMin, query.priceMax]);

  useEffect(() => {
    let active = true;

    setState((current) => ({ ...current, loading: true, error: undefined }));
    setAnnouncement("Loading sample catalog results.");

    const timer = window.setTimeout(() => {
      try {
        if (demoError) {
          throw new Error("Mock catalog failure");
        }

        const category = catalogSource.getCategory(slug);

        if (!category) {
          if (active) {
            setState({ loading: false, category: undefined, result: undefined });
            setAnnouncement("The sample category could not be found.");
          }
          return;
        }

        const result = catalogSource.listProducts(slug, query);

        if (active) {
          setState({ loading: false, category, result });
          setAnnouncement(
            result.total === 0
              ? "No sample products match the current filters."
              : `Showing ${result.total} sample product${result.total === 1 ? "" : "s"}.`
          );
        }
      } catch {
        if (active) {
          setState({
            loading: false,
            error: "The sample catalog could not be loaded. Retry to load it again."
          });
          setAnnouncement("The sample catalog could not be loaded. Retry is available.");
        }
      }
    }, 220);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [slug, queryKey, demoError]);

  const navigate = useCallback(
    (next: CatalogQuery) => {
      router.push(buildQueryHref(pathname, next), { scroll: false });
    },
    [pathname, router]
  );

  const toggleFilter = useCallback(
    (key: CatalogFilterKey, value: string) => {
      const selected = query.filters[key];
      const nextValues = selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value];

      navigate({
        ...query,
        filters: { ...query.filters, [key]: nextValues },
        page: 1
      });
    },
    [navigate, query]
  );

  const clearFilters = useCallback(() => {
    setPriceDraft({ min: "", max: "" });
    navigate({
      ...query,
      filters: emptyFilters(),
      priceMin: undefined,
      priceMax: undefined,
      page: 1
    });
  }, [navigate, query]);

  const clearPriceRange = useCallback(() => {
    setPriceDraft({ min: "", max: "" });
    navigate({ ...query, priceMin: undefined, priceMax: undefined, page: 1 });
    setAnnouncement("Sample price range cleared.");
  }, [navigate, query]);

  const changeSort = useCallback(
    (sort: CatalogSort) => {
      navigate({ ...query, sort, page: 1 });
    },
    [navigate, query]
  );

  const changePage = useCallback(
    (page: number) => {
      navigate({ ...query, page });
    },
    [navigate, query]
  );

  const priceDraftValidation = useMemo(() => {
    const min = parsePriceInput(priceDraft.min);
    const max = parsePriceInput(priceDraft.max);

    if (min.invalid || max.invalid) {
      return "Enter non-negative sample prices only.";
    }

    return validatePriceRange({ ...query, priceMin: min.amount, priceMax: max.amount });
  }, [priceDraft.max, priceDraft.min, query]);

  const applyPriceRange = useCallback(() => {
    if (priceDraftValidation) {
      setAnnouncement(priceDraftValidation);
      return;
    }

    const min = parsePriceInput(priceDraft.min).amount;
    const max = parsePriceInput(priceDraft.max).amount;

    navigate({ ...query, priceMin: min, priceMax: max, page: 1 });
    setAnnouncement("Sample price range applied.");
  }, [navigate, priceDraft.max, priceDraft.min, priceDraftValidation, query]);

  const retry = useCallback(() => {
    const nextParams = new URLSearchParams(paramsKey);
    nextParams.delete("demoError");
    const nextSearch = nextParams.toString();

    router.replace(nextSearch ? `${pathname}?${nextSearch}` : pathname, { scroll: false });
  }, [paramsKey, pathname, router]);

  const toggleSaved = useCallback((slugToToggle: string, title: string) => {
    setSavedSlugs((current) => {
      const isSaved = current.includes(slugToToggle);
      setAnnouncement(
        isSaved ? `${title} removed from the sample wishlist.` : `${title} saved to the sample wishlist.`
      );
      return isSaved
        ? current.filter((item) => item !== slugToToggle)
        : [...current, slugToToggle];
    });
  }, []);

  const activeFilterCount = useMemo(() => {
    const filterCount = Object.values(query.filters).reduce((total, values) => total + values.length, 0);
    const priceCount = query.priceMin !== undefined || query.priceMax !== undefined ? 1 : 0;
    return filterCount + priceCount;
  }, [query]);

  return {
    announcement,
    changePage,
    changeSort,
    clearFilters,
    clearPriceRange,
    filterOptions,
    priceDraft,
    priceDraftValidation,
    query,
    savedSlugs,
    setPriceDraft,
    state,
    activeFilterCount,
    applyPriceRange,
    retry,
    toggleFilter,
    toggleSaved
  };
}
