"use client";

import Link from "next/link";
import { Montserrat, Poppins } from "next/font/google";
import { usePathname } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { Sidebar } from "../../components/admin/Sidebar";
import { useAuthStore } from "../../lib/auth";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--admin-poppins",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--admin-montserrat",
});

const adminTypography = `admin-type ${poppins.variable} ${montserrat.variable}`;

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/admin";
  const user = useAuthStore((s) => s.user);
  const access = useAuthStore((s) => s.access);
  const refreshProfile = useAuthStore((s) => s.refreshProfile);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && access) {
      refreshProfile();
    }
  }, [mounted, access, refreshProfile]);

  if (pathname === "/admin/login") {
    return <div className={`${adminTypography} min-h-dvh bg-white text-black`}>{children}</div>;
  }

  if (!mounted) {
    return <div className={`${adminTypography} p-8 text-sm text-neutral-600`}>Loading atelier workspace...</div>;
  }

  if (!user || !user.is_admin_user) {
    return (
      <div className={`${adminTypography} flex min-h-dvh items-center justify-center bg-white px-4`}>
        <div className="max-w-md rounded-2xl border border-neutral-200 bg-neutral-50 p-8 text-center shadow-sm">
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-600">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-walnut" aria-hidden="true" />
            <span className="text-walnut">Restricted</span> Area
          </p>
          <h1 className="mt-2 font-serif text-3xl text-black">Admin Sign-In Required</h1>
          <p className="mt-2 text-sm text-neutral-600">
            Sign in with the owner or staff account to manage DORÉLLE.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/admin/login"
              className="rounded-full bg-black px-6 py-3 text-xs uppercase tracking-widest text-white transition-colors hover:bg-neutral-800"
            >
              Admin Sign In
            </Link>
            <Link
              href="/"
              className="rounded-full border border-neutral-900 bg-white px-6 py-3 text-xs uppercase tracking-widest text-black transition-colors hover:bg-neutral-100"
            >
              Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${adminTypography} flex min-h-dvh flex-col bg-white text-black lg:flex-row`}>
      <Sidebar />
      <main className="flex-1 p-6 lg:p-10">{children}</main>
    </div>
  );
}
