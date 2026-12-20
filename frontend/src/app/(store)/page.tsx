"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { CollectionTile } from "../../components/store/CollectionTile";
import { Hero } from "../../components/store/Hero";
import { ProductCard } from "../../components/store/ProductCard";
import { QuickView } from "../../components/store/QuickView";
import { Reveal } from "../../components/ui/Reveal";
import {
  apiFetch,
  Banner,
  Category,
  Collection,
  Paginated,
  Product,
  resolveMediaUrl,
  SiteSettings,
  Testimonial,
} from "../../lib/api";

export default function HomePage() {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const { data: banners = [] } = useQuery({
    queryKey: ["banners"],
    queryFn: () => apiFetch<Banner[]>("/cms/banners/", { skipAuth: true }),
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
  const { data: featuredData, isLoading: loadingProducts } = useQuery({
    queryKey: ["featured-products"],
    queryFn: () =>
      apiFetch<Paginated<Product>>("/catalog/products/?is_featured=true", {
        skipAuth: true,
      }),
  });
  const { data: testimonials = [] } = useQuery({
    queryKey: ["testimonials"],
    queryFn: () =>
      apiFetch<Testimonial[]>("/cms/testimonials/", { skipAuth: true }),
  });
  const { data: settings } = useQuery({
    queryKey: ["cms-settings"],
    queryFn: () => apiFetch<SiteSettings>("/cms/settings/", { skipAuth: true }),
  });

  const heroBanner = banners.find((b) => b.slot === "hero") || banners[0];
  const campaignBanner = banners.find((b) => b.slot === "campaign");
  const categories = categoriesData?.results || [];
  const collections = collectionsData?.results || [];
  const featuredProducts = featuredData?.results || [];

  return (
    <>
      <Hero banner={heroBanner} />

      {/* Category Strip */}
      <Reveal>
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between border-b border-linen pb-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-clay">
              Curated Categories
            </p>
            <h2 className="mt-1 font-serif text-3xl text-espresso">
              Shop by Silhouette
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs uppercase tracking-[0.16em] text-walnut underline underline-offset-4 hover:text-espresso"
          >
            View All Pieces
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
          {categories.map((cat) => {
            const imgUrl = resolveMediaUrl(cat.image);
            return (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="group border border-clay/20 bg-ivory p-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="aspect-square overflow-hidden bg-linen/40">
                  {imgUrl && (
                    <img
                      src={imgUrl}
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-serif text-lg text-espresso">
                    {cat.name}
                  </span>
                  <span className="text-[11px] uppercase tracking-wider text-clay">
                    {cat.product_count}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
        </section>
      </Reveal>

      {/* Featured Products */}
      <Reveal>
        <section className="border-y border-linen bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-clay">
                Atelier Signatures
              </p>
              <h2 className="mt-1 font-serif text-3xl text-espresso">
                Featured Pieces
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs uppercase tracking-[0.16em] text-walnut underline underline-offset-4 hover:text-espresso"
            >
              Explore All
            </Link>
          </div>

          {loadingProducts ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {[0, 1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="aspect-[4/5] animate-pulse border border-linen bg-ivory"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          )}
        </div>
        </section>
      </Reveal>

      {/* Collections */}
      <Reveal>
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between border-b border-linen pb-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-clay">
              Seasonal Edits
            </p>
            <h2 className="mt-1 font-serif text-3xl text-espresso">
              The Collections
            </h2>
          </div>
          <Link
            href="/collections"
            className="text-xs uppercase tracking-[0.16em] text-walnut underline underline-offset-4 hover:text-espresso"
          >
            All Collections
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {collections.map((collection) => (
            <CollectionTile key={collection.id} collection={collection} />
          ))}
        </div>
        </section>
      </Reveal>

      {/* Editorial Campaign / About Banner */}
      <Reveal>
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 border border-clay/30 bg-ivory p-8 md:grid-cols-2 md:p-12">
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-clay">
              {campaignBanner ? "Campaign Edit" : "DORÉLLE Philosophy"}
            </p>
            <h2 className="font-serif text-3xl text-espresso sm:text-4xl">
              {campaignBanner?.headline ||
                settings?.about_title ||
                "Fine Jewellery from Kumasi, Exclusively Online"}
            </h2>
            <p className="text-sm leading-relaxed text-walnut">
              {campaignBanner?.subtext || settings?.about_body}
            </p>
            <div className="pt-2">
              <Link
                href={campaignBanner?.cta_url || "/about"}
                className="inline-block bg-espresso px-6 py-3 text-xs uppercase tracking-[0.18em] text-ivory hover:bg-walnut"
              >
                {campaignBanner?.cta_label || "Discover Our Story"}
              </Link>
            </div>
          </div>

          <div className="aspect-[16/10] overflow-hidden border border-linen bg-linen/40">
            {resolveMediaUrl(campaignBanner?.image) ? (
              <img
                src={resolveMediaUrl(campaignBanner?.image)!}
                alt={campaignBanner?.headline || "DORÉLLE campaign"}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center font-serif text-xl text-walnut">
                Kumasi · Online Only
              </div>
            )}
          </div>
        </div>
        </section>
      </Reveal>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <Reveal>
          <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-clay">
              Client Notes
            </p>
            <h2 className="mt-1 font-serif text-3xl text-espresso">
              Worn &amp; Cherished
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <blockquote
                key={t.id}
                className="flex flex-col justify-between border border-clay/20 bg-ivory p-6"
              >
                <div className="space-y-3">
                  <div className="text-xs tracking-widest text-clay" aria-label={`${t.rating} out of 5 stars`}>
                    {"★".repeat(t.rating)}
                  </div>
                  <p className="text-sm leading-relaxed text-walnut">
                    “{t.body}”
                  </p>
                </div>
                <footer className="mt-5 border-t border-linen pt-3 text-xs uppercase tracking-[0.16em] text-espresso">
                  — {t.author}
                </footer>
              </blockquote>
            ))}
          </div>
          </section>
        </Reveal>
      )}

      <QuickView
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </>
  );
}
