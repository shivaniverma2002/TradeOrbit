import type { ReactNode } from "react";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  caption: string;
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  emptyMessage: string;
}

export function DataTable<T>({ caption, columns, rows, rowKey, emptyMessage }: DataTableProps<T>) {
  return (
    <div className="max-w-full overflow-x-auto rounded-[1.5rem] border border-ink-950/5 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-surface-200 text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-surface-50 text-xs uppercase tracking-[0.12em] text-ink-500">
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className={`px-5 py-4 font-bold ${column.className ?? ""}`}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-200">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-5 py-10 text-center text-ink-500">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)} className="text-ink-700">
                {columns.map((column) => (
                  <td key={column.key} className={`px-5 py-4 align-middle ${column.className ?? ""}`}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
