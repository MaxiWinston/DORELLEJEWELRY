"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useState } from "react";
import { DataTable } from "../../../components/admin/DataTable";
import { Button } from "../../../components/ui/Button";
import { apiFetch, Collection, Paginated } from "../../../lib/api";

export default function AdminCollectionsPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin-collections"],
    queryFn: () => apiFetch<Paginated<Collection>>("/catalog/collections/?all=1"),
  });

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  async function addCollection(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await apiFetch("/catalog/collections/", {
      method: "POST",
      body: JSON.stringify({ name, description, is_visible: true }),
    });
    setName("");
    setDescription("");
    queryClient.invalidateQueries({ queryKey: ["admin-collections"] });
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-neutral-200 pb-4">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-500">
          <span className="h-1.5 w-1.5 rounded-full bg-walnut" aria-hidden="true" />
          Catalog
        </p>
        <h1 className="mt-1 font-serif text-3xl text-black">Collections</h1>
      </div>

      <form onSubmit={addCollection} className="grid gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-5 shadow-sm sm:grid-cols-3">
        <div>
          <label htmlFor="col-name" className="mb-1 block text-xs uppercase tracking-wider text-neutral-600">
            Collection Name
          </label>
          <input
            id="col-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="col-desc" className="mb-1 block text-xs uppercase tracking-wider text-neutral-600">
            Description
          </label>
          <input
            id="col-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
          />
        </div>
        <div className="flex items-end">
          <Button type="submit" variant="black" className="w-full rounded-full">
            Add Collection
          </Button>
        </div>
      </form>

      <DataTable
        caption="Collections"
        rows={data?.results || []}
        keyExtractor={(c) => c.id}
        columns={[
          { header: "Name", render: (c) => c.name },
          { header: "Slug", render: (c) => c.slug },
          { header: "Pieces", render: (c) => c.product_count },
          { header: "Description", render: (c) => c.description || "—" },
        ]}
      />
    </div>
  );
}
