"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { FilterBar } from "@/components/admin/FilterBar";
import { Pagination } from "@/components/admin/Pagination";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/admin/states";
import { PreviewBanner } from "@/components/admin/PreviewBanner";
import { ProductImage } from "@/components/products/ProductImage";
import { useProductPreview } from "@/components/products/ProductPreviewContext";
import {
  countPreviewProductsForCategory,
  type Category,
} from "@/lib/admin/category-preview-data";
import { useCategoryPreview } from "./CategoryPreviewContext";

type CategoryRow = Category &
  Readonly<{
    productCount: number;
  }>;

const pageSize = 4;

const sortOptions = [
  { value: "recent", label: "Preview order (newest first)" },
  { value: "name-asc", label: "Name A–Z" },
  { value: "name-desc", label: "Name Z–A" },
  { value: "products-desc", label: "Product count high to low" },
  { value: "products-asc", label: "Product count low to high" },
] as const;

const associationOptions = [
  { value: "all", label: "All categories" },
  { value: "with-products", label: "With preview products" },
  { value: "without-products", label: "Without preview products" },
] as const;

const stateOptions = [
  { value: "data", label: "Fictional data" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
  { value: "error", label: "Error" },
] as const;

type PreviewState = (typeof stateOptions)[number]["value"];

const controlClass = "admin-control h-10";

const primaryActionClass =
  "inline-flex h-9 items-center justify-center rounded-lg border border-brand-600 bg-brand-600 px-3.5 text-[13px] font-semibold text-white transition hover:bg-brand-700";

const secondaryActionClass =
  "inline-flex h-9 items-center justify-center rounded-lg border border-steel-200 bg-white px-3.5 text-[13px] font-medium text-ink-700 transition hover:border-steel-300 hover:text-ink-900";

const textActionClass = "font-medium text-brand-700 hover:text-brand-900";

/**
 * FUNCTION: columns[0].render (category name cell)
 *
 * PURPOSE:
 * Renders a category name as a link into the fictional category details view.
 *
 * INPUT:
 * - row: CategoryRow — the category represented by the current table row.
 *
 * HOW IT WORKS:
 * 1. Builds the preview details URL from the row's local `id` using next/link.
 * 2. Displays `row.name` with hover styling in the table cell.
 *
 * OUTPUT:
 * A linked category name element for DataTable to render.
 *
 * USED IN:
 * The "Category" column of this listing; clicking it carries the selected category to its detail view.
 *
 * IMPORTANT NOTES:
 * Client component; the target route is preview-only and does not query a backend record.
 */

// columns[1].render (image): Renders the local placeholder tile for the row's selected image option.
// columns[2].render (slug): Displays the row's slug as plain text in the table cell.
// columns[3].render (description): Displays the row's fictional description text in the table cell.
// columns[4].render (products): Labels the precomputed count as fictional products rather than a real total.

/**
 * FUNCTION: columns[5].render (row actions cell)
 *
 * PURPOSE:
 * Provides direct navigation to the selected category's detail and edit views.
 *
 * INPUT:
 * - row: CategoryRow — the category represented by the current table row.
 *
 * HOW IT WORKS:
 * 1. Creates a "View" link to `/preview/catalogue/categories/${row.id}`.
 * 2. Creates an "Edit" link to `/preview/catalogue/categories/${row.id}/edit`.
 * 3. Wraps both links in a flex container that wraps on narrow screens.
 *
 * OUTPUT:
 * A cell containing two preview navigation links.
 *
 * USED IN:
 * The "Actions" column of this listing; the id in each URL is how the selected category reaches detail/edit views.
 *
 * IMPORTANT NOTES:
 * Both destinations are preview routes backed by in-memory state; no edit request is sent here.
 */

/**
 * FUNCTION: CategoriesListing
 *
 * PURPOSE:
 * Renders the fictional category management screen, including search, association
 * filtering, sorting, preview state specimens, a paginated table and navigation
 * to add, detail and edit views.
 *
 * INPUT:
 * None — the component takes no props and reads categories and products from preview contexts.
 *
 * HOW IT WORKS:
 * 1. Uses `useId` for stable control/label ids and reads `categories` from the category preview context and `products` from the product preview context.
 * 2. Keeps local state for the search text, association filter, sort key, preview state specimen and current page.
 * 3. Derives display rows by counting preview products per category.
 * 4. Filters those rows by a trimmed, lowercased query across name, slug and description, then by product association.
 * 5. Copies the matches before sorting so context data is never mutated; "recent" keeps the original context order.
 * 6. Computes the page count, clamps the current page, slices the visible rows and builds the result label.
 * 7. Renders filter controls, state specimens (data/loading/empty/error), the DataTable, and clamped pagination controls.
 *
 * OUTPUT:
 * The full category listing UI built from local in-memory preview data.
 *
 * USED IN:
 * The `/preview/catalogue/categories` page; its row links are how users open a selected category's detail or edit view.
 *
 * IMPORTANT NOTES:
 * Client component. All search, filter, sort and pagination work happens on fictional in-memory rows only; no backend request or persistence occurs.
 */

/**
 * FUNCTION: rows (useMemo callback)
 *
 * PURPOSE:
 * Combines each context category with a fictional product count for table display.
 *
 * INPUT:
 * None — values are captured from `categories` and `products`.
 *
 * HOW IT WORKS:
 * 1. Maps over the categories from the preview context.
 * 2. Spreads each category into a new row object and calls `countPreviewProductsForCategory` with its name and the preview products.
 * 3. Returns a new readonly array of `CategoryRow` values.
 *
 * OUTPUT:
 * A readonly list of rows containing all category fields plus `productCount`.
 *
 * USED IN:
 * The `filteredCategories` memo and, ultimately, the DataTable rows shown in this listing.
 *
 * IMPORTANT NOTES:
 * Counts are derived from in-memory product preview data across all preview statuses; the original category objects are not mutated.
 */

// rows useMemo's categories.map callback: Creates one augmented row per category without changing the context data.

/**
 * FUNCTION: filteredCategories (useMemo callback)
 *
 * PURPOSE:
 * Applies the active search, product-association filter and sort order to the display rows.
 *
 * INPUT:
 * None — uses `rows`, `search`, `association` and `sort` from the component's local state.
 *
 * HOW IT WORKS:
 * 1. Normalizes the search text with `trim().toLowerCase()`.
 * 2. Filters rows so a match has either an empty query or the query inside name, slug or description, plus a matching association criterion.
 * 3. Copies the matches with `[...matches]` so sorting cannot mutate the memoized `rows` array.
 * 4. Sorts by name (ascending/descending), product count (high/low), or leaves the original preview order unchanged for "recent".
 *
 * OUTPUT:
 * A readonly-style array of filtered and sorted category rows ready for pagination.
 *
 * USED IN:
 * The total page calculation, result label, empty check and the `pageRows` slice rendered by DataTable.
 *
 * IMPORTANT NOTES:
 * Filtering and sorting are local-only; "recent" means the order supplied by the preview context, not a backend timestamp query.
 */

/**
 * FUNCTION: rows.filter callback
 *
 * PURPOSE:
 * Decides whether a category row satisfies both the text query and the association filter.
 *
 * INPUT:
 * - row: CategoryRow — the candidate row from `rows`.
 *
 * HOW IT WORKS:
 * 1. Treats an empty query as a match, otherwise checks name, slug and description with `includes(query)`.
 * 2. Treats "all" as an association match, otherwise checks whether `productCount` is greater than zero or exactly zero.
 * 3. Returns the logical AND of the two criteria.
 *
 * OUTPUT:
 * `true` when the row should remain visible, otherwise `false`.
 *
 * USED IN:
 * The `filteredCategories` memo as its filtering predicate.
 *
 * IMPORTANT NOTES:
 * Uses fictional rows and precomputed in-memory counts; no database filter is involved.
 */

/**
 * FUNCTION: matches sort callback
 *
 * PURPOSE:
 * Orders the filtered rows according to the selected sort option.
 *
 * INPUT:
 * - a: CategoryRow — first row being compared.
 * - b: CategoryRow — second row being compared.
 *
 * HOW IT WORKS:
 * 1. Uses `localeCompare` for name-ascending and name-descending choices.
 * 2. Subtracts product counts for count-descending and count-ascending choices.
 * 3. Returns 0 for the default "recent" case, preserving the existing preview order.
 *
 * OUTPUT:
 * A negative, zero or positive number describing the comparison result.
 *
 * USED IN:
 * `Array.prototype.sort` inside the `filteredCategories` memo.
 *
 * IMPORTANT NOTES:
 * Sorting happens on a copied array, so the context-provided categories are never reordered in place.
 */

/**
 * FUNCTION: resetFilters
 *
 * PURPOSE:
 * Restores every local listing control to its initial value.
 *
 * INPUT:
 * None — it closes over the state setters from this component.
 *
 * HOW IT WORKS:
 * 1. Clears the search text and resets the association filter to "all".
 * 2. Resets sorting to "recent" and the state specimen to "data".
 * 3. Returns pagination to page one.
 *
 * OUTPUT:
 * Nothing; it updates five pieces of local state.
 *
 * USED IN:
 * The click handler of the "Reset" button in the filter bar.
 *
 * IMPORTANT NOTES:
 * Only local UI state is reset; no preview context data or backend record is changed.
 */

// Search input onChange: Stores the typed query and returns to the first page for the new result set.
// Association select onChange: Changes the association filter and restarts pagination at page one.
// associationOptions.map: Builds one option per association choice from the local options array.
// Sort select onChange: Updates the sort key; existing matches are re-sorted by the filteredCategories memo.
// sortOptions.map: Builds one selectable sort option from the local sort choices.
// Preview-state select onChange: Switches the displayed specimen without touching the underlying category rows.
// stateOptions.map: Builds one option for each preview state specimen.
// DataTable getRowKey: Gives DataTable a stable key for each row from the category id.
// Pagination onPrevious: Moves back one page but never below the first page.
// Pagination onNext: Moves forward one page but never past the computed last page.

const columns: readonly DataTableColumn<CategoryRow>[] = [
  {
    id: "name",
    header: "Category",
    className: "min-w-[10rem]",
    render: (row) => (
      <Link
        href={`/preview/catalogue/categories/${row.id}`}
        className="font-medium text-ink-900 hover:text-brand-700"
      >
        {row.name}
      </Link>
    ),
  },
  {
    id: "image",
    header: "Image",
    // Renders the local image tile chosen by this category's option id.
    render: (row) => (
      <ProductImage optionId={row.imageOptionId} label={row.name} />
    ),
  },
  // Returns the raw slug text used by the preview table.
  { id: "slug", header: "Slug", render: (row) => row.slug },
  {
    id: "description",
    header: "Description",
    className: "max-w-[18rem]",
    // Returns the description text, constrained by the column width class.
    render: (row) => row.description,
  },
  {
    id: "products",
    header: "Preview products",
    // Builds the fictional product count label for this category.
    render: (row) => `${row.productCount} fictional products`,
  },
  {
    id: "actions",
    header: "Actions",
    // Renders local detail and edit links for the row.
    render: (row) => (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Link
          href={`/preview/catalogue/categories/${row.id}`}
          className={textActionClass}
        >
          View
        </Link>
        <Link
          href={`/preview/catalogue/categories/${row.id}/edit`}
          className={textActionClass}
        >
          Edit
        </Link>
      </div>
    ),
  },
];

// Owns local search, association, sort, preview-state and page state.
export function CategoriesListing() {
  const id = useId();
  const { categories } = useCategoryPreview();
  const { products } = useProductPreview();
  const [search, setSearch] = useState("");
  const [association, setAssociation] = useState("all");
  const [sort, setSort] = useState<string>("recent");
  const [previewState, setPreviewState] = useState<PreviewState>("data");
  const [page, setPage] = useState(1);

  // Derives table rows with a fictional product count per category.
  const rows = useMemo<readonly CategoryRow[]>(
    () =>
      // Enriches each category with the count from preview product state.
      categories.map((category) => ({
        ...category,
        productCount: countPreviewProductsForCategory(category.name, products),
      })),
    [categories, products],
  );

  // Recomputes matching and ordered rows when a filter changes.
  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();
    // Keeps rows matching the text query and selected product association.
    const matches = rows.filter((row) => {
      const matchesQuery =
        !query ||
        row.name.toLowerCase().includes(query) ||
        row.slug.toLowerCase().includes(query) ||
        row.description.toLowerCase().includes(query);
      const matchesAssociation =
        association === "all" ||
        (association === "with-products" && row.productCount > 0) ||
        (association === "without-products" && row.productCount === 0);
      return matchesQuery && matchesAssociation;
    });

    // Orders matches by name or product count from the sort control.
    return [...matches].sort((a, b) => {
      switch (sort) {
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "name-desc":
          return b.name.localeCompare(a.name);
        case "products-desc":
          return b.productCount - a.productCount;
        case "products-asc":
          return a.productCount - b.productCount;
        default:
          return 0;
      }
    });
  }, [rows, search, association, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCategories.length / pageSize),
  );
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const pageRows = filteredCategories.slice(startIndex, startIndex + pageSize);
  const resultLabel = filteredCategories.length
    ? `Showing ${startIndex + 1}–${startIndex + pageRows.length} of ${filteredCategories.length} fictional categories`
    : "No fictional categories match the current filters";

  // Restores every local control to its starting value.
  function resetFilters() {
    setSearch("");
    setAssociation("all");
    setSort("recent");
    setPreviewState("data");
    setPage(1);
  }

  return (
    <div className="space-y-5">
      <PreviewBanner />

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="admin-eyebrow">Catalogue</p>
          <h1 id="categories-heading" className="admin-page-title mt-1.5">
            Categories
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            Fictional category management preview. Search, filters, sorting and
            edits change local in-memory state only. Product counts come from
            the admin product preview across all preview statuses.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <FictionalDataBadge label="ALL VALUES FICTIONAL" />
          <Link
            href="/preview/catalogue/categories/new"
            className={primaryActionClass}
          >
            Add fictional category
          </Link>
        </div>
      </header>

      <FilterBar
        heading="Category filters"
        headingId={`${id}-filters-heading`}
        description="All filters run against fictional in-memory rows only."
      >
        <div className="grid w-full gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <label htmlFor={`${id}-search`} className="admin-label">
              Search
            </label>
            <input
              id={`${id}-search`}
              type="search"
              value={search}
              onChange={(event) => {
                // Updating the search term returns the table to page one.
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Name, slug or description"
              className={controlClass}
            />
          </div>
          <div>
            <label htmlFor={`${id}-association`} className="admin-label">
              Product association
            </label>
            <select
              id={`${id}-association`}
              value={association}
              onChange={(event) => {
                // Changing the association filter resets pagination.
                setAssociation(event.target.value);
                setPage(1);
              }}
              className={controlClass}
            >
              {/* Renders each product-association filter option. */}
              {associationOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-sort`} className="admin-label">
              Sort
            </label>
            {/* Selecting a sort option updates the local sort key. */}
            <select
              id={`${id}-sort`}
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className={controlClass}
            >
              {/* Renders each available sort option label. */}
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-state`} className="admin-label">
              Preview state
            </label>
            {/* Preview state switches between data, loading, error and empty specimens. */}
            <select
              id={`${id}-state`}
              value={previewState}
              onChange={(event) =>
                setPreviewState(event.target.value as PreviewState)
              }
              className={controlClass}
            >
              {/* Renders each preview-state option label. */}
              {stateOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={resetFilters}
            className={secondaryActionClass}
          >
            Reset
          </button>
        </div>
      </FilterBar>

      {previewState === "loading" ? (
        <LoadingState label="Loading fictional category rows" />
      ) : previewState === "error" ? (
        <ErrorState
          title="Fictional category list could not be rendered"
          description="This is a local state specimen. No request failed and no category changed."
        />
      ) : previewState === "empty" ? (
        <EmptyState
          title="No fictional categories are displayed"
          description="This specimen shows the empty layout without querying a backend."
        />
      ) : (
        <section
          aria-labelledby="category-table-heading"
          className="admin-card p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="category-table-heading"
              className="text-base font-semibold text-ink-900"
            >
              Category queue
            </h2>
            <FictionalDataBadge label="FICTIONAL ROWS" />
          </div>
          <div className="mt-4">
            {filteredCategories.length ? (
              // Uses the category id as the stable React row key.
              <DataTable
                caption="Fictional category management rows"
                columns={columns}
                rows={pageRows}
                getRowKey={(row) => row.id}
                scrollLabel="Fictional categories table, horizontally scrollable"
              />
            ) : (
              <EmptyState
                title="No fictional categories match these filters"
                description="Adjust the local search, association or sort controls."
              />
            )}
          </div>
          <div className="mt-4">
            {/* Previous page never goes below one. */}
            {/* Next page never exceeds the computed total. */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPrevious={() => setPage(Math.max(1, currentPage - 1))}
              onNext={() => setPage(Math.min(totalPages, currentPage + 1))}
              resultLabel={resultLabel}
            />
          </div>
        </section>
      )}
    </div>
  );
}
