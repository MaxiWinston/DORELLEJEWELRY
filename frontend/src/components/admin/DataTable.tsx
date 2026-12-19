"use client";

import { ReactNode, useId } from "react";

export interface Column<T> {
  header: string;
  render: (row: T) => ReactNode;
}

export function DataTable<T>({
  caption,
  rows,
  columns,
  keyExtractor,
  emptyText = "No records found.",
}: {
  caption: string;
  rows: T[];
  columns: Column<T>[];
  keyExtractor: (row: T) => string | number;
  emptyText?: string;
}) {
  const captionId = useId();

  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby={captionId}
      className="table-wrapper rounded-2xl border border-neutral-200 bg-white shadow-sm"
    >
      <table className="w-full min-w-[640px] text-left text-sm">
        <caption id={captionId} className="sr-only">
          {caption}
        </caption>
        <thead className="bg-neutral-100 text-[11px] uppercase tracking-[0.16em] text-black">
          <tr>
            {columns.map((col, idx) => (
              <th key={idx} scope="col" className="border-b border-neutral-200 px-4 py-3 font-medium">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-neutral-500">
                {emptyText}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={keyExtractor(row)} className="transition-colors hover:bg-neutral-50">
                {columns.map((col, idx) => (
                  <td key={idx} className="px-4 py-3.5 align-middle text-black">
                    {col.render(row)}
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
