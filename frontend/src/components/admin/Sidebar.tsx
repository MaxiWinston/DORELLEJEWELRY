"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "../../lib/auth";

const LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/collections", label: "Collections" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/promotions", label: "Promotions" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/audit-log", label: "Audit Log" },
  { href: "/admin/settings", label: "Settings" },
];

export function Sidebar() {
  const pathname = usePathname() || "/admin";
  const router = useRouter();
  const { user, logout } = useAuthStore();

  return (
    <aside className="flex w-full shrink-0 flex-col justify-between border-b border-neutral-800 bg-black p-5 text-white lg:min-h-dvh lg:w-64 lg:border-b-0 lg:border-r">
      <div>
        <div className="border-b border-neutral-800 pb-4">
          <Link href="/" aria-label="DORÉLLE Home" className="inline-block">
            <img
              src="/logo-light.png"
              alt="DORÉLLE"
              className="h-5 w-auto"
            />
          </Link>
          <p className="mt-2 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-neutral-400">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-walnut" aria-hidden="true" />
            Atelier Admin
          </p>
        </div>

        <nav aria-label="Admin" className="mt-5">
          <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-1">
            {LINKS.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded-xl px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] transition-colors ${
                      active
                        ? "bg-white font-medium text-black"
                        : "text-neutral-300 hover:bg-neutral-900 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="mt-6 space-y-3 border-t border-neutral-800 pt-4 text-xs">
        {user && (
          <div>
            <p className="truncate font-medium text-white">{user.full_name}</p>
            <p className="truncate text-[11px] uppercase tracking-wider text-clay">
              {user.role === "super_admin" ? "Owner · Super Admin" : user.role.replace("_", " ")}
            </p>
          </div>
        )}
        <div className="flex gap-2">
          <Link
            href="/"
            className="flex-1 rounded-full border border-neutral-700 py-2 text-center text-[11px] uppercase tracking-wider text-white transition-colors hover:bg-neutral-900"
          >
            Storefront
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push("/admin/login");
            }}
            className="flex-1 rounded-full border border-neutral-700 py-2 text-[11px] uppercase tracking-wider text-white transition-colors hover:bg-neutral-900"
          >
            Sign Out
          </button>
        </div>
      </div>
    </aside>
  );
}
