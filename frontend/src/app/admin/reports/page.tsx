"use client";

import { useQuery } from "@tanstack/react-query";
import { SalesChart } from "../../../components/admin/SalesChart";
import { StatCard } from "../../../components/admin/StatCard";
import { Button } from "../../../components/ui/Button";
import { API_BASE, apiFetch, formatGHS } from "../../../lib/api";
import { useAuthStore } from "../../../lib/auth";

interface SummaryData {
  total_revenue: string;
  order_count: number;
  avg_order_value: string;
  pending_orders: number;
  low_stock_variants: number;
  daily_sales: { date: string; revenue: number; orders: number }[];
  top_products: { product_name: string; units: number }[];
}

export default function AdminReportsPage() {
  const access = useAuthStore((s) => s.access);
  const { data: summary } = useQuery({
    queryKey: ["admin-summary"],
    queryFn: () => apiFetch<SummaryData>("/orders/reports/summary/"),
  });

  async function downloadReport(type: "csv" | "pdf") {
    const res = await fetch(`${API_BASE}/orders/reports/export/?type=${type}`, {
      headers: access ? { Authorization: `Bearer ${access}` } : {},
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dorelle-orders-report.${type}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-4">
        <div>
          <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-500">
            <span className="h-1.5 w-1.5 rounded-full bg-walnut" aria-hidden="true" />
            Analytics
          </p>
          <h1 className="mt-1 font-serif text-3xl text-black">Sales Reports</h1>
        </div>
        <div className="flex gap-3">
          <Button variant="blackOutline" className="rounded-full" onClick={() => downloadReport("csv")}>
            Export CSV
          </Button>
          <Button variant="black" className="rounded-full" onClick={() => downloadReport("pdf")}>
            Export PDF
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Revenue" value={formatGHS(summary?.total_revenue || 0)} />
        <StatCard label="Paid Orders" value={summary?.order_count ?? 0} />
        <StatCard label="Average Order" value={formatGHS(summary?.avg_order_value || 0)} />
      </div>

      <SalesChart data={summary?.daily_sales || []} />

      {summary?.top_products && summary.top_products.length > 0 && (
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 shadow-sm">
          <h2 className="font-serif text-xl text-black">Top Selling Pieces</h2>
          <ul className="mt-4 divide-y divide-neutral-200 text-sm text-neutral-700">
            {summary.top_products.map((tp) => (
              <li key={tp.product_name} className="flex justify-between py-2.5">
                <span>{tp.product_name}</span>
                <span className="font-medium text-black">{tp.units} units</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
