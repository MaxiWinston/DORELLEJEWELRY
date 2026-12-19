"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button } from "../../../components/ui/Button";
import { apiFetch, User } from "../../../lib/api";
import { useAuthStore } from "../../../lib/auth";

export default function RegisterPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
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
        "/auth/register/",
        {
          method: "POST",
          skipAuth: true,
          body: JSON.stringify({
            full_name: fullName,
            email,
            phone,
            password,
          }),
        }
      );
      setSession(res.access, res.refresh, res.user);
      router.push("/account/orders");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not create account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="border border-clay/30 bg-ivory p-8">
        <p className="text-xs uppercase tracking-[0.2em] text-clay">DORÉLLE Client</p>
        <h1 className="mt-2 font-serif text-3xl text-espresso">Create Account</h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reg-name" className="mb-1 block text-xs uppercase tracking-wider text-walnut">
              Full Name <span aria-hidden="true">*</span>
            </label>
            <input
              id="reg-name"
              name="full_name"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="min-h-12 w-full border border-clay/40 bg-white px-3 text-base text-espresso focus:border-espresso focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="mb-1 block text-xs uppercase tracking-wider text-walnut">
              Email <span aria-hidden="true">*</span>
            </label>
            <input
              id="reg-email"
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
            <label htmlFor="reg-phone" className="mb-1 block text-xs uppercase tracking-wider text-walnut">
              Phone Number
            </label>
            <input
              id="reg-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="min-h-12 w-full border border-clay/40 bg-white px-3 text-base text-espresso focus:border-espresso focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="reg-password" className="text-xs uppercase tracking-wider text-walnut">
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
              id="reg-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              aria-describedby="reg-pw-hint"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="min-h-12 w-full border border-clay/40 bg-white px-3 text-base text-espresso focus:border-espresso focus:outline-none"
            />
            <p id="reg-pw-hint" className="mt-1 text-xs text-clay">
              At least 8 characters.
            </p>
          </div>

          {errorMsg && (
            <p role="alert" className="border border-red-300 bg-red-50 p-3 text-xs text-red-900">
              {errorMsg}
            </p>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Creating account..." : "Create Account"}
          </Button>
        </form>

        <p className="mt-6 border-t border-linen pt-4 text-center text-xs text-walnut">
          Already have an account?{" "}
          <Link href="/login" className="underline underline-offset-4 hover:text-espresso">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
