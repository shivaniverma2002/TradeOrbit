"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useState, type FormEvent } from "react";
import { buildSearchHref } from "@/lib/catalog/search";
import { catalogSource } from "@/lib/catalog/source";
import type { CatalogQuery } from "@/lib/catalog/types";

export type SearchFormProps = {
  initialTerm: string;
  query: CatalogQuery;
};

export default function SearchForm({ initialTerm, query }: SearchFormProps) {
  const router = useRouter();
  const suggestionsId = useId();
  const [term, setTerm] = useState(initialTerm);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestions = useMemo(
    () => (term.trim() ? catalogSource.suggestProducts(term, 5) : []),
    [term]
  );

  useEffect(() => {
    setTerm(initialTerm);
    setShowSuggestions(false);
  }, [initialTerm]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowSuggestions(false);
    router.push(buildSearchHref(term, { ...query, page: 1 }));
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setShowSuggestions(false);
        }
      }}
    >
      <label htmlFor="search-term" className="text-sm font-semibold text-ink-950">
        Search sample products
      </label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          id="search-term"
          type="search"
          value={term}
          onChange={(event) => {
            setTerm(event.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          autoComplete="off"
          aria-expanded={showSuggestions && suggestions.length > 0}
          aria-controls={suggestionsId}
          aria-autocomplete="list"
          placeholder="Try headphones, lamp, skincare"
          className="min-h-12 w-full rounded-2xl border border-ink-950/10 bg-white px-4 text-sm text-ink-900 outline-none transition placeholder:text-ink-500/70 focus-visible:ring-4 focus-visible:ring-brand-100"
        />
        <button
          type="submit"
          className="min-h-12 rounded-2xl bg-brand-600 px-6 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Search demo catalog
        </button>
      </div>

      {showSuggestions && suggestions.length > 0 ? (
        <div
          id={suggestionsId}
          className="absolute left-0 right-0 top-full z-20 mt-2 rounded-2xl border border-ink-950/10 bg-white p-2 shadow-panel sm:right-auto sm:w-[32rem]"
        >
          <p className="px-3 py-2 text-xs font-semibold uppercase tracking-widest text-ink-500">
            Sample suggestions
          </p>
          <ul>
            {suggestions.map((product) => (
              <li key={product.id}>
                <Link
                  href={`/products/${product.slug}`}
                  onClick={() => setShowSuggestions(false)}
                  className="block rounded-xl px-3 py-2 text-sm text-ink-700 outline-none transition hover:bg-brand-50 hover:text-brand-800 focus-visible:bg-brand-50"
                >
                  {product.title}
                  <span className="ml-2 text-xs text-ink-500">{product.brand} · sample</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </form>
  );
}
