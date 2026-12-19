"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuthStore } from "../../lib/auth";
import { getCartCount, useCartStore } from "../../lib/cart";
import { MobileNav } from "./MobileNav";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/collections", label: "Collections" },
  { href: "/about", label: "Atelier" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const pathname = usePathname() || "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const items = useCartStore((s) => s.items);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    setMounted(true);
  }, []);

  const bagCount = mounted ? getCartCount(items) : 0;
  const isAuthenticated = mounted && Boolean(user);
  const isAdmin = mounted && Boolean(user?.is_admin_user);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-linen bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-expanded={mobileOpen}
              aria-label="Open menu"
              className="inline-flex h-10 w-10 items-center justify-center border border-clay/30 text-espresso hover:bg-linen focus-visible:outline focus-visible:outline-2 focus-visible:outline-espresso"
            >
              ☰
            </button>
          </div>

          <Link
            href="/"
            aria-label="DORÉLLE Home"
            className="inline-flex items-center"
          >
            <img
              src="/logo-dark.png"
              alt="DORÉLLE"
              className="h-5 w-auto sm:h-7"
            />
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-8">
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`border-b-2 pb-1 text-xs uppercase tracking-[0.18em] transition-colors ${
                        active
                          ? "border-espresso font-medium text-espresso"
                          : "border-transparent text-walnut hover:border-clay hover:text-espresso"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-4 text-xs uppercase tracking-[0.16em]">
            {isAdmin && (
              <Link
                href="/admin"
                className="hidden border border-clay/40 px-3 py-1.5 text-walnut transition-colors hover:bg-linen sm:inline-block"
              >
                Admin
              </Link>
            )}
            <Link
              href={isAuthenticated ? "/account/orders" : "/login"}
              className="hidden text-espresso transition-colors hover:text-walnut sm:inline-block"
            >
              {isAuthenticated ? "Account" : "Sign In"}
            </Link>
            <Link
              href="/cart"
              className="inline-flex items-center gap-2 border border-espresso bg-espresso px-3.5 py-2 text-ivory transition-colors hover:bg-walnut"
            >
              <span>Bag</span>
              <span className="inline-flex min-w-5 items-center justify-center bg-ivory px-1.5 py-0.5 text-[10px] font-semibold text-espresso">
                {bagCount}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <MobileNav
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        pathname={pathname}
        links={NAV_LINKS}
        isAuthenticated={isAuthenticated}
        isAdmin={isAdmin}
      />
    </>
  );
}
