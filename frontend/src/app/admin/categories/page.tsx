"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useState } from "react";
import { DataTable } from "../../../components/admin/DataTable";
import { Button } from "../../../components/ui/Button";
import { apiFetch, Category, Paginated } from "../../../lib/api";

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => apiFetch<Paginated<Category>>("/catalog/categories/?all=1"),
  });

  const [name, setName] = useState("");
  const [position, setPosition] = useState("1");

  async function addCategory(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await apiFetch("/catalog/categories/", {
      method: "POST",
      body: JSON.stringify({ name, position: Number(position) || 0, is_visible: true }),
    });
    setName("");
    queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-neutral-200 pb-4">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-500">
          <span className="h-1.5 w-1.5 rounded-full bg-walnut" aria-hidden="true" />
          Catalog
        </p>
        <h1 className="mt-1 font-serif text-3xl text-black">Categories</h1>
      </div>

      <form onSubmit={addCategory} className="flex flex-wrap items-end gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-5 shadow-sm">
        <div className="flex-1">
          <label htmlFor="cat-name" className="mb-1 block text-xs uppercase tracking-wider text-neutral-600">
            Category Name
          </label>
          <input
            id="cat-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Anklets"
            className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
          />
        </div>
        <div className="w-28">
          <label htmlFor="cat-pos" className="mb-1 block text-xs uppercase tracking-wider text-neutral-600">
            Order
          </label>
          <input
            id="cat-pos"
            type="number"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
          />
        </div>
        <Button type="submit" variant="black" className="rounded-full">
          Add Category
        </Button>
      </form>

      <DataTable
        caption="Categories"
        rows={data?.results || []}
        keyExtractor={(c) => c.id}
        columns={[
          { header: "Name", render: (c) => c.name },
          { header: "Slug", render: (c) => c.slug },
          { header: "Pieces", render: (c) => c.product_count },
          { header: "Visible", render: (c) => (c.is_visible ? "Yes" : "Hidden") },
        ]}
      />
    </div>
  );
}
