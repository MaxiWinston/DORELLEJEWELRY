"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { apiFetch, SiteSettings } from "../../lib/api";
import { Newsletter } from "./Newsletter";

export function Footer() {
  const { data: settings } = useQuery({
    queryKey: ["cms-settings"],
    queryFn: () => apiFetch<SiteSettings>("/cms/settings/", { skipAuth: true }),
  });

  return (
    <footer className="mt-20 border-t border-clay/20 bg-espresso text-ivory">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-4">
          <img
            src="/logo-light.png"
            alt="DORÉLLE"
            className="h-6 w-auto"
          />
          <p className="text-sm leading-relaxed text-linen/80">
            Online-only fine gold, heirloom diamond, and freshwater pearl jewellery based in Kumasi, Ghana.
          </p>
          <p className="text-xs text-linen/80">
            Founded by Adwoa Oppong Dwumah
          </p>
          {settings?.contact_address && (
            <p className="text-xs text-linen/70">{settings.contact_address}</p>
          )}
        </div>

        <div className="space-y-3">
          <h3 className="font-serif text-sm uppercase tracking-[0.18em] text-ivory">
            House
          </h3>
          <ul className="space-y-2 text-xs uppercase tracking-[0.14em] text-linen/80">
            <li><Link href="/shop" className="hover:text-ivory">All Jewellery</Link></li>
            <li><Link href="/collections" className="hover:text-ivory">Collections</Link></li>
            <li><Link href="/about" className="hover:text-ivory">Our Atelier</Link></li>
            <li><Link href="/contact" className="hover:text-ivory">Concierge</Link></li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="font-serif text-sm uppercase tracking-[0.18em] text-ivory">
            Client Care
          </h3>
          <ul className="space-y-2 text-xs uppercase tracking-[0.14em] text-linen/80">
            <li><Link href="/account/orders" className="hover:text-ivory">Order History</Link></li>
            <li><Link href="/account/favourites" className="hover:text-ivory">Saved Pieces</Link></li>
            <li><Link href="/cart" className="hover:text-ivory">Shopping Bag</Link></li>
            <li><Link href="/admin" className="hover:text-ivory">Atelier Admin</Link></li>
          </ul>
          {settings?.contact_email && (
            <p className="pt-2 text-xs text-linen/70">{settings.contact_email}</p>
          )}
          {settings?.contact_phone && (
            <p className="text-xs text-linen/70">{settings.contact_phone}</p>
          )}
        </div>

        <div>
          <Newsletter />
        </div>
      </div>

      <div className="border-t border-walnut/50 px-4 py-5 text-center text-[11px] uppercase tracking-[0.18em] text-linen/70">
        © {new Date().getFullYear()} DORÉLLE Atelier. All rights reserved.
      </div>
    </footer>
  );
}
