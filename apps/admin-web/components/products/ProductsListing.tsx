"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { FilterBar } from "@/components/admin/FilterBar";
import { Pagination } from "@/components/admin/Pagination";
import { PreviewBanner } from "@/components/admin/PreviewBanner";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/admin/states";
import { useProductPreview } from "./ProductPreviewContext";
import { ProductImage } from "./ProductImage";
import {
  formatNumber,
  formatProductPrice,
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
  type Product,
} from "@/lib/admin/product-preview-data";

const pageSize = 6;

const sortOptions = [
  { value: "recent", label: "Recently added preview" },
  { value: "name-asc", label: "Name A–Z" },
  { value: "name-desc", label: "Name Z–A" },
  { value: "price-asc", label: "Price low to high" },
  { value: "price-desc", label: "Price high to low" },
  { value: "stock-asc", label: "Stock low to high" },
] as const;

const stateOptions = [
  { value: "data", label: "Fictional data" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
  { value: "error", label: "Error" },
] as const;

/**
 * PreviewState is a narrow string union derived from `stateOptions`, so the local UI-state selector
 * can only request the documented data, loading, empty, or error specimens.
 */
type PreviewState = (typeof stateOptions)[number]["value"];

const controlClass = "admin-control h-10";

const primaryActionClass =
  "inline-flex h-9 items-center justify-center rounded-lg border border-brand-600 bg-brand-600 px-3.5 text-[13px] font-semibold text-white transition hover:bg-brand-700";

const secondaryActionClass =
  "inline-flex h-9 items-center justify-center rounded-lg border border-steel-200 bg-white px-3.5 text-[13px] font-medium text-ink-700 transition hover:border-steel-300 hover:text-ink-900";

const textActionClass = "font-medium text-brand-700 hover:text-brand-900";

/**
 * FUNCTION: columns
 *
 * PURPOSE:
 * Declares the table columns used by the fictional product queue.
 *
 * INPUT:
 * - None
 *
 * HOW IT WORKS:
 * 1. The image column renders each row's local fictional image option as a placeholder tile.
 * 2. The product column links the product name to its local details view for inspection.
 * 3. The SKU column displays the fictional identifier as plain row text.
 * 4. The category column displays the row's fictional category label as plain text.
 * 5. The price column formats the stored number as a fictional display price.
 * 6. The stock column formats the stored fictional unit count for display.
 * 7. The status column presents the preview-only status label in a badge.
 * 8. The updated column shows the local preview timestamp label for the row.
 * 9. The actions column provides view/edit navigation for a row; there is no checkbox selection state.
 *
 * OUTPUT:
 * A readonly `DataTableColumn<Product>[]` for `DataTable`.
 *
 * USED IN:
 * The `DataTable` rendered by `ProductsListing`.
 *
 * IMPORTANT NOTES:
 * - All cell renderers read only local preview data.
 * - Navigation uses `/preview/catalogue/products` routes.
 *
 * FUNCTION: ProductsListing
 *
 * PURPOSE:
 * Renders the fictional product queue with local search, category/status filters, sorting, pagination, and state specimens.
 *
 * INPUT:
 * - None
 *
 * HOW IT WORKS:
 * 1. Reads `products` from `useProductPreview()` and generates stable filter IDs with `useId()`.
 * 2. Stores `search`, `category`, `status`, `sort`, `previewState`, and `page` in local state.
 * 3. Derives `filteredProducts` with `useMemo`: search matches name, SKU, or category; category/status
 *    apply exact matches; the comparator orders by recent ID, name, price, or stock.
 * 4. Computes `totalPages`, clamps `currentPage`, slices `pageRows`, and builds the result label.
 * 5. Resets every control and returns to page 1 in `resetFilters`.
 * 6. Renders `FilterBar` controls; search and category/status changes also reset the page to 1.
 * 7. Renders either a loading, error, or empty specimen or the `DataTable` for the current page.
 * 8. Uses product-name links and action links for details/edit navigation; there is no separate selection state.
 * 9. Wires `Pagination` callbacks that clamp previous/next navigation to valid pages.
 *
 * OUTPUT:
 * A client-rendered product management page driven entirely by fictional in-memory rows.
 *
 * USED IN:
 * The `/preview/catalogue/products` route renders this listing.
 *
 * IMPORTANT NOTES:
 * - Client component with local UI state only.
 * - Search, filters, sorting, and pagination operate on preview data in this browser tab.
 * - Preview state options demonstrate loading/empty/error layouts without any failed request or backend query.
 * - No checkbox selection or bulk action is implemented; navigation is the only row-level interaction.
 *
 * FUNCTION: filteredProducts useMemo callback
 *
 * PURPOSE:
 * Applies the current search, category, and status filters, then sorts the matching fictional rows.
 *
 * INPUT:
 * - None; values are read from the component's local state and preview `products`.
 *
 * HOW IT WORKS:
 * 1. Normalizes `search` with `trim()` and `toLowerCase()`.
 * 2. Keeps a product when the query is empty or appears in its name, SKU, or category.
 * 3. Applies exact category and status matches, treating `"all"` as no constraint.
 * 4. Copies the filtered rows with spread so sorting does not mutate preview state.
 * 5. Sorts by the selected option: name ascending/descending, price ascending/descending,
 *    stock ascending, or descending ID as the recently-added default.
 * 6. Recomputes only when `products`, `search`, `category`, `status`, or `sort` changes.
 *
 * OUTPUT:
 * A new readonly-ordered `Product[]` ready for pagination and table rendering.
 *
 * USED IN:
 * `totalPages`, `currentPage`, `pageRows`, `resultLabel`, and the `DataTable` rows.
 *
 * IMPORTANT NOTES:
 * - All operations are local JavaScript array work on fictional data.
 * - `localeCompare` handles text sorting; numeric sorts subtract values.
 * - Keeps rows matching normalized search text plus the selected category and status values.
 *
 * FUNCTION: row sort comparator
 *
 * PURPOSE:
 * Orders filtered fictional rows according to the selected sort option.
 *
 * INPUT:
 * - a: Product; the left row being compared.
 * - b: Product; the right row being compared.
 *
 * HOW IT WORKS:
 * 1. Uses `localeCompare` for ascending or descending product names.
 * 2. Uses numeric subtraction for ascending or descending prices.
 * 3. Uses numeric subtraction for ascending stock.
 * 4. Falls back to descending ID comparison for the "recent" label and any unknown value.
 *
 * OUTPUT:
 * A negative, zero, or positive number suitable for `Array.prototype.sort`.
 *
 * USED IN:
 * The sorted array consumed by pagination and the table.
 *
 * IMPORTANT NOTES:
 * - Sorting operates on a copied array, so the shared preview state is not mutated.
 * - "Recently added" is represented by descending local IDs, not a backend timestamp.
 *
 * FUNCTION: resetFilters
 *
 * PURPOSE:
 * Restores every local listing control to its initial state.
 *
 * INPUT:
 * - None
 *
 * HOW IT WORKS:
 * 1. Clears the search string.
 * 2. Resets category and status to `"all"`.
 * 3. Resets sorting to `"recent"` and preview state to `"data"`.
 * 4. Returns pagination to page 1.
 *
 * OUTPUT:
 * `void`; React re-renders the unfiltered first page.
 *
 * USED IN:
 * The Reset button in `FilterBar`.
 *
 * IMPORTANT NOTES:
 * - Only local UI state is reset; the shared product list is unchanged.
 * - Resetting `previewState` returns from a specimen layout to the normal data view.
 *
 * JSX CONTROL NOTES:
 * - Typing updates the local search term and returns the table to page 1.
 * - Changing category filters local rows and resets pagination to page 1.
 * - Each fictional category becomes a filter option.
 * - Changing status filters local rows and resets pagination to page 1.
 * - Each fictional status label becomes a filter option.
 * - Changing sort reorders the filtered local rows without changing page number.
 * - Each labeled sort value maps to a branch in the comparator.
 * - Choosing a specimen switches the local layout without changing product data.
 * - Each state specimen becomes a selectable preview layout option.
 * - Uses each product ID as the stable row key for the table.
 * - Previous-page callback clamps navigation at page 1.
 * - Next-page callback clamps navigation at the last available page.
 */
const columns: readonly DataTableColumn<Product>[] = [
  {
    id: "image",
    header: "Image",
    // Renders each row's local fictional image option as a placeholder tile.
    render: (row) => (
      <ProductImage optionId={row.imageOptionId} label={row.name} />
    ),
  },
  {
    id: "name",
    header: "Product",
    className: "min-w-[12rem]",
    render: (row) => (
      <Link
        href={`/preview/catalogue/products/${row.id}`}
        className="font-medium text-ink-900 hover:text-brand-700"
      >
        {row.name}
      </Link>
    ),
  },
  // Displays the fictional SKU as plain row text.
  { id: "sku", header: "SKU", render: (row) => row.sku },
  // Displays the row's fictional category label as plain text.
  { id: "category", header: "Category", render: (row) => row.category },
  {
    id: "price",
    header: "Price (fictional)",
    // Formats the stored number as a fictional display price.
    render: (row) => formatProductPrice(row.price),
  },
  {
    id: "stock",
    header: "Stock",
    // Formats the stored fictional unit count for display.
    render: (row) => formatNumber(row.stock),
  },
  {
    id: "status",
    header: "Status",
    // Presents the preview-only status label in a badge.
    render: (row) => <StatusBadge>{row.status} (fictional)</StatusBadge>,
  },
  // Shows the local preview timestamp label for the row.
  { id: "updated", header: "Last updated", render: (row) => row.lastUpdated },
  {
    id: "actions",
    header: "Actions",
    // Provides view/edit navigation for a row; there is no checkbox selection state.
    render: (row) => (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Link
          href={`/preview/catalogue/products/${row.id}`}
          className={textActionClass}
        >
          View
        </Link>
        <Link
          href={`/preview/catalogue/products/${row.id}/edit`}
          className={textActionClass}
        >
          Edit
        </Link>
      </div>
    ),
  },
];

// Renders the fictional queue with local search, filters, sorting, pagination, and specimens.
export function ProductsListing() {
  const id = useId();
  const { products } = useProductPreview();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<string>("recent");
  const [previewState, setPreviewState] = useState<PreviewState>("data");
  const [page, setPage] = useState(1);

  const filteredProducts = useMemo(() => {
    // Recomputes only when products, search, category, status, or sort changes.
    const query = search.trim().toLowerCase();
    const rows = products.filter((product) => {
      // Keeps rows matching normalized search text plus the selected category and status.
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      const matchesCategory =
        category === "all" || product.category === category;
      const matchesStatus = status === "all" || product.status === status;
      return matchesQuery && matchesCategory && matchesStatus;
    });

    return [...rows].sort((a, b) => {
      // Orders the copied rows without mutating shared preview state.
      switch (sort) {
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "name-desc":
          return b.name.localeCompare(a.name);
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "stock-asc":
          return a.stock - b.stock;
        default:
          return b.id.localeCompare(a.id);
      }
    });
  }, [products, search, category, status, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const pageRows = filteredProducts.slice(startIndex, startIndex + pageSize);
  const resultLabel = filteredProducts.length
    ? `Showing ${startIndex + 1}–${startIndex + pageRows.length} of ${filteredProducts.length} fictional products`
    : "No fictional products match the current filters";

  // Restores every local control to its initial state and returns to page 1.
  function resetFilters() {
    setSearch("");
    setCategory("all");
    setStatus("all");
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
          <h1 id="products-heading" className="admin-page-title mt-1.5">
            Products
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            Fictional product management preview. Search, filters, sorting and
            edits change local in-memory state only.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <FictionalDataBadge label="ALL VALUES FICTIONAL" />
          <Link
            href="/preview/catalogue/products/new"
            className={primaryActionClass}
          >
            Add fictional product
          </Link>
        </div>
      </header>

      <FilterBar
        heading="Product filters"
        headingId={`${id}-filters-heading`}
        description="All filters run against fictional in-memory rows only."
      >
        <div className="grid w-full gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <div>
            <label htmlFor={`${id}-search`} className="admin-label">
              Search
            </label>
            <input
              id={`${id}-search`}
              type="search"
              value={search}
              onChange={(event) => {
                // Updates local search text and returns the table to page 1.
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Name, SKU or category"
              className={controlClass}
            />
          </div>
          <div>
            <label htmlFor={`${id}-category`} className="admin-label">
              Category
            </label>
            <select
              id={`${id}-category`}
              value={category}
              onChange={(event) => {
                // Filters local rows by category and resets pagination to page 1.
                setCategory(event.target.value);
                setPage(1);
              }}
              className={controlClass}
            >
              <option value="all">All categories</option>
              {/* Renders each fictional category as a filter option. */}
              {PRODUCT_CATEGORIES.map((option) => (
                <option key={option} value={option}>
                  {option} (fictional)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-status`} className="admin-label">
              Status
            </label>
            <select
              id={`${id}-status`}
              value={status}
              onChange={(event) => {
                // Filters local rows by status and resets pagination to page 1.
                setStatus(event.target.value);
                setPage(1);
              }}
              className={controlClass}
            >
              <option value="all">All statuses</option>
              {/* Renders each fictional status label as a filter option. */}
              {PRODUCT_STATUSES.map((option) => (
                <option key={option} value={option}>
                  {option} (fictional)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-sort`} className="admin-label">
              Sort
            </label>
            <select
              id={`${id}-sort`}
              value={sort}
              onChange={(event) =>
                // Reorders filtered rows without changing the current page.
                setSort(event.target.value)
              }
              className={controlClass}
            >
              {/* Renders each labeled sort value as a selectable option. */}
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
            <select
              id={`${id}-state`}
              value={previewState}
              onChange={(event) =>
                // Switches the local layout specimen without changing product data.
                setPreviewState(event.target.value as PreviewState)
              }
              className={controlClass}
            >
              {/* Renders each state specimen as a selectable preview layout option. */}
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
        <LoadingState label="Loading fictional product rows" />
      ) : previewState === "error" ? (
        <ErrorState
          title="Fictional product list could not be rendered"
          description="This is a local state specimen. No request failed and no product changed."
        />
      ) : previewState === "empty" ? (
        <EmptyState
          title="No fictional products are displayed"
          description="This specimen shows the empty layout without querying a backend."
        />
      ) : (
        <section
          aria-labelledby="product-table-heading"
          className="admin-card p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="product-table-heading"
              className="text-base font-semibold text-ink-900"
            >
              Product queue
            </h2>
            <FictionalDataBadge label="FICTIONAL ROWS" />
          </div>
          <div className="mt-4">
            {filteredProducts.length ? (
              <DataTable
                caption="Fictional product management rows"
                columns={columns}
                rows={pageRows}
                getRowKey={(row) =>
                  // Uses each product ID as the stable table row key.
                  row.id
                }
                scrollLabel="Fictional products table, horizontally scrollable"
              />
            ) : (
              <EmptyState
                title="No fictional products match these filters"
                description="Adjust the local search, category, status or sort controls."
              />
            )}
          </div>
          <div className="mt-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPrevious={() =>
                // Clamps previous navigation at page 1.
                setPage(Math.max(1, currentPage - 1))
              }
              onNext={() =>
                // Clamps next navigation at the last available page.
                setPage(Math.min(totalPages, currentPage + 1))
              }
              resultLabel={resultLabel}
            />
          </div>
        </section>
      )}
    </div>
  );
}
