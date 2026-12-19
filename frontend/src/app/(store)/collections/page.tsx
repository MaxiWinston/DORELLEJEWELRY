"use client";

import { useQuery } from "@tanstack/react-query";
import { CollectionTile } from "../../../components/store/CollectionTile";
import { apiFetch, Collection, Paginated } from "../../../lib/api";

export default function CollectionsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["collections"],
    queryFn: () =>
      apiFetch<Paginated<Collection>>("/catalog/collections/", { skipAuth: true }),
  });

  const collections = data?.results || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 border-b border-linen pb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-clay">
          Editorial Chapters
        </p>
        <h1 className="mt-2 font-serif text-4xl text-espresso">
          DORÉLLE Collections
        </h1>
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="aspect-[4/3] animate-pulse bg-ivory" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {collections.map((c) => (
            <CollectionTile key={c.id} collection={c} />
          ))}
        </div>
      )}
    </div>
  );
}
