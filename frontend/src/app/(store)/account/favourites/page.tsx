"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ProductCard } from "../../../../components/store/ProductCard";
import { apiFetch, Product } from "../../../../lib/api";

export default function AccountFavouritesPage() {
  const { data: favourites = [], isLoading } = useQuery({
    queryKey: ["favourites"],
    queryFn: () =>
      apiFetch<{ id: number; product: Product }[]>("/catalog/favourites/"),
  });

  if (isLoading) return <p className="text-sm text-walnut">Loading saved pieces...</p>;

  if (favourites.length === 0) {
    return (
      <div className="border border-clay/30 bg-ivory p-10 text-center">
        <p className="font-serif text-2xl text-espresso">No saved pieces yet</p>
        <Link
          href="/shop"
          className="mt-5 inline-block bg-espresso px-6 py-3 text-xs uppercase tracking-widest text-ivory"
        >
          Browse Jewellery
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
      {favourites.map((fav) => (
        <ProductCard key={fav.id} product={fav.product} />
      ))}
    </div>
  );
}
