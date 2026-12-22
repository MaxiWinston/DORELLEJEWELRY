"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { DataTable } from "../../../components/admin/DataTable";
import { OrderDetail } from "../../../components/admin/OrderDetail";
import { StatusBadge } from "../../../components/ui/StatusBadge";
import { apiFetch, formatGHS, Order, Paginated } from "../../../lib/api";

export default function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<Order | null>(null);

  const qs = `?is_demo=false${statusFilter ? `&status=${statusFilter}` : ""}`;
  const { data } = useQuery({
    queryKey: ["admin-orders", statusFilter],
    queryFn: () => apiFetch<Paginated<Order>>(`/orders/orders/${qs}`),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-4">
        <div>
          <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-500">
            <span className="h-1.5 w-1.5 rounded-full bg-walnut" aria-hidden="true" />
            Fulfilment
          </p>
          <h1 className="mt-1 font-serif text-3xl text-black">Orders</h1>
        </div>
        <select
          aria-label="Filter orders by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-10 rounded-full border border-neutral-300 bg-white px-4 text-xs uppercase tracking-wider text-black focus:border-black focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      <DataTable
        caption="Orders list"
        rows={data?.results || []}
        keyExtractor={(o) => o.id}
        columns={[
          { header: "Reference", render: (o) => <span className="font-medium">{o.reference}</span> },
          { header: "Client", render: (o) => o.email },
          { header: "Status", render: (o) => <StatusBadge status={o.status} /> },
          { header: "Total", render: (o) => formatGHS(o.total) },
          { header: "Date", render: (o) => new Date(o.created_at).toLocaleDateString() },
          {
            header: "Action",
            render: (o) => (
              <button
                type="button"
                onClick={() => setSelected(o)}
                className="text-xs uppercase tracking-wider text-walnut underline underline-offset-4 hover:text-black"
              >
                Manage
              </button>
            ),
          },
        ]}
      />

      <OrderDetail
        order={selected}
        onClose={() => setSelected(null)}
        onUpdated={() => queryClient.invalidateQueries({ queryKey: ["admin-orders"] })}
      />
    </div>
  );
}
