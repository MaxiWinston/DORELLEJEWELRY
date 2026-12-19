"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { StatusBadge } from "../../../../components/ui/StatusBadge";
import { apiFetch, formatGHS, Order } from "../../../../lib/api";
import { useCartStore } from "../../../../lib/cart";

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const orderRef = searchParams.get("reference") || "";
  const paymentRef = searchParams.get("payment_ref") || "";
  const clearCart = useCartStore((s) => s.clearCart);

  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function verify() {
      try {
        if (paymentRef) {
          const res = await apiFetch<{ verified: boolean; order: Order }>(
            "/orders/paystack/verify/",
            {
              method: "POST",
              skipAuth: true,
              body: JSON.stringify({ payment_reference: paymentRef }),
            }
          );
          if (active) {
            setOrder(res.order);
            clearCart();
          }
        } else if (orderRef) {
          const res = await apiFetch<Order>(
            `/orders/orders/lookup/?reference=${encodeURIComponent(orderRef)}`
          );
          if (active) setOrder(res);
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Could not verify order.");
      } finally {
        if (active) setLoading(false);
      }
    }
    verify();
    return () => {
      active = false;
    };
  }, [orderRef, paymentRef, clearCart]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="font-serif text-2xl text-black">Confirming your DORÉLLE order...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="rounded-2xl border border-neutral-200 bg-white p-10 shadow-sm">
          <h1 className="font-serif text-3xl text-black">Unable to confirm order</h1>
          <p className="mt-2 text-sm text-neutral-600">{error}</p>
          <Link
            href="/shop"
            className="mt-6 inline-block rounded-full bg-black px-7 py-3.5 text-xs uppercase tracking-widest text-white hover:bg-neutral-800"
          >
            Return to Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-6">
          <div>
            <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-600">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-walnut" aria-hidden="true" />
              Order Confirmed
            </p>
            <h1 className="mt-1 font-serif text-3xl text-black">
              Thank you, {order.ship_name}
            </h1>
            <p className="mt-1 text-sm text-neutral-600">
              Reference <span className="font-medium text-black">{order.reference}</span>
            </p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <div className="mt-6 space-y-4">
          <h2 className="font-serif text-xl text-black">Pieces Ordered</h2>
          <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between py-3 text-sm">
                <span>
                  <span className="font-medium text-black">{item.product_name}</span>
                  <span className="ml-2 text-xs text-neutral-500">
                    {item.variant_label} × {item.quantity}
                  </span>
                </span>
                <span className="font-medium text-black">{formatGHS(item.line_total)}</span>
              </li>
            ))}
          </ul>

          <dl className="space-y-1.5 text-sm text-black">
            <div className="flex justify-between">
              <dt className="text-neutral-600">Subtotal</dt>
              <dd>{formatGHS(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-600">Delivery ({order.shipping_method_name})</dt>
              <dd>{formatGHS(order.shipping_fee)}</dd>
            </div>
            {parseFloat(order.discount_total) > 0 && (
              <div className="flex justify-between text-walnut">
                <dt>Discount</dt>
                <dd>−{formatGHS(order.discount_total)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-neutral-200 pt-2 text-base font-semibold text-black">
              <dt>Total Paid</dt>
              <dd>{formatGHS(order.total)}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/shop"
            className="rounded-full bg-black px-7 py-3 text-xs uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
          >
            Continue Shopping
          </Link>
          <Link
            href="/account/orders"
            className="rounded-full border border-neutral-900 px-7 py-3 text-xs uppercase tracking-[0.18em] text-black transition-colors hover:bg-neutral-100"
          >
            View My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ConfirmationPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-20 text-center">Loading confirmation...</div>}>
      <ConfirmationContent />
    </Suspense>
  );
}
