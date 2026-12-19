"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { apiFetch, SiteSettings } from "../../../lib/api";

export default function AboutPage() {
  const { data: settings } = useQuery({
    queryKey: ["cms-settings"],
    queryFn: () => apiFetch<SiteSettings>("/cms/settings/", { skipAuth: true }),
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm sm:p-14">
        <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-neutral-600">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-walnut" aria-hidden="true" />
          <span className="text-walnut">DORÉLLE</span> Atelier
        </p>
        <h1 className="mt-3 font-serif text-4xl text-black sm:text-5xl">
          {settings?.about_title || "Fine Jewellery from Kumasi, Exclusively Online"}
        </h1>
        <p className="mt-6 text-base leading-relaxed text-neutral-700">
          {settings?.about_body ||
            "Founded by Adwoa Oppong Dwumah, DORÉLLE pairs West African goldsmithing heritage with contemporary architectural lines."}
        </p>
        <p className="mt-4 text-xs uppercase tracking-[0.18em] text-neutral-500">
          Founder &amp; Owner · <span className="font-medium text-walnut">Adwoa Oppong Dwumah</span>
        </p>

        <div className="mt-10 grid gap-5 border-t border-neutral-200 pt-8 sm:grid-cols-3">
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-5">
            <h2 className="font-serif text-xl text-black">Fine Gold &amp; Silver</h2>
            <p className="mt-2 text-sm text-neutral-600">
              Finished in warm gold and sterling silver, hand-burnished in small batches for enduring lustre.
            </p>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-5">
            <h2 className="font-serif text-xl text-black">Online Concierge</h2>
            <p className="mt-2 text-sm text-neutral-600">
              Online-only in Kumasi with dedicated virtual ring-sizing guidance and bespoke orders.
            </p>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-5">
            <h2 className="font-serif text-xl text-black">Insured Delivery</h2>
            <p className="mt-2 text-sm text-neutral-600">
              Every order arrives in a signature suede presentation case with insured courier tracking.
            </p>
          </div>
        </div>

        <div className="mt-10">
          <Link
            href="/shop"
            className="inline-block rounded-full bg-black px-7 py-3.5 text-xs uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
          >
            Explore the Collection
          </Link>
        </div>
      </div>
    </div>
  );
}
