import Link from "next/link";
import { Banner, resolveMediaUrl } from "../../lib/api";

export function Hero({ banner }: { banner?: Banner | null }) {
  const headline = banner?.headline || "Contemporary Jewellery";
  const subtext =
    banner?.subtext ||
    "Explore pieces for everyday wear and special celebrations, with delivery across Ghana.";
  const ctaLabel = banner?.cta_label || "Explore the Collection";
  const ctaUrl = banner?.cta_url || "/shop";
  const imgUrl = resolveMediaUrl(banner?.image);

  return (
    <section className="relative isolate overflow-hidden border-b border-linen bg-espresso text-ivory">
      {imgUrl && (
        <img
          src={imgUrl}
          alt=""
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/50 to-black/15"
      />
      <div className="mx-auto flex min-h-[440px] max-w-7xl items-center px-4 py-14 sm:min-h-[500px] sm:px-6 lg:min-h-[560px] lg:px-8">
        <div className="w-full max-w-xl space-y-5">
          <p className="text-xs uppercase tracking-[0.26em] text-linen/90">
            DORÉLLE · Online Fine Jewellery
          </p>
          <h1 className="font-serif text-4xl font-normal leading-tight text-ivory sm:text-5xl lg:text-6xl">
            {headline}
          </h1>
          <p className="max-w-lg text-base leading-relaxed text-linen">
            {subtext}
          </p>
          <form action="/shop" method="get" role="search" className="flex w-full bg-white text-espresso">
            <label htmlFor="hero-search" className="sr-only">Search jewellery</label>
            <input
              id="hero-search"
              name="search"
              type="search"
              required
              placeholder="Search rings, necklaces, earrings..."
              className="min-w-0 flex-1 px-4 py-3.5 text-sm text-espresso placeholder:text-neutral-500 focus:outline-2 focus:outline-espresso"
            />
            <button
              type="submit"
              className="bg-espresso px-5 text-xs font-medium uppercase tracking-wider text-ivory hover:bg-walnut focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Search
            </button>
          </form>
          <div className="flex flex-wrap gap-4 pt-1">
            <Link
              href={ctaUrl}
              className="inline-flex items-center justify-center bg-ivory px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-espresso transition-colors hover:bg-linen"
            >
              {ctaLabel}
            </Link>
            <Link
              href="/collections"
              className="inline-flex items-center justify-center border border-linen/70 px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-black/30"
            >
              View Collections
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
