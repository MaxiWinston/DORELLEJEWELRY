"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiFetch, formatGHS, Order } from "../../lib/api";
import { Button } from "../ui/Button";
import { ModalDialog } from "../ui/ModalDialog";
import { StatusBadge } from "../ui/StatusBadge";

const STATUSES = [
  "pending",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

export function OrderDetail({
  order,
  onClose,
  onUpdated,
}: {
  order: Order | null;
  onClose: () => void;
  onUpdated: () => void;
}) {
  const [status, setStatus] = useState("paid");
  const [tracking, setTracking] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (order) {
      setStatus(order.status);
      setTracking(order.tracking_number || "");
      setNote("");
      setErr("");
    }
  }, [order]);

  async function handleUpdate(e: FormEvent) {
    e.preventDefault();
    if (!order) return;
    setSaving(true);
    setErr("");
    try {
      await apiFetch(`/orders/orders/${order.id}/update-status/`, {
        method: "POST",
        body: JSON.stringify({ status, tracking_number: tracking, note }),
      });
      onUpdated();
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Failed to update order.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalDialog
      open={Boolean(order)}
      onClose={onClose}
      title={order ? `Order ${order.reference}` : "Order Detail"}
      maxWidthClass="max-w-2xl"
    >
      {order && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-4">
            <div className="text-sm">
              <p className="font-medium text-black">{order.ship_name}</p>
              <p className="text-neutral-700">{order.email} · {order.phone}</p>
              <p className="text-xs text-neutral-500">
                {order.ship_line1}, {order.ship_city}
              </p>
            </div>
            <StatusBadge status={order.status} />
          </div>

          <ul className="divide-y divide-neutral-200 text-sm">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between py-2">
                <span>
                  {item.product_name}{" "}
                  <span className="text-xs text-neutral-500">
                    ({item.variant_label} × {item.quantity})
                  </span>
                </span>
                <span className="font-medium text-black">{formatGHS(item.line_total)}</span>
              </li>
            ))}
          </ul>

          <div className="flex justify-between border-t border-neutral-200 pt-3 text-sm font-semibold text-black">
            <span>Total ({order.shipping_method_name})</span>
            <span>{formatGHS(order.total)}</span>
          </div>

          <form onSubmit={handleUpdate} className="space-y-3 border-t border-neutral-200 pt-4">
            <h2 className="font-serif text-lg text-black">Update Fulfilment</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="ord-status" className="mb-1 block text-xs uppercase tracking-wider text-neutral-700">
                  Status
                </label>
                <select
                  id="ord-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ord-track" className="mb-1 block text-xs uppercase tracking-wider text-neutral-700">
                  Tracking Number
                </label>
                <input
                  id="ord-track"
                  value={tracking}
                  onChange={(e) => setTracking(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label htmlFor="ord-note" className="mb-1 block text-xs uppercase tracking-wider text-neutral-700">
                Internal / Client Note
              </label>
              <input
                id="ord-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Dispatched via Kumasi courier / DHL..."
                className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
              />
            </div>
            {err && <p className="text-xs text-red-800">{err}</p>}
            <Button type="submit" variant="black" className="rounded-full" disabled={saving}>
              {saving ? "Updating..." : "Save Status"}
            </Button>
          </form>
        </div>
      )}
    </ModalDialog>
  );
}
