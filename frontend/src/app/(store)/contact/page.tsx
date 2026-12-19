"use client";

import { useQuery } from "@tanstack/react-query";
import { FormEvent, useState } from "react";
import { Button } from "../../../components/ui/Button";
import { apiFetch, SiteSettings } from "../../../lib/api";

export default function ContactPage() {
  const { data: settings } = useQuery({
    queryKey: ["cms-settings"],
    queryFn: () => apiFetch<SiteSettings>("/cms/settings/", { skipAuth: true }),
  });

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatusMsg("");
    setErrorMsg("");
    setSending(true);
    try {
      const res = await apiFetch<{ detail: string }>("/cms/contact/", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ name, email, message }),
      });
      setStatusMsg(res.detail);
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not send message.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="space-y-6 rounded-2xl border border-neutral-200 bg-neutral-50 p-8 shadow-sm md:col-span-5 md:self-start">
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-600">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-walnut" aria-hidden="true" />
            <span className="text-walnut">Concierge</span>
          </p>
          <h1 className="font-serif text-4xl text-black">Contact the Atelier</h1>
          <p className="text-sm leading-relaxed text-neutral-700">
            For bespoke bridal inquiries, virtual ring sizing assistance, or delivery support from our Kumasi online team.
          </p>
          <dl className="space-y-3 border-t border-neutral-200 pt-4 text-sm">
            <div>
              <dt className="text-xs uppercase tracking-wider text-neutral-500">Based In</dt>
              <dd className="text-black">{settings?.contact_address || "Kumasi, Ashanti Region, Ghana (Online Only)"}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-neutral-500">Email</dt>
              <dd className="text-black">{settings?.contact_email || "atelier@dorelle.example"}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-neutral-500">Telephone</dt>
              <dd className="text-black">{settings?.contact_phone || "+233 30 255 0190"}</dd>
            </div>
          </dl>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm md:col-span-7"
        >
          <div>
            <label htmlFor="contact-name" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-700">
              Full Name <span aria-hidden="true">*</span>
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-base text-black transition-colors focus:border-black focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-700">
              Email <span aria-hidden="true">*</span>
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-base text-black transition-colors focus:border-black focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="contact-message" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-700">
              Message <span aria-hidden="true">*</span>
            </label>
            <textarea
              id="contact-message"
              name="message"
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 bg-white p-4 text-base text-black transition-colors focus:border-black focus:outline-none"
            />
          </div>
          <div aria-live="polite" className="text-xs">
            {statusMsg && <p className="text-walnut">{statusMsg}</p>}
            {errorMsg && <p className="text-red-800">{errorMsg}</p>}
          </div>
          <Button type="submit" variant="black" disabled={sending} className="w-full rounded-full py-4">
            {sending ? "Sending..." : "Send Message"}
          </Button>
        </form>
      </div>
    </div>
  );
}
