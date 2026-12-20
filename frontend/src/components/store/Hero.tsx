import Link from "next/link";
import { Banner, resolveMediaUrl } from "../../lib/api";

export function Hero({ banner }: { banner?: Banner | null }) {
  const headline = banner?.headline || "Contemporary Jewellery from Kumasi";
  const subtext =
    banner?.subtext ||
    "Explore pieces for everyday wear and celebrations, curated in Kumasi and delivered across Ghana.";
  const ctaLabel = banner?.cta_label || "Explore the Collection";
  const ctaUrl = banner?.cta_url || "/shop";
  const imgUrl = resolveMediaUrl(banner?.image);

  return (
    <section className="relative overflow-hidden border-b border-linen bg-espresso text-ivory">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
        <div className="space-y-6 lg:col-span-6">
          <p
            style={{ animationDelay: "0ms" }}
            className="animate-hero-rise text-xs uppercase tracking-[0.26em] text-linen/80"
          >
            Kumasi · Online Fine Jewellery
          </p>
          <h1
            style={{ animationDelay: "90ms" }}
            className="animate-hero-rise font-serif text-4xl font-normal leading-tight text-ivory sm:text-5xl lg:text-6xl"
          >
            {headline}
          </h1>
          <p
            style={{ animationDelay: "180ms" }}
            className="animate-hero-rise max-w-lg text-base leading-relaxed text-linen/85"
          >
            {subtext}
          </p>
          <div
            style={{ animationDelay: "260ms" }}
            className="animate-hero-rise flex flex-wrap gap-4 pt-2"
          >
            <Link
              href={ctaUrl}
              className="inline-flex items-center justify-center bg-ivory px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-espresso transition-all duration-200 hover:bg-linen active:scale-[0.98]"
            >
              {ctaLabel}
            </Link>
            <Link
              href="/collections"
              className="inline-flex items-center justify-center border border-linen/50 px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-ivory transition-all duration-200 hover:border-ivory hover:bg-walnut/40 active:scale-[0.98]"
            >
              View Collections
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[16/10] overflow-hidden border border-clay/30 bg-walnut/40">
            {imgUrl ? (
              <img
                src={imgUrl}
                alt={headline}
                className="animate-hero-media h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center font-serif text-2xl tracking-widest text-linen">
                DORÉLLE ATELIER
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
