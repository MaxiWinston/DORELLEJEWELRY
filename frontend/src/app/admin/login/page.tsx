"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button } from "../../../components/ui/Button";
import { apiFetch, User } from "../../../lib/api";
import { useAuthStore } from "../../../lib/auth";

export default function AdminLoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);

  const [email, setEmail] = useState("admin@maison.example");
  const [password, setPassword] = useState("MaisonAdmin123!");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch<{ access: string; refresh: string; user: User }>(
        "/auth/login/",
        {
          method: "POST",
          skipAuth: true,
          body: JSON.stringify({ email, password }),
        }
      );
      if (!res.user.is_admin_user) {
        setError("This account does not have admin access.");
        setLoading(false);
        return;
      }
      setSession(res.access, res.refresh, res.user);
      router.push("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-white px-4">
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
        <img src="/logo-dark.png" alt="DORÉLLE" className="h-5 w-auto" />
        <p className="mt-3 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-600">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-walnut" aria-hidden="true" />
          <span className="text-walnut">Owner</span> &amp; Staff
        </p>
        <h1 className="mt-2 font-serif text-3xl text-black">Owner &amp; Staff Sign In</h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="adm-email" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-700">
              Staff Email
            </label>
            <input
              id="adm-email"
              name="email"
              type="email"
              required
              autoComplete="username"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-base text-black transition-colors focus:border-black focus:outline-none"
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="adm-pass" className="text-xs uppercase tracking-wider text-neutral-700">
                Password
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((s) => !s)}
                className="text-xs text-walnut underline underline-offset-4 hover:text-black"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <input
              id="adm-pass"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-base text-black transition-colors focus:border-black focus:outline-none"
            />
          </div>
          {error && <p className="text-xs text-red-800">{error}</p>}
          <Button type="submit" variant="black" disabled={loading} className="w-full rounded-full py-4">
            {loading ? "Signing in..." : "Enter Admin Dashboard"}
          </Button>
        </form>

        <div className="mt-5 flex justify-between border-t border-neutral-200 pt-4 text-xs text-neutral-600">
          <span>Owner Demo: admin@maison.example</span>
          <Link href="/" className="text-black underline underline-offset-4 hover:text-walnut">
            Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
