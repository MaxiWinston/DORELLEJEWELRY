"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatGHS, Product, resolveMediaUrl } from "../../lib/api";
import { useCartStore } from "../../lib/cart";
import { Button } from "../ui/Button";
import { ModalDialog } from "../ui/ModalDialog";

export function QuickView({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (product?.variants?.length) {
      const firstInStock =
        product.variants.find((v) => v.stock > 0) || product.variants[0];
      setSelectedVariantId(firstInStock.id);
    } else {
      setSelectedVariantId(null);
    }
    setAdded(false);
  }, [product]);

  const variant =
    product?.variants.find((v) => v.id === selectedVariantId) ||
    product?.variants?.[0];
  const imgUrl =
    resolveMediaUrl(product?.images?.[0]?.image) || product?.primary_image;
  const price = variant ? variant.effective_price : product?.effective_price || "0";

  function handleAdd() {
    if (!product || !variant || variant.stock <= 0) return;
    addItem(
      {
        variantId: variant.id,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        sku: variant.sku,
        variantLabel:
          [variant.size, variant.colour].filter(Boolean).join(" / ") ||
          variant.sku,
        unitPrice: parseFloat(variant.effective_price),
        image: imgUrl || null,
        maxStock: variant.stock,
      },
      1
    );
    setAdded(true);
  }

  return (
    <ModalDialog
      open={Boolean(product)}
      onClose={onClose}
      title={product?.name || "Quick View"}
    >
      {product && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="aspect-[4/5] overflow-hidden border border-linen bg-ivory">
            {imgUrl ? (
              <img
                src={imgUrl}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : null}
          </div>

          <div className="flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.16em] text-clay">
                {product.category?.name}
              </p>
              <p className="text-xl font-medium text-espresso">
                {formatGHS(price)}
              </p>
              <p className="text-sm leading-relaxed text-walnut">
                {product.description}
              </p>

              {product.variants.length > 0 && (
                <fieldset className="space-y-2 pt-2">
                  <legend className="text-xs uppercase tracking-[0.14em] text-espresso">
                    Select Size / Finish
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => {
                      const label =
                        [v.size, v.colour].filter(Boolean).join(" · ") || v.sku;
                      const active = v.id === variant?.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          disabled={v.stock <= 0}
                          onClick={() => {
                            setSelectedVariantId(v.id);
                            setAdded(false);
                          }}
                          className={`border px-3 py-2 text-xs transition-colors disabled:opacity-40 ${
                            active
                              ? "border-espresso bg-espresso text-ivory"
                              : "border-clay/40 bg-white text-espresso hover:bg-linen"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              {variant && (
                <p className="text-xs text-walnut">
                  {variant.stock > 0
                    ? `${variant.stock} available in atelier stock`
                    : "Currently out of stock"}
                </p>
              )}
            </div>

            <div className="space-y-2.5 pt-2">
              <Button
                className="w-full"
                disabled={!variant || variant.stock <= 0}
                onClick={handleAdd}
              >
                {added ? "Added to Bag ✓" : "Add to Bag"}
              </Button>
              <Link
                href={`/shop/${product.slug}`}
                onClick={onClose}
                className="block border border-clay/40 py-3 text-center text-xs uppercase tracking-[0.16em] text-espresso hover:bg-linen"
              >
                View Full Details
              </Link>
            </div>
          </div>
        </div>
      )}
    </ModalDialog>
  );
}
