"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ProductCard } from "../../../../components/store/ProductCard";
import { QuickView } from "../../../../components/store/QuickView";
import { apiFetch, Collection, Paginated, Product } from "../../../../lib/api";

export default function CollectionDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const { data: collection } = useQuery({
    queryKey: ["collection", slug],
    enabled: Boolean(slug),
    queryFn: () =>
      apiFetch<Collection>(`/catalog/collections/${slug}/`, { skipAuth: true }),
  });

  const { data: productsData, isLoading } = useQuery({
    queryKey: ["collection-products", slug],
    enabled: Boolean(slug),
    queryFn: () =>
      apiFetch<Paginated<Product>>(`/catalog/products/?collection=${slug}`, {
        skipAuth: true,
      }),
  });

  const products = productsData?.results || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 border-b border-linen pb-6">
        <Link href="/collections" className="text-xs uppercase tracking-[0.18em] text-clay hover:text-espresso">
          ← All Collections
        </Link>
        <h1 className="mt-3 font-serif text-4xl text-espresso">
          {collection?.name || "Collection"}
        </h1>
        {collection?.description && (
          <p className="mt-2 max-w-2xl text-sm text-walnut">
            {collection.description}
          </p>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="aspect-[4/5] animate-pulse bg-ivory" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      )}

      <QuickView
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
