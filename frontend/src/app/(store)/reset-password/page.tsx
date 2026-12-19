"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Button } from "../../../components/ui/Button";
import { apiFetch } from "../../../lib/api";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch<{ detail: string }>("/auth/password-reset/", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ email }),
      });
      setMsg(res.detail);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="border border-clay/30 bg-ivory p-8">
        <p className="text-xs uppercase tracking-[0.2em] text-clay">Account Recovery</p>
        <h1 className="mt-2 font-serif text-3xl text-espresso">Reset Password</h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reset-email" className="mb-1 block text-xs uppercase tracking-wider text-walnut">
              Account Email <span aria-hidden="true">*</span>
            </label>
            <input
              id="reset-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-12 w-full border border-clay/40 bg-white px-3 text-base text-espresso focus:border-espresso focus:outline-none"
            />
          </div>
          {msg && (
            <p aria-live="polite" className="border border-linen bg-white p-3 text-xs text-espresso">
              {msg}
            </p>
          )}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Sending..." : "Send Reset Link"}
          </Button>
        </form>
        <p className="mt-6 text-center text-xs text-walnut">
          <Link href="/login" className="underline underline-offset-4 hover:text-espresso">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
