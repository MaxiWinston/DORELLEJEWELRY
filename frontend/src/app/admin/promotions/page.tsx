"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useState } from "react";
import { DataTable } from "../../../components/admin/DataTable";
import { Button } from "../../../components/ui/Button";
import { apiFetch, DiscountCode, formatGHS, Paginated } from "../../../lib/api";

export default function AdminPromotionsPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin-promos"],
    queryFn: () => apiFetch<Paginated<DiscountCode>>("/promotions/codes/"),
  });

  const [code, setCode] = useState("");
  const [kind, setKind] = useState<"percent" | "fixed">("percent");
  const [value, setValue] = useState("10");
  const [minPurchase, setMinPurchase] = useState("500");

  async function addPromo(e: FormEvent) {
    e.preventDefault();
    await apiFetch("/promotions/codes/", {
      method: "POST",
      body: JSON.stringify({
        code: code.toUpperCase(),
        kind,
        value,
        min_purchase: minPurchase,
        is_active: true,
      }),
    });
    setCode("");
    queryClient.invalidateQueries({ queryKey: ["admin-promos"] });
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-neutral-200 pb-4">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-500">
          <span className="h-1.5 w-1.5 rounded-full bg-walnut" aria-hidden="true" />
          Marketing
        </p>
        <h1 className="mt-1 font-serif text-3xl text-black">Discount Codes</h1>
      </div>

      <form onSubmit={addPromo} className="grid gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-5 shadow-sm sm:grid-cols-5">
        <input
          required
          placeholder="CODE (e.g. GOLD15)"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="min-h-11 rounded-xl border border-neutral-300 bg-white px-3 text-sm uppercase text-black focus:border-black focus:outline-none"
        />
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value as "percent" | "fixed")}
          className="min-h-11 rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
        >
          <option value="percent">Percent (%)</option>
          <option value="fixed">Fixed (GHS)</option>
        </select>
        <input
          required
          placeholder="Value"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="min-h-11 rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
        />
        <input
          placeholder="Min Spend"
          value={minPurchase}
          onChange={(e) => setMinPurchase(e.target.value)}
          className="min-h-11 rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
        />
        <Button type="submit" variant="black" className="rounded-full">
          Create Code
        </Button>
      </form>

      <DataTable
        caption="Discount codes"
        rows={data?.results || []}
        keyExtractor={(d) => d.id}
        columns={[
          { header: "Code", render: (d) => <span className="font-medium">{d.code}</span> },
          {
            header: "Discount",
            render: (d) =>
              d.kind === "percent" ? `${d.value}%` : formatGHS(d.value),
          },
          { header: "Min Purchase", render: (d) => formatGHS(d.min_purchase) },
          { header: "Used", render: (d) => `${d.times_used}${d.usage_limit ? ` / ${d.usage_limit}` : ""}` },
          { header: "Active", render: (d) => (d.is_active ? "Active" : "Paused") },
        ]}
      />
    </div>
  );
}
