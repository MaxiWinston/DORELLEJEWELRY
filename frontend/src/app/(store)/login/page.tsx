"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button } from "../../../components/ui/Button";
import { apiFetch, User } from "../../../lib/api";
import { useAuthStore } from "../../../lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg("");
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
      setSession(res.access, res.refresh, res.user);
      router.push(res.user.is_admin_user ? "/admin" : "/account/orders");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="border border-clay/30 bg-ivory p-8">
        <p className="text-xs uppercase tracking-[0.2em] text-clay">Client Account</p>
        <h1 className="mt-2 font-serif text-3xl text-espresso">Sign In</h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-1 block text-xs uppercase tracking-wider text-walnut">
              Email <span aria-hidden="true">*</span>
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              required
              autoComplete="username"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-12 w-full border border-clay/40 bg-white px-3 text-base text-espresso focus:border-espresso focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="login-password" className="text-xs uppercase tracking-wider text-walnut">
                Password <span aria-hidden="true">*</span>
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((s) => !s)}
                className="text-xs text-walnut underline underline-offset-4 hover:text-espresso"
              >
                {showPassword ? "Hide password" : "Show password"}
              </button>
            </div>
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="min-h-12 w-full border border-clay/40 bg-white px-3 text-base text-espresso focus:border-espresso focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p role="alert" className="border border-red-300 bg-red-50 p-3 text-xs text-red-900">
              {errorMsg}
            </p>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-linen pt-4 text-xs text-walnut">
          <Link href="/register" className="underline underline-offset-4 hover:text-espresso">
            Create account
          </Link>
          <Link href="/reset-password" className="underline underline-offset-4 hover:text-espresso">
            Forgot password?
          </Link>
        </div>

        <div className="mt-6 border border-linen bg-white p-3 text-[11px] text-walnut">
          <p className="font-medium uppercase tracking-wider text-espresso">Demo Accounts</p>
          <p className="mt-1">Customer: ava@maison.example / MaisonCustomer123!</p>
          <p>Admin: admin@maison.example / MaisonAdmin123!</p>
        </div>
      </div>
    </div>
  );
}
