"use client";

import { useMemo, useState } from "react";
import { SelectField } from "@/components/common/SelectField";
import { TextField } from "@/components/common/TextField";
import { DataTable } from "@/components/portal/DataTable";
import type { DataTableColumn } from "@/components/portal/DataTable";
import { formatQuantityDelta, formatSampleUnits } from "@/lib/inventory-format";
import { useInventoryStore } from "@/lib/inventory-store";
import type {
  SampleAdjustmentType,
  StockMovement,
} from "@/lib/inventory-types";
import { stockAdjustmentTypeOptions } from "@/lib/inventory-validation";

const movementFilterOptions = [
  { value: "All", label: "All sample movements" },
  ...stockAdjustmentTypeOptions,
];

function adjustmentModeLabel(
  mode: StockMovement["adjustmentMode"],
): string | null {
  if (mode === "signed-delta") {
    return "Signed delta";
  }

  if (mode === "target-quantity") {
    return "Target quantity";
  }

  return null;
}

export function InventoryMovementTable({
  itemId,
}: Readonly<{ itemId?: string }>) {
  const { snapshot } = useInventoryStore();
  const [query, setQuery] = useState("");
  const [movementType, setMovementType] = useState<
    "All" | SampleAdjustmentType
  >("All");

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return snapshot.movements.filter((movement) => {
      const matchesItem = !itemId || movement.itemId === itemId;
      const matchesType =
        movementType === "All" || movement.movementType === movementType;
      const haystack =
        `${movement.variantLabel} ${movement.variantSku} ${movement.movementType} ${
          adjustmentModeLabel(movement.adjustmentMode) ?? ""
        } ${movement.reason}`.toLowerCase();
      return matchesItem && matchesType && haystack.includes(needle);
    });
  }, [itemId, movementType, query, snapshot.movements]);

  const columns: DataTableColumn<StockMovement>[] = [
    {
      key: "time",
      header: "Sample time",
      cell: (movement) => (
        <span className="text-xs text-ink-500">{movement.occurredAtLabel}</span>
      ),
    },
    {
      key: "variant",
      header: "Sample variant",
      cell: (movement) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink-950">{movement.variantLabel}</p>
          <p className="mt-1 font-mono text-xs text-ink-500">
            {movement.variantSku}
          </p>
        </div>
      ),
    },
    {
      key: "type",
      header: "Movement",
      cell: (movement) => {
        const modeLabel = adjustmentModeLabel(movement.adjustmentMode);

        return (
          <div className="min-w-0">
            <span className="font-semibold text-ink-800">
              {movement.movementType}
            </span>
            {modeLabel ? (
              <p className="mt-1 text-xs text-ink-500">{modeLabel}</p>
            ) : null}
          </div>
        );
      },
    },
    {
      key: "delta",
      header: "Delta",
      cell: (movement) => (
        <span
          className={
            movement.quantityDelta >= 0
              ? "font-semibold text-emerald-800"
              : "font-semibold text-rose-800"
          }
        >
          {formatQuantityDelta(movement.quantityDelta)}
        </span>
      ),
    },
    {
      key: "result",
      header: "Resulting stock",
      cell: (movement) => (
        <span className="text-ink-800">
          {formatSampleUnits(movement.resultingSampleOnHand)}
        </span>
      ),
    },
    {
      key: "reason",
      header: "Reason",
      cell: (movement) => (
        <span className="text-xs text-ink-700">{movement.reason}</span>
      ),
    },
    {
      key: "actor",
      header: "Actor",
      cell: (movement) => (
        <span className="text-xs text-ink-500">{movement.actorLabel}</span>
      ),
    },
  ];

  return (
    <section
      aria-labelledby={
        itemId
          ? `variant-movements-title-${itemId}`
          : "inventory-movements-title"
      }
      className="min-w-0 space-y-5"
    >
      <div>
        <h2
          id={
            itemId
              ? `variant-movements-title-${itemId}`
              : "inventory-movements-title"
          }
          className="text-lg font-semibold text-ink-950"
        >
          Sample movement history
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink-500">
          Sample-only record list. Every successful local adjustment appends
          exactly one row.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <TextField
          id={itemId ? `movement-search-${itemId}` : "movement-search"}
          label="Search sample movements"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Variant, SKU or reason"
          hint="Local search only."
        />
        <SelectField
          id={itemId ? `movement-type-${itemId}` : "movement-type-filter"}
          label="Movement type"
          value={movementType}
          onChange={(event) =>
            setMovementType(event.target.value as "All" | SampleAdjustmentType)
          }
          options={movementFilterOptions}
        />
      </div>

      <DataTable
        caption="Sample inventory movement history"
        columns={columns}
        rows={rows}
        rowKey={(movement) => movement.id}
        emptyMessage="No sample movements match these local filters."
      />
      <p className="text-xs leading-5 text-ink-500">
        This list is not an audit log. It clears when the page is reloaded.
      </p>
    </section>
  );
}
