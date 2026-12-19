"use client";

import { useQuery } from "@tanstack/react-query";
import { StatusBadge } from "../../../../components/ui/StatusBadge";
import { apiFetch, formatGHS, Order, Paginated } from "../../../../lib/api";

export default function AccountOrdersPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["my-orders"],
    queryFn: () => apiFetch<Paginated<Order>>("/orders/orders/"),
  });

  const orders = data?.results || [];

  if (isLoading) return <p className="text-sm text-walnut">Loading orders...</p>;

  if (orders.length === 0) {
    return (
      <div className="border border-clay/30 bg-ivory p-10 text-center">
        <p className="font-serif text-2xl text-espresso">No orders yet</p>
        <p className="mt-2 text-sm text-walnut">Your DORÉLLE orders will appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <article key={order.id} className="border border-clay/30 bg-ivory p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-linen pb-4">
            <div>
              <h2 className="font-serif text-xl text-espresso">{order.reference}</h2>
              <p className="text-xs text-walnut">
                Placed {new Date(order.created_at).toLocaleDateString()} ·{" "}
                {order.ship_city}
                {order.tracking_number ? ` · Tracking: ${order.tracking_number}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <StatusBadge status={order.status} />
              <span className="text-sm font-medium text-espresso">
                {formatGHS(order.total)}
              </span>
            </div>
          </div>

          <ul className="mt-4 divide-y divide-linen text-sm">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between py-2">
                <span>
                  {item.product_name}{" "}
                  <span className="text-xs text-clay">
                    ({item.variant_label} × {item.quantity})
                  </span>
                </span>
                <span>{formatGHS(item.line_total)}</span>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}
