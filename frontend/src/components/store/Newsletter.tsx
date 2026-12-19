"use client";

import { FormEvent, useId, useState } from "react";
import { apiFetch } from "../../lib/api";

export function Newsletter() {
  const inputId = useId();
  const [email, setEmail] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    if (!email.trim()) return;
    setLoading(true);
    try {
      await apiFetch("/cms/newsletter/", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ email }),
      });
      setStatusMsg("Welcome to the DORÉLLE private list.");
      setEmail("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not subscribe.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3" aria-label="Newsletter signup">
      <label
        htmlFor={inputId}
        className="block text-xs uppercase tracking-[0.18em] text-linen"
      >
        Private Atelier Dispatch
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={inputId}
          name="email"
          type="email"
          required
          autoComplete="email"
          spellCheck={false}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="min-h-12 flex-1 border border-clay/50 bg-espresso/60 px-4 text-sm text-ivory placeholder:text-linen/60 focus:border-ivory focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="min-h-12 bg-ivory px-6 text-xs font-medium uppercase tracking-[0.18em] text-espresso transition-colors hover:bg-linen disabled:opacity-60"
        >
          {loading ? "Joining..." : "Join"}
        </button>
      </div>
      <div aria-live="polite" className="min-h-5 text-xs">
        {statusMsg && <p className="text-linen">{statusMsg}</p>}
        {errorMsg && <p className="text-red-200">{errorMsg}</p>}
      </div>
    </form>
  );
}
