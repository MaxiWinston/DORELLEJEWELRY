"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { presentationBox } from "../../../../lib/presentation-packaging";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ImageZoom } from "../../../../components/store/ImageZoom";
import { Button } from "../../../../components/ui/Button";
import { apiFetch, formatGHS, Product, resolveMediaUrl } from "../../../../lib/api";
import { useAuthStore } from "../../../../lib/auth";
import { useCartStore } from "../../../../lib/cart";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const user = useAuthStore((s) => s.user);
  const addItem = useCartStore((s) => s.addItem);
  const queryClient = useQueryClient();

  const { data: product, isLoading, error } = useQuery({
    queryKey: ["product", slug],
    enabled: Boolean(slug),
    queryFn: () =>
      apiFetch<Product>(`/catalog/products/${slug}/`, { skipAuth: true }),
  });

  const { data: favourites = [] } = useQuery({
    queryKey: ["favourites"],
    enabled: Boolean(user),
    queryFn: () => apiFetch<{ id: number; product: Product }[]>("/catalog/favourites/"),
  });

  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [addedMsg, setAddedMsg] = useState("");
  const [favMsg, setFavMsg] = useState("");

  useEffect(() => {
    if (product?.variants?.length) {
      const first = product.variants.find((v) => v.stock > 0) || product.variants[0];
      setSelectedVariantId(first.id);
    }
  }, [product]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="aspect-[4/5] animate-pulse bg-ivory" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 animate-pulse bg-linen" />
            <div className="h-24 animate-pulse bg-linen" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-espresso">Piece not found</h1>
        <Link href="/shop" className="mt-6 inline-block bg-espresso px-6 py-3 text-xs uppercase tracking-widest text-ivory">
          Return to Shop
        </Link>
      </div>
    );
  }

  const variant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const price = variant ? variant.effective_price : product.effective_price;
  const isFavourited = favourites.some((f) => f.product?.id === product.id);
  const imgUrl = resolveMediaUrl(product.images?.[0]?.image) || product.primary_image;

  function handleAddToBag() {
    if (!variant || variant.stock <= 0 || !product) return;
    addItem(
      {
        variantId: variant.id,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        sku: variant.sku,
        variantLabel:
          [variant.size, variant.colour].filter(Boolean).join(" / ") || variant.sku,
        unitPrice: parseFloat(variant.effective_price),
        image: imgUrl || null,
        maxStock: variant.stock,
      },
      qty
    );
    setAddedMsg("Added to your shopping bag.");
  }

  async function toggleFavourite() {
    if (!user || !product) {
      setFavMsg("Sign in to save pieces to your wishlist.");
      return;
    }
    try {
      const res = await apiFetch<{ favourited: boolean }>("/catalog/favourites/toggle/", {
        method: "POST",
        body: JSON.stringify({ product_id: product.id }),
      });
      setFavMsg(res.favourited ? "Saved to favourites." : "Removed from favourites.");
      queryClient.invalidateQueries({ queryKey: ["favourites"] });
    } catch (err) {
      setFavMsg(err instanceof Error ? err.message : "Could not update wishlist.");
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-8 text-xs uppercase tracking-[0.16em] text-clay">
        <Link href="/shop" className="hover:text-espresso">Shop</Link>
        <span className="mx-2">/</span>
        {product.category && (
          <>
            <Link href={`/shop?category=${product.category.slug}`} className="hover:text-espresso">
              {product.category.name}
            </Link>
            <span className="mx-2">/</span>
          </>
        )}
        <span className="text-espresso">{product.name}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ImageZoom images={product.images} productName={product.name} />
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-2 border-b border-linen pb-6">
            <p className="text-xs uppercase tracking-[0.18em] text-clay">
              SKU: {variant?.sku || product.sku}
            </p>
            <h1 className="font-serif text-4xl text-espresso">{product.name}</h1>
            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-2xl font-medium text-espresso">
                {formatGHS(price)}
              </span>
              {product.sale_price && (
                <span className="text-base text-clay line-through">
                  {formatGHS(product.price)}
                </span>
              )}
            </div>
          </div>

          <p className="text-sm leading-relaxed text-walnut">{product.description}</p>

          <div className="border border-clay/30 bg-ivory p-4">
            <p className="text-xs uppercase tracking-wider text-walnut">Packaging</p>
            <p className="mt-1 text-sm text-espresso">{presentationBox(product.category?.slug)}</p>
            <p className="mt-1 text-xs text-walnut">Presented in a DORÉLLE jewellery box.</p>
          </div>

          {product.variants.length > 0 && (
            <fieldset className="space-y-2.5">
              <legend className="text-xs uppercase tracking-[0.16em] text-espresso">
                Size &amp; Finish
              </legend>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v) => {
                  const label = [v.size, v.colour].filter(Boolean).join(" · ") || v.sku;
                  const active = v.id === variant?.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={v.stock <= 0}
                      onClick={() => {
                        setSelectedVariantId(v.id);
                        setQty(1);
                        setAddedMsg("");
                      }}
                      className={`border px-4 py-2.5 text-xs tracking-wider transition-colors disabled:opacity-40 ${
                        active
                          ? "border-espresso bg-espresso text-ivory"
                          : "border-clay/40 bg-ivory text-espresso hover:bg-linen"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
              {variant && (
                <p className="text-xs text-walnut">
                  {variant.stock === 0
                    ? "Out of stock"
                    : variant.is_low_stock
                    ? `Only ${variant.stock} remaining in atelier stock`
                    : `${variant.stock} available`}
                </p>
              )}
            </fieldset>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="flex items-center border border-clay/40 bg-ivory">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="h-12 w-11 text-espresso hover:bg-linen"
              >
                −
              </button>
              <span className="min-w-10 text-center text-sm font-medium">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(variant?.stock || 1, q + 1))}
                className="h-12 w-11 text-espresso hover:bg-linen"
              >
                +
              </button>
            </div>

            <Button
              className="min-h-12 flex-1"
              disabled={!variant || variant.stock <= 0}
              onClick={handleAddToBag}
            >
              {variant && variant.stock > 0 ? "Add to Bag" : "Sold Out"}
            </Button>

            <Button
              variant="outline"
              className="min-h-12"
              onClick={toggleFavourite}
            >
              {isFavourited ? "♥ Saved" : "♡ Save"}
            </Button>
          </div>

          <div aria-live="polite" className="min-h-5 text-xs text-walnut">
            {addedMsg && (
              <span>
                {addedMsg}{" "}
                <Link href="/cart" className="underline underline-offset-4 text-espresso">
                  View Bag
                </Link>
              </span>
            )}
            {favMsg && <p>{favMsg}</p>}
          </div>

          {product.care_instructions && (
            <div className="border-t border-linen pt-6">
              <h2 className="font-serif text-lg text-espresso">Care &amp; Provenance</h2>
              <p className="mt-2 text-sm leading-relaxed text-walnut">
                {product.care_instructions}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
