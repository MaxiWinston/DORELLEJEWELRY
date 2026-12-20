"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { ProductCard } from "../../../components/store/ProductCard";
import { QuickView } from "../../../components/store/QuickView";
import { Button } from "../../../components/ui/Button";
import { PRESENTATION_BOXES } from "../../../lib/presentation-packaging";
import {
  apiFetch,
  Category,
  Collection,
  Paginated,
  Product,
} from "../../../lib/api";

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [collection, setCollection] = useState(searchParams.get("collection") || "");
  const [packaging, setPackaging] = useState(searchParams.get("packaging") || "");
  const [inStock, setInStock] = useState(searchParams.get("in_stock") === "true");
  const [ordering, setOrdering] = useState(searchParams.get("ordering") || "-popularity");

  useEffect(() => {
    setCategory(searchParams.get("category") || "");
    setCollection(searchParams.get("collection") || "");
    setSearch(searchParams.get("search") || "");
    setPackaging(searchParams.get("packaging") || "");
  }, [searchParams]);

  const queryParams = new URLSearchParams();
  if (search) queryParams.set("search", search);
  if (category || (packaging && PRESENTATION_BOXES[packaging])) {
    queryParams.set("category", category || packaging);
  }
  if (collection) queryParams.set("collection", collection);
  if (inStock) queryParams.set("in_stock", "true");
  if (ordering) queryParams.set("ordering", ordering);

  const { data: productsData, isLoading } = useQuery({
    queryKey: ["shop-products", queryParams.toString()],
    queryFn: () =>
      apiFetch<Paginated<Product>>(`/catalog/products/?${queryParams.toString()}`, {
        skipAuth: true,
      }),
  });
  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: () =>
      apiFetch<Paginated<Category>>("/catalog/categories/", { skipAuth: true }),
  });
  const { data: collectionsData } = useQuery({
    queryKey: ["collections"],
    queryFn: () =>
      apiFetch<Paginated<Collection>>("/catalog/collections/", { skipAuth: true }),
  });
  function applyFilters(e: FormEvent) {
    e.preventDefault();
    setShowFilters(false);
    const next = new URLSearchParams();
    if (search) next.set("search", search);
    if (category) next.set("category", category);
    if (collection) next.set("collection", collection);
    if (packaging) next.set("packaging", packaging);
    if (inStock) next.set("in_stock", "true");
    if (ordering) next.set("ordering", ordering);
    router.replace(`/shop${next.toString() ? `?${next.toString()}` : ""}`);
  }

  function clearFilters() {
    setSearch("");
    setCategory("");
    setCollection("");
    setPackaging("");
    setInStock(false);
    setOrdering("-popularity");
    router.replace("/shop");
  }

  const products = productsData?.results || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-linen pb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-clay">
          DORÉLLE Catalogue
        </p>
        <h1 className="mt-2 font-serif text-4xl text-espresso">
          Fine Jewellery
        </h1>
      </div>

      <search>
        <button
          type="button"
          aria-expanded={showFilters}
          aria-controls="shop-filters"
          onClick={() => setShowFilters(!showFilters)}
          className="mb-4 w-full border border-clay/40 bg-ivory px-4 py-2.5 text-left text-xs uppercase tracking-wider text-espresso sm:hidden"
        >
          {showFilters ? "Hide filters" : "Show filters"}
        </button>
        <form
          id="shop-filters"
          onSubmit={applyFilters}
          className={`${showFilters ? "grid" : "hidden sm:grid"} mb-6 gap-4 border border-clay/25 bg-ivory p-5 sm:mb-10 sm:grid-cols-2 lg:grid-cols-6`}
        >
          <div className="lg:col-span-2">
            <label htmlFor="shop-search" className="mb-1.5 block text-[11px] uppercase tracking-wider text-walnut">
              Search
            </label>
            <input
              id="shop-search"
              name="search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ring, pendant, earrings..."
              className="min-h-11 w-full border border-clay/40 bg-white px-3 text-sm text-espresso focus:border-espresso focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="shop-category" className="mb-1.5 block text-[11px] uppercase tracking-wider text-walnut">
              Category
            </label>
            <select
              id="shop-category"
              name="category"
              value={category}
              onChange={(e) => { setCategory(e.target.value); setPackaging(""); }}
              className="min-h-11 w-full border border-clay/40 bg-white px-3 text-sm text-espresso focus:border-espresso focus:outline-none"
            >
              <option value="">All Categories</option>
              {(categoriesData?.results || []).map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="shop-collection" className="mb-1.5 block text-[11px] uppercase tracking-wider text-walnut">
              Collection
            </label>
            <select
              id="shop-collection"
              name="collection"
              value={collection}
              onChange={(e) => setCollection(e.target.value)}
              className="min-h-11 w-full border border-clay/40 bg-white px-3 text-sm text-espresso focus:border-espresso focus:outline-none"
            >
              <option value="">All Collections</option>
              {(collectionsData?.results || []).map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="shop-packaging" className="mb-1.5 block text-[11px] uppercase tracking-wider text-walnut">
              Packaging
            </label>
            <select
              id="shop-packaging"
              name="packaging"
              value={packaging}
              onChange={(e) => { setPackaging(e.target.value); setCategory(""); }}
              className="min-h-11 w-full border border-clay/40 bg-white px-3 text-sm text-espresso focus:border-espresso focus:outline-none"
            >
              <option value="">All Presentation Boxes</option>
              {Object.entries(PRESENTATION_BOXES).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="shop-sort" className="mb-1.5 block text-[11px] uppercase tracking-wider text-walnut">
              Sort By
            </label>
            <select
              id="shop-sort"
              name="ordering"
              value={ordering}
              onChange={(e) => setOrdering(e.target.value)}
              className="min-h-11 w-full border border-clay/40 bg-white px-3 text-sm text-espresso focus:border-espresso focus:outline-none"
            >
              <option value="-popularity">Most Popular</option>
              <option value="-created_at">Newest</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-linen pt-3 sm:col-span-2 lg:col-span-6">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs uppercase tracking-wider text-espresso">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
                className="h-4 w-4 accent-espresso"
              />
              In Stock Only
            </label>

            <div className="flex items-center gap-3">
              <Button variant="ghost" onClick={clearFilters}>
                Reset
              </Button>
              <Button type="submit">Apply Filters</Button>
            </div>
          </div>
        </form>
      </search>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="aspect-[4/5] animate-pulse border border-linen bg-ivory" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="border border-clay/30 bg-ivory p-12 text-center">
          <p className="font-serif text-2xl text-espresso">No pieces match these filters</p>
          <p className="mt-2 text-sm text-walnut">
            Try clearing your search or selecting a different box.
          </p>
          <Button className="mt-6" variant="outline" onClick={clearFilters}>
            Show All Jewellery
          </Button>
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

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12">Loading catalogue...</div>}>
      <ShopContent />
    </Suspense>
  );
}
