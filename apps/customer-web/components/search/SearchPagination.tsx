import Link from "next/link";
import { buildSearchHref } from "@/lib/catalog/search";
import type { CatalogQuery } from "@/lib/catalog/types";

export type SearchPaginationProps = {
  term: string;
  query: CatalogQuery;
  currentPage: number;
  totalPages: number;
};

export default function SearchPagination({
  term,
  query,
  currentPage,
  totalPages
}: SearchPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav aria-label="Sample result pages" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {currentPage > 1 ? (
        <Link
          href={buildSearchHref(term, { ...query, page: currentPage - 1 })}
          className="inline-flex min-h-11 items-center rounded-xl border border-ink-950/10 bg-white px-4 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Previous
        </Link>
      ) : null}
      {pages.map((page) => (
        <Link
          key={page}
          href={buildSearchHref(term, { ...query, page })}
          aria-current={page === currentPage ? "page" : undefined}
          className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border px-3 text-sm font-semibold outline-none transition focus-visible:ring-4 focus-visible:ring-brand-100 ${
            page === currentPage
              ? "border-brand-600 bg-brand-600 text-white"
              : "border-ink-950/10 bg-white text-ink-700 hover:bg-surface-100"
          }`}
        >
          {page}
        </Link>
      ))}
      {currentPage < totalPages ? (
        <Link
          href={buildSearchHref(term, { ...query, page: currentPage + 1 })}
          className="inline-flex min-h-11 items-center rounded-xl border border-ink-950/10 bg-white px-4 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Next
        </Link>
      ) : null}
    </nav>
  );
}
