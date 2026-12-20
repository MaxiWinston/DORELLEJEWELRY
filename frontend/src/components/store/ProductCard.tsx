"use client";

import Link from "next/link";
import { formatGHS, Product, resolveMediaUrl } from "../../lib/api";

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const img1 = resolveMediaUrl(product.images?.[0]?.image) || product.primary_image;
  const hasSale = Boolean(product.sale_price);
  const outOfStock = product.total_stock <= 0;

  return (
    <article className="group flex flex-col border border-clay/20 bg-ivory transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden sm:aspect-[4/5] bg-ivory">
        <Link href={`/shop/${product.slug}`} className="relative block h-full w-full">
          {img1 ? (
            <img
              src={img1}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center font-serif text-lg text-walnut">
              {product.name}
            </div>
          )}
        </Link>

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {hasSale && (
            <span className="bg-espresso px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-ivory">
              Atelier Offer
            </span>
          )}
          {outOfStock && (
            <span className="border border-clay/40 bg-ivory px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-espresso">
              Sold Out
            </span>
          )}
        </div>

        {onQuickView && (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="absolute inset-x-3 bottom-3 translate-y-2 bg-white/95 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-espresso opacity-0 backdrop-blur-sm transition-all duration-300 ease-out hover:bg-espresso hover:text-ivory focus:translate-y-0 focus:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
          >
            Quick View
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-1 p-2.5 sm:gap-2 sm:p-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.12em] text-clay sm:text-[11px]">
            {product.category?.name}
          </p>
          <Link href={`/shop/${product.slug}`} className="mt-1 block">
            <h3 className="font-serif text-base leading-tight text-espresso sm:text-lg transition-colors group-hover:text-walnut">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="flex flex-wrap items-baseline gap-1.5 pt-1 sm:gap-2.5">
          <span className="text-sm font-medium text-espresso">
            {formatGHS(product.effective_price)}
          </span>
          {hasSale && (
            <span className="text-xs text-clay line-through">
              {formatGHS(product.price)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
