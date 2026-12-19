"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { Button } from "../../../components/ui/Button";
import { Address, apiFetch, formatGHS, Order, ShippingMethod } from "../../../lib/api";
import { useAuthStore } from "../../../lib/auth";
import { GHANA_DELIVERY_AREAS } from "../../../lib/ghana-delivery-areas";
import { getCartSubtotal, useCartStore } from "../../../lib/cart";
import { isDemoPaystack, loadPaystackScript, PAYSTACK_PUBLIC_KEY } from "../../../lib/paystack";

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const { items } = useCartStore();
  const [mounted, setMounted] = useState(false);

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [shipName, setShipName] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [customTown, setCustomTown] = useState(false);
  const [shippingMethodId, setShippingMethodId] = useState<number | null>(null);

  const [promoCode, setPromoCode] = useState(searchParams.get("promo") || "");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [promoMsg, setPromoMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (user) {
      if (!email) setEmail(user.email);
      if (!phone && user.phone) setPhone(user.phone);
      if (!shipName && user.full_name) setShipName(user.full_name);
    }
  }, [user, email, phone, shipName]);

  const { data: shippingMethods = [] } = useQuery({
    queryKey: ["shipping-methods"],
    queryFn: () =>
      apiFetch<ShippingMethod[]>("/orders/shipping-methods/", { skipAuth: true }),
  });

  const { data: addresses = [] } = useQuery({
    queryKey: ["my-addresses"],
    enabled: Boolean(user),
    queryFn: () => apiFetch<Address[]>("/auth/addresses/"),
  });

  useEffect(() => {
    if (shippingMethods.length && !shippingMethodId) {
      setShippingMethodId(shippingMethods[0].id);
    }
  }, [shippingMethods, shippingMethodId]);

  useEffect(() => {
    const def = addresses.find((a) => a.is_default) || addresses[0];
    if (def && !line1) {
      setShipName(def.full_name);
      setPhone(def.phone);
      setLine1(def.line1);
      setLine2(def.line2);
      setCity(def.city);
      setRegion(def.region);
      setCustomTown(!GHANA_DELIVERY_AREAS[def.region]?.includes(def.city));
    }
  }, [addresses, line1]);

  const subtotal = mounted ? getCartSubtotal(items) : 0;
  const selectedShipping = shippingMethods.find((s) => s.id === shippingMethodId);
  const shippingFee = selectedShipping ? parseFloat(selectedShipping.fee) : 0;
  const total = Math.max(0, subtotal - discountAmount + shippingFee);

  async function validatePromo() {
    if (!promoCode.trim()) return;
    setPromoMsg("");
    try {
      const res = await apiFetch<{
        valid: boolean;
        discount_amount: string;
        message: string;
      }>("/promotions/validate/", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ code: promoCode, subtotal: subtotal.toFixed(2) }),
      });
      setDiscountAmount(parseFloat(res.discount_amount || "0"));
      setPromoMsg(res.message);
    } catch (err) {
      setDiscountAmount(0);
      setPromoMsg(err instanceof Error ? err.message : "Invalid code");
    }
  }

  async function handleCheckout(e: FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    if (!items.length || !shippingMethodId) {
      setErrorMsg("Add items and select a delivery method.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{
        order: Order;
        payment: {
          reference: string;
          amount_kobo: number;
          currency: string;
          demo_mode: boolean;
        };
      }>("/orders/checkout/", {
        method: "POST",
        body: JSON.stringify({
          email,
          phone,
          ship_name: shipName,
          ship_line1: line1,
          ship_line2: line2,
          ship_city: city,
          ship_region: region,
          ship_country: "GH",
          shipping_method_id: shippingMethodId,
          discount_code: discountAmount > 0 ? promoCode : "",
          items: items.map((i) => ({ variant_id: i.variantId, quantity: i.quantity })),
        }),
      });

      const orderRef = res.order.reference;
      const payRef = res.payment.reference;

      if (res.payment.demo_mode || isDemoPaystack()) {
        router.push(
          `/checkout/confirmation?reference=${encodeURIComponent(orderRef)}&payment_ref=${encodeURIComponent(payRef)}`
        );
        return;
      }

      const loaded = await loadPaystackScript();
      const PaystackPop = (
        window as unknown as {
          PaystackPop?: { setup: (cfg: Record<string, unknown>) => { openIframe: () => void } };
        }
      ).PaystackPop;

      if (loaded && PaystackPop) {
        const handler = PaystackPop.setup({
          key: PAYSTACK_PUBLIC_KEY,
          email,
          amount: res.payment.amount_kobo,
          currency: "GHS",
          ref: payRef,
          callback: () => {
            router.push(
              `/checkout/confirmation?reference=${encodeURIComponent(orderRef)}&payment_ref=${encodeURIComponent(payRef)}`
            );
          },
          onClose: () => setSubmitting(false),
        });
        handler.openIframe();
      } else {
        router.push(
          `/checkout/confirmation?reference=${encodeURIComponent(orderRef)}&payment_ref=${encodeURIComponent(payRef)}`
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unable to place order.");
      setSubmitting(false);
    }
  }

  if (!mounted) {
    return <div className="mx-auto max-w-6xl px-4 py-12">Loading checkout...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-neutral-200 bg-white p-12 shadow-sm">
          <h1 className="font-serif text-3xl text-black">Your bag is empty</h1>
          <Link
            href="/shop"
            className="mt-6 inline-block rounded-full bg-black px-7 py-3.5 text-xs uppercase tracking-widest text-white transition-colors hover:bg-neutral-800"
          >
            Browse Jewellery
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-neutral-200 pb-6">
        <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-600">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-walnut" aria-hidden="true" />
          <span className="text-walnut">DORÉLLE</span> Checkout
        </p>
        <h1 className="mt-2 font-serif text-4xl text-black">Delivery &amp; Payment</h1>
      </div>

      <form onSubmit={handleCheckout} className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-8 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
          <fieldset className="space-y-4">
            <legend className="font-serif text-2xl text-black">Contact</legend>
            <div>
              <label htmlFor="chk-email" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-700">
                Email <span aria-hidden="true">*</span>
              </label>
              <input
                id="chk-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-base text-black transition-colors focus:border-black focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="chk-phone" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-700">
                Mobile / WhatsApp Number <span aria-hidden="true">*</span>
              </label>
              <input
                id="chk-phone"
                name="phone"
                type="tel"
                required
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+233 24 000 0000"
                className="min-h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-base text-black transition-colors focus:border-black focus:outline-none"
              />
            </div>
          </fieldset>

          <fieldset className="space-y-4 border-t border-neutral-200 pt-6">
            <legend className="font-serif text-2xl text-black">Shipping Address</legend>
            <div>
              <label htmlFor="chk-name" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-700">
                Recipient Full Name <span aria-hidden="true">*</span>
              </label>
              <input
                id="chk-name"
                name="ship_name"
                type="text"
                required
                autoComplete="name"
                value={shipName}
                onChange={(e) => setShipName(e.target.value)}
                className="min-h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-base text-black transition-colors focus:border-black focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="chk-region" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-700">
                Region <span aria-hidden="true">*</span>
              </label>
              <select
                id="chk-region"
                name="ship_region"
                required
                autoComplete="address-level1"
                value={region}
                onChange={(e) => {
                  setRegion(e.target.value);
                  setCity("");
                  setCustomTown(false);
                }}
                className="min-h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-base text-black transition-colors focus:border-black focus:outline-none"
              >
                <option value="">Select a region</option>
                {Object.keys(GHANA_DELIVERY_AREAS).sort().map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="chk-city" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-700">
                Town / City <span aria-hidden="true">*</span>
              </label>
              <select
                id="chk-city"
                required
                disabled={!region}
                value={customTown ? "__other__" : city}
                onChange={(e) => {
                  setCustomTown(e.target.value === "__other__");
                  setCity(e.target.value === "__other__" ? "" : e.target.value);
                }}
                className="min-h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-base text-black transition-colors focus:border-black focus:outline-none disabled:opacity-60"
              >
                <option value="">Select a town</option>
                {(GHANA_DELIVERY_AREAS[region] || []).map((town) => (
                  <option key={town} value={town}>{town}</option>
                ))}
                <option value="__other__">Other town</option>
              </select>
              {customTown && (
                <input
                  name="ship_city"
                  aria-label="Enter your town"
                  autoComplete="address-level2"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Enter your town"
                  className="mt-3 min-h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-base text-black transition-colors focus:border-black focus:outline-none"
                />
              )}
            </div>
            <div>
              <label htmlFor="chk-line1" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-700">
                Delivery Location <span aria-hidden="true">*</span>
              </label>
              <input
                id="chk-line1"
                name="ship_line1"
                type="text"
                required
                autoComplete="address-line1"
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                placeholder="Street, house number or landmark"
                className="min-h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-base text-black transition-colors focus:border-black focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="chk-line2" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-700">
                Apartment, Landmark, or Suite
              </label>
              <input
                id="chk-line2"
                name="ship_line2"
                type="text"
                autoComplete="address-line2"
                value={line2}
                onChange={(e) => setLine2(e.target.value)}
                className="min-h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-base text-black transition-colors focus:border-black focus:outline-none"
              />
            </div>
          </fieldset>

          <fieldset className="space-y-3 border-t border-neutral-200 pt-6">
            <legend className="font-serif text-2xl text-black">Delivery Method</legend>
            {shippingMethods.map((m) => (
              <label
                key={m.id}
                className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition-all ${
                  shippingMethodId === m.id
                    ? "border-black bg-neutral-50 ring-1 ring-black"
                    : "border-neutral-200 bg-white hover:border-neutral-400"
                }`}
              >
                <span className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="shipping_method"
                    checked={shippingMethodId === m.id}
                    onChange={() => setShippingMethodId(m.id)}
                    className="h-4 w-4 accent-walnut"
                  />
                  <span>
                    <span className="block text-sm font-medium text-black">{m.name}</span>
                    <span className="block text-xs text-neutral-600">{m.estimated_days}</span>
                  </span>
                </span>
                <span className="text-sm font-medium text-black">
                  {parseFloat(m.fee) === 0 ? "Complimentary" : formatGHS(m.fee)}
                </span>
              </label>
            ))}
          </fieldset>
        </div>

        <aside className="space-y-6 rounded-2xl border border-neutral-200 bg-neutral-50 p-6 shadow-sm lg:col-span-5 lg:self-start">
          <h2 className="font-serif text-2xl text-black">Bag Summary</h2>

          <ul className="divide-y divide-neutral-200">
            {items.map((item) => (
              <li key={item.variantId} className="flex justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-medium text-black">
                    {item.name} × {item.quantity}
                  </p>
                  <p className="text-xs text-neutral-500">{item.variantLabel}</p>
                </div>
                <p className="font-medium text-black">
                  {formatGHS(item.unitPrice * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <div className="space-y-2 border-t border-neutral-200 pt-4">
            <label htmlFor="chk-promo" className="block text-xs uppercase tracking-wider text-neutral-700">
              Discount Code
            </label>
            <div className="flex gap-2">
              <input
                id="chk-promo"
                name="discount_code"
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="DORELLE10"
                className="min-h-11 flex-1 rounded-xl border border-neutral-300 bg-white px-3.5 text-sm uppercase text-black focus:border-black focus:outline-none"
              />
              <Button
                type="button"
                variant="blackOutline"
                onClick={validatePromo}
                className="rounded-xl"
              >
                Apply
              </Button>
            </div>
            {promoMsg && <p className="text-xs text-walnut">{promoMsg}</p>}
          </div>

          <dl className="space-y-2 border-t border-neutral-200 pt-4 text-sm text-black">
            <div className="flex justify-between">
              <dt className="text-neutral-600">Subtotal</dt>
              <dd>{formatGHS(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-600">Delivery</dt>
              <dd>{shippingFee === 0 ? "Complimentary" : formatGHS(shippingFee)}</dd>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-walnut">
                <dt>Discount</dt>
                <dd>−{formatGHS(discountAmount)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-neutral-200 pt-3 text-base font-semibold text-black">
              <dt>Total</dt>
              <dd>{formatGHS(total)}</dd>
            </div>
          </dl>

          {errorMsg && (
            <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-xs text-red-900">
              {errorMsg}
            </p>
          )}

          <Button
            type="submit"
            variant="black"
            disabled={submitting}
            className="w-full rounded-full py-4"
          >
            {submitting
              ? "Processing..."
              : `Pay ${formatGHS(total)} with Paystack`}
          </Button>
          <p className="text-center text-[11px] text-neutral-500">
            Card &amp; Mobile Money supported via Paystack (Test/Demo Mode enabled locally).
          </p>
        </aside>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-12">Loading checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
