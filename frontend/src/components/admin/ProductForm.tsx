"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiFetch, Category, Collection, Material, Product } from "../../lib/api";
import { Button } from "../ui/Button";
import { ModalDialog } from "../ui/ModalDialog";

interface VariantDraft {
  id?: number;
  size: string;
  colour: string;
  sku: string;
  stock: number;
}

export function ProductForm({
  open,
  onClose,
  product,
  categories,
  collections,
  materials,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  product: Product | null;
  categories: Category[];
  collections: Collection[];
  materials: Material[];
  onSaved: () => void;
}) {
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [categoryId, setCategoryId] = useState<number>(0);
  const [price, setPrice] = useState("0");
  const [salePrice, setSalePrice] = useState("");
  const [description, setDescription] = useState("");
  const [care, setCare] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [collectionIds, setCollectionIds] = useState<number[]>([]);
  const [materialIds, setMaterialIds] = useState<number[]>([]);
  const [variants, setVariants] = useState<VariantDraft[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (product) {
      setName(product.name);
      setSku(product.sku);
      setCategoryId(product.category?.id || categories[0]?.id || 0);
      setPrice(product.price);
      setSalePrice(product.sale_price || "");
      setDescription(product.description);
      setCare(product.care_instructions || "");
      setIsFeatured(product.is_featured);
      setIsPublished(product.is_published);
      setCollectionIds(product.collections.map((c) => c.id));
      setMaterialIds(product.materials.map((m) => m.id));
      setVariants(
        product.variants.map((v) => ({
          id: v.id,
          size: v.size,
          colour: v.colour,
          sku: v.sku,
          stock: v.stock,
        }))
      );
    } else {
      setName("");
      setSku("");
      setCategoryId(categories[0]?.id || 0);
      setPrice("1200.00");
      setSalePrice("");
      setDescription("");
      setCare("");
      setIsFeatured(false);
      setIsPublished(true);
      setCollectionIds([]);
      setMaterialIds([]);
      setVariants([{ size: "One Size", colour: "Gold", sku: "", stock: 5 }]);
    }
    setImageFile(null);
    setErrorMsg("");
  }, [product, categories, open]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setSaving(true);
    try {
      const payload = {
        name,
        sku,
        category_id: categoryId,
        collection_ids: collectionIds,
        material_ids: materialIds,
        price,
        sale_price: salePrice.trim() ? salePrice : null,
        description,
        care_instructions: care,
        is_featured: isFeatured,
        is_published: isPublished,
        variants_input: variants.filter((v) => v.sku.trim()),
      };
      const saved = product
        ? await apiFetch<Product>(`/catalog/products/${product.slug}/`, {
            method: "PATCH",
            body: JSON.stringify(payload),
          })
        : await apiFetch<Product>("/catalog/products/", {
            method: "POST",
            body: JSON.stringify(payload),
          });

      if (imageFile) {
        const fd = new FormData();
        fd.append("image", imageFile);
        fd.append("alt", saved.name);
        await apiFetch(`/catalog/products/${saved.slug}/images/`, {
          method: "POST",
          body: fd,
        });
      }

      onSaved();
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not save product.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={product ? `Edit ${product.name}` : "New Jewellery Piece"}
      maxWidthClass="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pf-name" className="mb-1 block text-xs uppercase tracking-wider text-neutral-700">
              Name *
            </label>
            <input
              id="pf-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="pf-sku" className="mb-1 block text-xs uppercase tracking-wider text-neutral-700">
              SKU *
            </label>
            <input
              id="pf-sku"
              required
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="pf-cat" className="mb-1 block text-xs uppercase tracking-wider text-neutral-700">
              Category *
            </label>
            <select
              id="pf-cat"
              required
              value={categoryId}
              onChange={(e) => setCategoryId(Number(e.target.value))}
              className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="pf-price" className="mb-1 block text-xs uppercase tracking-wider text-neutral-700">
                Price (GHS) *
              </label>
              <input
                id="pf-price"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="pf-sale" className="mb-1 block text-xs uppercase tracking-wider text-neutral-700">
                Sale Price
              </label>
              <input
                id="pf-sale"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="pf-desc" className="mb-1 block text-xs uppercase tracking-wider text-neutral-700">
            Description *
          </label>
          <textarea
            id="pf-desc"
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 bg-white p-3 text-sm text-black focus:border-black focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-1 text-xs uppercase tracking-wider text-neutral-700">Collections</p>
            <div className="flex flex-wrap gap-2">
              {collections.map((c) => (
                <label key={c.id} className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs text-black">
                  <input
                    type="checkbox"
                    checked={collectionIds.includes(c.id)}
                    onChange={(e) =>
                      setCollectionIds((prev) =>
                        e.target.checked ? [...prev, c.id] : prev.filter((id) => id !== c.id)
                      )
                    }
                    className="accent-walnut"
                  />
                  {c.name}
                </label>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1 text-xs uppercase tracking-wider text-neutral-700">Materials</p>
            <div className="flex flex-wrap gap-2">
              {materials.map((m) => (
                <label key={m.id} className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs text-black">
                  <input
                    type="checkbox"
                    checked={materialIds.includes(m.id)}
                    onChange={(e) =>
                      setMaterialIds((prev) =>
                        e.target.checked ? [...prev, m.id] : prev.filter((id) => id !== m.id)
                      )
                    }
                    className="accent-walnut"
                  />
                  {m.name}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2 border-t border-neutral-200 pt-4">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-wider text-neutral-700">Variants &amp; Stock</p>
            <Button
              variant="blackOutline"
              className="rounded-full"
              onClick={() =>
                setVariants((prev) => [
                  ...prev,
                  { size: "", colour: "", sku: `${sku || "MS"}-${prev.length + 1}`, stock: 1 },
                ])
              }
            >
              + Add Variant
            </Button>
          </div>
          {variants.map((v, idx) => (
            <div key={idx} className="grid grid-cols-4 gap-2">
              <input
                placeholder="Size"
                value={v.size}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((row, i) => (i === idx ? { ...row, size: e.target.value } : row))
                  )
                }
                className="min-h-10 rounded-xl border border-neutral-300 bg-white px-2.5 text-xs text-black"
              />
              <input
                placeholder="Colour/Finish"
                value={v.colour}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((row, i) => (i === idx ? { ...row, colour: e.target.value } : row))
                  )
                }
                className="min-h-10 rounded-xl border border-neutral-300 bg-white px-2.5 text-xs text-black"
              />
              <input
                placeholder="Variant SKU"
                value={v.sku}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((row, i) => (i === idx ? { ...row, sku: e.target.value } : row))
                  )
                }
                className="min-h-10 rounded-xl border border-neutral-300 bg-white px-2.5 text-xs text-black"
              />
              <input
                type="number"
                min={0}
                placeholder="Stock"
                value={v.stock}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((row, i) =>
                      i === idx ? { ...row, stock: Number(e.target.value) } : row
                    )
                  )
                }
                className="min-h-10 rounded-xl border border-neutral-300 bg-white px-2.5 text-xs text-black"
              />
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pf-img" className="mb-1 block text-xs uppercase tracking-wider text-neutral-700">
              Upload Image
            </label>
            <input
              id="pf-img"
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="text-xs text-neutral-700"
            />
          </div>
          <div className="flex items-center gap-5 pt-4 text-xs uppercase tracking-wider text-black">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="accent-walnut"
              />
              Published
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="accent-walnut"
              />
              Featured
            </label>
          </div>
        </div>

        {errorMsg && <p className="text-xs text-red-800">{errorMsg}</p>}

        <div className="flex justify-end gap-3 border-t border-neutral-200 pt-4">
          <Button variant="ghost" className="rounded-full text-black hover:bg-neutral-100" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="black" className="rounded-full" disabled={saving}>
            {saving ? "Saving..." : "Save Piece"}
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}
