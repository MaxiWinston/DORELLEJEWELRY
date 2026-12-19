"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { Button } from "../../../components/ui/Button";
import { apiFetch, formatGHS } from "../../../lib/api";
import { getCartSubtotal, useCartStore } from "../../../lib/cart";

export default function CartPage() {
  const [mounted, setMounted] = useState(false);
  const { items, updateQuantity, removeItem } = useCartStore();
  const [promoCode, setPromoCode] = useState("");
  const [promoResult, setPromoResult] = useState<{
    valid: boolean;
    discount: number;
    message: string;
    code?: string;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const subtotal = mounted ? getCartSubtotal(items) : 0;

  async function applyPromo(e: FormEvent) {
    e.preventDefault();
    if (!promoCode.trim()) return;
    try {
      const res = await apiFetch<{
        valid: boolean;
        code: string;
        discount_amount: string;
        message: string;
      }>("/promotions/validate/", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ code: promoCode, subtotal: subtotal.toFixed(2) }),
      });
      setPromoResult({
        valid: res.valid,
        code: res.code,
        discount: parseFloat(res.discount_amount || "0"),
        message: res.message,
      });
    } catch (err) {
      setPromoResult({
        valid: false,
        discount: 0,
        message: err instanceof Error ? err.message : "Invalid code.",
      });
    }
  }

  const discount = promoResult?.valid ? promoResult.discount : 0;
  const total = Math.max(0, subtotal - discount);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-linen pb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-clay">DORÉLLE Bag</p>
        <h1 className="mt-2 font-serif text-4xl text-espresso">Shopping Bag</h1>
      </div>

      {!mounted ? (
        <p className="text-sm text-walnut">Loading bag...</p>
      ) : items.length === 0 ? (
        <div className="border border-clay/30 bg-ivory p-12 text-center">
          <h2 className="font-serif text-2xl text-espresso">Your bag is empty</h2>
          <p className="mt-2 text-sm text-walnut">
            Explore our latest gold, heirloom diamond, and pearl pieces.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-block bg-espresso px-6 py-3 text-xs uppercase tracking-[0.18em] text-ivory hover:bg-walnut"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <div
                key={item.variantId}
                className="flex flex-col gap-4 border border-clay/25 bg-ivory p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <Link
                    href={`/shop/${item.slug}`}
                    className="h-24 w-20 shrink-0 overflow-hidden border border-linen bg-white"
                  >
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </Link>
                  <div>
                    <Link
                      href={`/shop/${item.slug}`}
                      className="font-serif text-xl text-espresso hover:text-walnut"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs uppercase tracking-wider text-clay">
                      {item.variantLabel} · SKU {item.sku}
                    </p>
                    <p className="mt-1 text-sm font-medium text-espresso">
                      {formatGHS(item.unitPrice)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="flex items-center border border-clay/40 bg-white">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                      className="h-10 w-9 text-espresso hover:bg-linen"
                    >
                      −
                    </button>
                    <span className="min-w-8 text-center text-sm">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                      className="h-10 w-9 text-espresso hover:bg-linen"
                    >
                      +
                    </button>
                  </div>

                  <p className="min-w-24 text-right text-sm font-medium text-espresso">
                    {formatGHS(item.unitPrice * item.quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeItem(item.variantId)}
                    aria-label={`Remove ${item.name}`}
                    className="text-xs uppercase tracking-wider text-clay hover:text-espresso"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="space-y-6 border border-clay/30 bg-ivory p-6 lg:col-span-4 lg:self-start">
            <h2 className="font-serif text-2xl text-espresso">Order Summary</h2>

            <form onSubmit={applyPromo} className="space-y-2">
              <label htmlFor="cart-promo" className="block text-xs uppercase tracking-wider text-walnut">
                Promo Code
              </label>
              <div className="flex gap-2">
                <input
                  id="cart-promo"
                  name="promo"
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="e.g. DORELLE10"
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  className="min-h-11 flex-1 border border-clay/40 bg-white px-3 text-sm uppercase text-espresso focus:border-espresso focus:outline-none"
                />
                <Button type="submit" variant="outline">
                  Apply
                </Button>
              </div>
              {promoResult && (
                <p
                  aria-live="polite"
                  className={`text-xs ${promoResult.valid ? "text-emerald-800" : "text-red-800"}`}
                >
                  {promoResult.message}
                </p>
              )}
            </form>

            <dl className="space-y-2 border-t border-linen pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-walnut">Subtotal</dt>
                <dd className="font-medium text-espresso">{formatGHS(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-800">
                  <dt>Discount ({promoResult?.code})</dt>
                  <dd>−{formatGHS(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-linen pt-3 text-base font-medium">
                <dt>Estimated Total</dt>
                <dd>{formatGHS(total)}</dd>
              </div>
            </dl>

            <Link
              href={
                promoResult?.valid && promoResult.code
                  ? `/checkout?promo=${encodeURIComponent(promoResult.code)}`
                  : "/checkout"
              }
              className="block w-full bg-espresso py-3.5 text-center text-xs font-medium uppercase tracking-[0.18em] text-ivory hover:bg-walnut"
            >
              Proceed to Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
