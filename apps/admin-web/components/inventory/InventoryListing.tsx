"use client";

import { useId, useMemo, useState } from "react";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { FilterBar } from "@/components/admin/FilterBar";
import { Pagination } from "@/components/admin/Pagination";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState } from "@/components/admin/states";
import { PreviewBanner } from "@/components/admin/PreviewBanner";
import {
  INVENTORY_SAMPLE_ROWS,
  INVENTORY_VENDOR_OPTIONS,
  type InventoryRow,
} from "@/lib/admin/inventory-preview-data";

const pageSize = 4;

const sortOptions = [
  { value: "preview", label: "Preview order" },
  { value: "sku-asc", label: "SKU / Product Variant A–Z" },
  { value: "vendor-asc", label: "Vendor A–Z" },
] as const;

type SortValue = (typeof sortOptions)[number]["value"];

const controlClass = "admin-control h-10";

const secondaryActionClass =
  "inline-flex h-9 items-center justify-center rounded-lg border border-steel-200 bg-white px-3.5 text-[13px] font-medium text-ink-700 transition hover:border-steel-300 hover:text-ink-900";

const placeholderClass = "text-ink-500";

// Uses only the seven field labels derived from the approved logical ERD.
const columns: readonly DataTableColumn<InventoryRow>[] = [
  {
    id: "skuVariant",
    header: "SKU / Product Variant",
    // Displays the fictional SKU and sample variant label for this row.
    render: (row) => (
      <span className="font-medium text-ink-900">{row.skuVariant}</span>
    ),
  },
  {
    id: "vendor",
    header: "Vendor",
    // Displays the fictional vendor label used by this preview row.
    render: (row) => row.vendor,
  },
  {
    id: "warehouse",
    header: "Warehouse",
    // Shows a decision placeholder because warehouse scope is not approved.
    render: (row) => <span className={placeholderClass}>{row.warehouse}</span>,
  },
  {
    id: "onHand",
    header: "On Hand",
    // Shows a placeholder instead of inventing a stock quantity.
    render: (row) => <span className={placeholderClass}>{row.onHand}</span>,
  },
  {
    id: "reserved",
    header: "Reserved",
    // Shows a placeholder instead of inventing a reservation quantity.
    render: (row) => <span className={placeholderClass}>{row.reserved}</span>,
  },
  {
    id: "available",
    header: "Available",
    // Shows a placeholder instead of inventing an availability calculation.
    render: (row) => <span className={placeholderClass}>{row.available}</span>,
  },
  {
    id: "stockStatus",
    header: "Stock Status",
    // Uses a neutral badge because no inventory status names are approved.
    render: (row) => (
      <StatusBadge tone="neutral">{row.stockStatus}</StatusBadge>
    ),
  },
];

/**
 * FUNCTION: InventoryListing
 *
 * PURPOSE:
 * Renders the fictional, read-only inventory listing with local search,
 * vendor filtering, text sorting and pagination.
 *
 * INPUT:
 * None; all rows come from local preview fixtures.
 *
 * HOW IT WORKS:
 * 1. Keeps search, vendor, sort and page values in React state.
 * 2. Filters fictional rows by SKU/vendor text and selected vendor label.
 * 3. Sorts by text only because numeric stock values are placeholders.
 * 4. Paginates the matched rows and renders them in the shared DataTable.
 *
 * OUTPUT:
 * The Inventory Management preview screen.
 *
 * USED IN:
 * The `/preview/catalogue/inventory` Admin preview page.
 *
 * IMPORTANT NOTES:
 * This component performs no backend request, stock mutation, reservation,
 * threshold configuration or permission check.
 */
export function InventoryListing() {
  const id = useId();
  const [search, setSearch] = useState("");
  const [vendor, setVendor] = useState("all");
  const [sort, setSort] = useState<SortValue>("preview");
  const [page, setPage] = useState(1);

  // Recomputes matches and order whenever a local control changes.
  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    // Keeps fictional rows matching the text query and vendor label filter.
    const matches = INVENTORY_SAMPLE_ROWS.filter((row) => {
      const matchesQuery =
        !query ||
        row.skuVariant.toLowerCase().includes(query) ||
        row.vendor.toLowerCase().includes(query);
      const matchesVendor = vendor === "all" || row.vendor === vendor;
      return matchesQuery && matchesVendor;
    });

    // Copies matches before sorting so the fixture array is never mutated.
    return [...matches].sort((a, b) => {
      // Uses text comparison only because stock quantities are placeholders.
      if (sort === "sku-asc") return a.skuVariant.localeCompare(b.skuVariant);
      if (sort === "vendor-asc") {
        return (
          a.vendor.localeCompare(b.vendor) ||
          a.skuVariant.localeCompare(b.skuVariant)
        );
      }
      return 0;
    });
  }, [search, vendor, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const pageRows = filteredRows.slice(startIndex, startIndex + pageSize);
  const resultLabel = filteredRows.length
    ? `Showing ${startIndex + 1}–${startIndex + pageRows.length} of ${filteredRows.length} fictional inventory placeholders`
    : "No fictional inventory placeholders match the current filters";

  /**
   * FUNCTION: resetFilters
   *
   * PURPOSE:
   * Restores every local inventory preview control to its starting value.
   *
   * INPUT:
   * None.
   *
   * HOW IT WORKS:
   * Calls each state setter with its initial value.
   *
   * OUTPUT:
   * Returns void and triggers a local React re-render.
   *
   * USED IN:
   * The Reset button inside the inventory filter bar.
   *
   * IMPORTANT NOTES:
   * This only changes local UI state; no inventory record is modified.
   */
  function resetFilters() {
    setSearch("");
    setVendor("all");
    setSort("preview");
    setPage(1);
  }

  return (
    <div className="space-y-5">
      <PreviewBanner>
        <span>
          Warehouse, quantity and status values are placeholders, not approved
          inventory data.
        </span>
      </PreviewBanner>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="admin-eyebrow">Catalogue</p>
          <h1 id="inventory-heading" className="admin-page-title mt-1.5">
            Inventory Management
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            Read-only fictional preview. Search, filtering, sorting and
            pagination change local rows only; no stock values or workflow rules
            are approved here.
          </p>
        </div>
        <FictionalDataBadge label="PREVIEW ONLY / FICTIONAL DATA" />
      </header>

      <FilterBar
        heading="Inventory filters"
        headingId={`${id}-filters-heading`}
        description="All filters run against fictional placeholder rows only."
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
                // Updating the search term returns the table to page one.
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="SKU / Product Variant or vendor"
              className={controlClass}
            />
          </div>
          <div>
            <label htmlFor={`${id}-vendor`} className="admin-label">
              Vendor
            </label>
            <select
              id={`${id}-vendor`}
              value={vendor}
              onChange={(event) => {
                // Changing the fictional vendor filter resets pagination.
                setVendor(event.target.value);
                setPage(1);
              }}
              className={controlClass}
            >
              {/* Renders each fictional vendor filter option. */}
              {INVENTORY_VENDOR_OPTIONS.map((option) => (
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
            {/* Selecting a sort option changes only the local text order. */}
            <select
              id={`${id}-sort`}
              value={sort}
              onChange={(event) => setSort(event.target.value as SortValue)}
              className={controlClass}
            >
              {/* Renders each available local sort option. */}
              {sortOptions.map((option) => (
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

      <section
        aria-labelledby="inventory-table-heading"
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="inventory-table-heading"
            className="text-base font-semibold text-ink-900"
          >
            Fictional inventory placeholders
          </h2>
          <FictionalDataBadge label="DECISION REQUIRED VALUES" />
        </div>

        <div className="mt-4">
          {filteredRows.length ? (
            <DataTable
              caption="Fictional inventory management placeholder rows"
              columns={columns}
              rows={pageRows}
              getRowKey={(row) => row.id}
              scrollLabel="Fictional inventory table, horizontally scrollable"
            />
          ) : (
            <EmptyState
              title="No fictional inventory placeholders match these filters"
              description="Adjust the local search, vendor or sort controls."
            />
          )}
        </div>

        <p className="mt-3 text-xs leading-5 text-ink-500">
          On Hand, Reserved and Available use “—”. Warehouse and Stock Status
          use “Decision required” because those business values are unresolved.
        </p>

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
    </div>
  );
}
