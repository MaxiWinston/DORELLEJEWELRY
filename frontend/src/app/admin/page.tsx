"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { DataTable } from "../../components/admin/DataTable";
import { SalesChart } from "../../components/admin/SalesChart";
import { StatCard } from "../../components/admin/StatCard";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { apiFetch, formatGHS, Order, Paginated } from "../../lib/api";

interface SummaryData {
  total_revenue: string;
  order_count: number;
  avg_order_value: string;
  pending_orders: number;
  low_stock_variants: number;
  daily_sales: { date: string; revenue: number; orders: number }[];
  top_products: { product_name: string; units: number }[];
}

export default function AdminOverviewPage() {
  const { data: summary } = useQuery({
    queryKey: ["admin-summary"],
    queryFn: () => apiFetch<SummaryData>("/orders/reports/summary/"),
  });

  const { data: ordersData } = useQuery({
    queryKey: ["admin-recent-orders"],
    queryFn: () => apiFetch<Paginated<Order>>("/orders/orders/?is_demo=false"),
  });

  const orders = (ordersData?.results || []).slice(0, 6);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-4">
        <div>
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-600">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-walnut" aria-hidden="true" />
            <span className="text-walnut">Dashboard</span>
          </p>
          <h1 className="mt-1 font-serif text-3xl text-black">Atelier Overview</h1>
          <p className="mt-1 text-xs uppercase tracking-[0.16em] text-neutral-500">
            Owner: <span className="font-medium text-black">Adwoa Oppong Dwumah</span>
          </p>
        </div>
        <Link
          href="/admin/orders"
          className="rounded-full border border-neutral-900 bg-white px-5 py-2.5 text-xs uppercase tracking-wider text-black transition-colors hover:bg-black hover:text-white"
        >
          Manage Orders
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Revenue (Paid)"
          value={formatGHS(summary?.total_revenue || 0)}
          hint={`${summary?.order_count || 0} fulfilled orders`}
        />
        <StatCard
          label="Avg Order Value"
          value={formatGHS(summary?.avg_order_value || 0)}
        />
        <StatCard
          label="Pending Payments"
          value={summary?.pending_orders ?? 0}
        />
        <StatCard
          label="Low Stock Variants"
          value={summary?.low_stock_variants ?? 0}
          hint="At or below threshold"
        />
      </div>

      <SalesChart data={summary?.daily_sales || []} />

      <div className="space-y-3">
        <h2 className="font-serif text-2xl text-black">Recent Orders</h2>
        <DataTable
          caption="Recent orders"
          rows={orders}
          keyExtractor={(o) => o.id}
          columns={[
            { header: "Reference", render: (o) => <span className="font-medium">{o.reference}</span> },
            { header: "Customer", render: (o) => o.email },
            { header: "Status", render: (o) => <StatusBadge status={o.status} /> },
            { header: "Total", render: (o) => formatGHS(o.total) },
            { header: "Date", render: (o) => new Date(o.created_at).toLocaleDateString() },
          ]}
        />
      </div>
    </div>
  );
}
