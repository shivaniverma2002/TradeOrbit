import type { ReactNode } from "react";

// Generic column contract: each column knows how to render a cell for a row of type T.
export type DataTableColumn<T> = Readonly<{
  id: string;
  header: string;
  render: (item: T) => ReactNode;
  className?: string;
}>;

/**
 * FUNCTION: DataTable
 *
 * PURPOSE:
 * Renders a reusable, accessible, horizontally scrollable data table for admin preview lists.
 *
 * INPUT:
 * - columns: readonly DataTableColumn<T>[] - column definitions with header and cell renderer.
 * - rows: readonly T[] - row data items to display.
 * - getRowKey: (row: T) => string - stable key extractor for each row.
 * - caption?: string - optional screen-reader-only table caption.
 * - scrollLabel?: string - optional accessible label for the horizontal scroll region.
 *
 * HOW IT WORKS:
 * 1. Wraps the table in an overflow container; when `scrollLabel` exists, it becomes a focusable region.
 * 2. Renders an optional visually hidden `<caption>` for screen readers.
 * 3. Maps columns to `<th>` header cells.
 * 4. Maps rows to `<tr>` elements, using `getRowKey` for React keys.
 * 5. For each row, maps columns again and calls `column.render(row)` to produce cell content.
 *
 * OUTPUT:
 * Returns a table JSX structure with generic typed rows and columns.
 *
 * USED IN:
 * Used by admin preview listings and detail tables that need consistent tabular presentation.
 *
 * IMPORTANT NOTES:
 * - Generic `<T>` keeps row typing explicit at call sites.
 * - `tabIndex` and region labeling improve keyboard access for horizontal scrolling.
 * - This component renders provided data only; it performs no authorization or data validation.
 */
export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  caption,
  scrollLabel,
}: Readonly<{
  columns: readonly DataTableColumn<T>[];
  rows: readonly T[];
  getRowKey: (row: T) => string;
  caption?: string;
  scrollLabel?: string;
}>) {
  return (
    <div
      className="w-full overflow-x-auto rounded-lg border border-steel-200"
      role={scrollLabel ? "region" : undefined}
      aria-label={scrollLabel}
      tabIndex={scrollLabel ? 0 : undefined}
    >
      <table className="w-full min-w-[700px] border-collapse text-left text-[13px] text-ink-900">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="bg-steel-50 text-xs font-semibold text-ink-500">
          <tr>
            {/* Renders one header cell per configured column. */}
            {columns.map((column) => (
              <th
                key={column.id}
                scope="col"
                className="whitespace-nowrap border-b border-steel-200 px-3 py-2.5 font-semibold first:pl-4 last:pr-4"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {/* Renders one table row for each data item. */}
          {rows.map((row) => (
            <tr
              key={getRowKey(row)}
              className="border-b border-steel-100 transition hover:bg-steel-50/60 last:border-b-0"
            >
              {/* Renders each column cell by delegating to the column render function. */}
              {columns.map((column) => (
                <td
                  key={column.id}
                  className={`px-3 py-3 align-top first:pl-4 last:pr-4 ${column.className ?? ""}`}
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
