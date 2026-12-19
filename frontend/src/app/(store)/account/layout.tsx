"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { useAuthStore } from "../../../lib/auth";

const ACCOUNT_TABS = [
  { href: "/account/orders", label: "Orders" },
  { href: "/account/addresses", label: "Addresses" },
  { href: "/account/favourites", label: "Saved Pieces" },
];

export default function AccountLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "";
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="mx-auto max-w-6xl px-4 py-12">Loading account...</div>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-serif text-3xl text-espresso">Sign in to view your account</h1>
        <p className="mt-2 text-sm text-walnut">
          Access your DORÉLLE orders, saved shipping addresses, and favourite pieces.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block bg-espresso px-6 py-3 text-xs uppercase tracking-[0.18em] text-ivory hover:bg-walnut"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-linen pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-clay">Client Account</p>
          <h1 className="mt-1 font-serif text-3xl text-espresso">
            Welcome, {user.full_name}
          </h1>
          <p className="text-xs text-walnut">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            router.push("/");
          }}
          className="border border-clay/40 px-4 py-2 text-xs uppercase tracking-wider text-espresso hover:bg-linen"
        >
          Sign Out
        </button>
      </div>

      <nav aria-label="Account sections" className="mb-8 flex flex-wrap gap-2">
        {ACCOUNT_TABS.map((tab) => {
          const active = pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`border px-4 py-2 text-xs uppercase tracking-[0.16em] ${
                active
                  ? "border-espresso bg-espresso text-ivory"
                  : "border-clay/30 bg-ivory text-espresso hover:bg-linen"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      {children}
    </div>
  );
}
