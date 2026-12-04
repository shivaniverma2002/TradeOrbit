"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DataTable, type DataTableColumn } from "@/components/portal/DataTable";
import { StatusPill } from "@/components/portal/StatusPill";
import { useVendorStore } from "@/lib/vendor-store";
import type { PortalProduct, ProductStatus } from "@/lib/vendor-types";
import { ProductFilters } from "./ProductFilters";
import { ProductStatusSummary } from "./ProductStatusSummary";

export function ProductTable() {
  const { snapshot } = useVendorStore();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ProductStatus | "All">("All");

  const rows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return snapshot.products.filter((product) => {
      const matchesStatus = status === "All" || product.status === status;
      const matchesQuery =
        !normalizedQuery ||
        product.title.toLowerCase().includes(normalizedQuery) ||
        product.sku.toLowerCase().includes(normalizedQuery);

      return matchesStatus && matchesQuery;
    });
  }, [query, snapshot.products, status]);

  const columns: DataTableColumn<PortalProduct>[] = [
    {
      key: "product",
      header: "Sample product",
      cell: (product) => (
        <div>
          <p className="font-semibold text-ink-900">{product.title}</p>
          <p className="mt-1 text-xs text-ink-500">{product.sku}</p>
        </div>
      )
    },
    {
      key: "category",
      header: "Sample category",
      cell: (product) => <span className="text-ink-700">{product.category}</span>
    },
    {
      key: "status",
      header: "Status",
      cell: (product) => <StatusPill status={product.status} tone={product.statusTone} />
    },
    {
      key: "price",
      header: "Price label",
      cell: (product) => <span className="text-ink-700">{product.priceLabel}</span>
    },
    {
      key: "stock",
      header: "Stock label",
      cell: (product) => <span className="text-ink-700">{product.stockLabel}</span>
    },
    {
      key: "updated",
      header: "Updated",
      cell: (product) => <span className="text-ink-500">{product.updatedAtLabel}</span>
    },
    {
      key: "actions",
      header: "Action",
      cell: (product) => (
        <Link href={`/products/${product.id}`} className="font-semibold text-brand-700 transition hover:text-brand-900">
          View sample
        </Link>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <ProductStatusSummary activeStatus={status} onSelectStatus={setStatus} />
      <ProductFilters
        query={query}
        status={status}
        onQueryChange={setQuery}
        onStatusChange={setStatus}
        onClear={() => {
          setQuery("");
          setStatus("All");
        }}
      />
      <DataTable
        caption="Sample vendor product listings with status and price labels"
        columns={columns}
        rows={rows}
        rowKey={(product) => product.id}
        emptyMessage="No sample listings match these filters. Clear the filters to see the sample catalogue."
      />
      <p className="text-xs leading-5 text-ink-500">
        Showing {rows.length} sample listings. Pagination, moderation, publish actions and duplicate checks are not connected in this preview.
      </p>
    </div>
  );
}
