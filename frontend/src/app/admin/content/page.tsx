"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useState } from "react";
import { Button } from "../../../components/ui/Button";
import { apiFetch, Banner, Testimonial } from "../../../lib/api";

export default function AdminContentPage() {
  const queryClient = useQueryClient();
  const { data: banners = [] } = useQuery({
    queryKey: ["admin-banners"],
    queryFn: () => apiFetch<Banner[]>("/cms/banners/?all=1"),
  });
  const { data: testimonials = [] } = useQuery({
    queryKey: ["admin-testimonials"],
    queryFn: () => apiFetch<Testimonial[]>("/cms/testimonials/?all=1"),
  });

  const [author, setAuthor] = useState("");
  const [body, setBody] = useState("");

  async function addTestimonial(e: FormEvent) {
    e.preventDefault();
    await apiFetch("/cms/testimonials/", {
      method: "POST",
      body: JSON.stringify({ author, rating: 5, body, is_published: true }),
    });
    setAuthor("");
    setBody("");
    queryClient.invalidateQueries({ queryKey: ["admin-testimonials"] });
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-neutral-200 pb-4">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-500">
          <span className="h-1.5 w-1.5 rounded-full bg-walnut" aria-hidden="true" />
          CMS
        </p>
        <h1 className="mt-1 font-serif text-3xl text-black">Banners &amp; Testimonials</h1>
      </div>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl text-black">Campaign Banners</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {banners.map((b) => (
            <div key={b.id} className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 shadow-sm">
              <p className="text-xs uppercase tracking-wider text-walnut">{b.slot}</p>
              <p className="mt-1 font-serif text-xl text-black">{b.headline}</p>
              <p className="mt-1 text-sm text-neutral-600">{b.subtext}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl text-black">Client Testimonials</h2>
        <form onSubmit={addTestimonial} className="grid gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-5 shadow-sm sm:grid-cols-4">
          <input
            required
            placeholder="Client Name"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="min-h-11 rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
          />
          <input
            required
            placeholder="Quote"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="min-h-11 rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none sm:col-span-2"
          />
          <Button type="submit" variant="black" className="rounded-full">
            Add Testimonial
          </Button>
        </form>

        <div className="grid gap-4 md:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.id} className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 shadow-sm">
              <p className="text-sm text-neutral-700">“{t.body}”</p>
              <p className="mt-3 text-xs uppercase tracking-wider text-black">— {t.author}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
