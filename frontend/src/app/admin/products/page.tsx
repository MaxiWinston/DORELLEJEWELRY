"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { DataTable } from "../../../components/admin/DataTable";
import { ProductForm } from "../../../components/admin/ProductForm";
import { Button } from "../../../components/ui/Button";
import {
  apiFetch,
  Category,
  Collection,
  formatGHS,
  Material,
  Paginated,
  Product,
} from "../../../lib/api";

export default function AdminProductsPage() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Product | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [showSamples, setShowSamples] = useState(false);

  const { data: productsData } = useQuery({
    queryKey: ["admin-products", showSamples],
    queryFn: () =>
      apiFetch<Paginated<Product>>(`/catalog/products/?include_unpublished=1${showSamples ? "" : "&is_demo=false"}`),
  });
  const { data: categoriesData } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => apiFetch<Paginated<Category>>("/catalog/categories/?all=1"),
  });
  const { data: collectionsData } = useQuery({
    queryKey: ["admin-collections"],
    queryFn: () => apiFetch<Paginated<Collection>>("/catalog/collections/?all=1"),
  });
  const { data: materials = [] } = useQuery({
    queryKey: ["materials"],
    queryFn: () => apiFetch<Material[]>("/catalog/materials/"),
  });

  const products = productsData?.results || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-4">
        <div>
          <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-500">
            <span className="h-1.5 w-1.5 rounded-full bg-walnut" aria-hidden="true" />
            Catalog
          </p>
          <h1 className="mt-1 font-serif text-3xl text-black">Products &amp; Stock</h1>
        </div>
        <Button
          variant="black"
          className="rounded-full"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          + New Piece
        </Button>
      </div>

      <label className="inline-flex items-center gap-2 text-sm text-neutral-600">
        <input
          type="checkbox"
          checked={showSamples}
          onChange={(e) => setShowSamples(e.target.checked)}
        />
        Show sample products
      </label>

      <DataTable
        caption="Products catalog"
        rows={products}
        keyExtractor={(p) => p.id}
        columns={[
          {
            header: "Piece",
            render: (p) => (
              <div>
                <p className="font-medium text-black">{p.name}</p>
                <p className="text-xs text-neutral-500">{p.sku}</p>
              </div>
            ),
          },
          { header: "Category", render: (p) => p.category?.name || "—" },
          { header: "Price", render: (p) => formatGHS(p.effective_price) },
          {
            header: "Stock",
            render: (p) => (
              <span className={p.total_stock <= 3 ? "font-medium text-walnut" : "text-neutral-700"}>
                {p.total_stock} ({p.variants.length} var)
              </span>
            ),
          },
          {
            header: "Status",
            render: (p) => (
              <span className="text-xs uppercase tracking-wider text-walnut">
                {p.is_published ? "Published" : "Draft"}
                {p.is_featured ? " · Featured" : ""}
              </span>
            ),
          },
          {
            header: "Actions",
            render: (p) => (
              <button
                type="button"
                onClick={() => {
                  setEditing(p);
                  setFormOpen(true);
                }}
                className="text-xs uppercase tracking-wider text-walnut underline underline-offset-4 hover:text-black"
              >
                Edit
              </button>
            ),
          },
        ]}
      />

      <ProductForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        product={editing}
        categories={categoriesData?.results || []}
        collections={collectionsData?.results || []}
        materials={materials}
        onSaved={() => queryClient.invalidateQueries({ queryKey: ["admin-products"] })}
      />
    </div>
  );
}
