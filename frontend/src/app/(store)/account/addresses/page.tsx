"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useState } from "react";
import { Button } from "../../../../components/ui/Button";
import { Address, apiFetch } from "../../../../lib/api";

export default function AccountAddressesPage() {
  const queryClient = useQueryClient();
  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ["my-addresses"],
    queryFn: () => apiFetch<Address[]>("/auth/addresses/"),
  });

  const [label, setLabel] = useState("Home");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("Kumasi");
  const [region, setRegion] = useState("Ashanti");
  const [saving, setSaving] = useState(false);

  async function addAddress(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/auth/addresses/", {
        method: "POST",
        body: JSON.stringify({
          label,
          full_name: fullName,
          phone,
          line1,
          line2: "",
          city,
          region,
          country: "GH",
          is_default: addresses.length === 0,
        }),
      });
      setFullName("");
      setPhone("");
      setLine1("");
      queryClient.invalidateQueries({ queryKey: ["my-addresses"] });
    } finally {
      setSaving(false);
    }
  }

  async function removeAddress(id: number) {
    await apiFetch(`/auth/addresses/${id}/`, { method: "DELETE" });
    queryClient.invalidateQueries({ queryKey: ["my-addresses"] });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <h2 className="font-serif text-2xl text-espresso">Saved Addresses</h2>
        {isLoading ? (
          <p className="text-sm text-walnut">Loading addresses...</p>
        ) : addresses.length === 0 ? (
          <p className="border border-clay/30 bg-ivory p-6 text-sm text-walnut">
            No saved addresses yet.
          </p>
        ) : (
          addresses.map((addr) => (
            <div
              key={addr.id}
              className="flex items-start justify-between border border-clay/30 bg-ivory p-5"
            >
              <div className="space-y-1 text-sm">
                <p className="text-xs uppercase tracking-wider text-clay">
                  {addr.label || "Address"} {addr.is_default ? "· Default" : ""}
                </p>
                <p className="font-medium text-espresso">{addr.full_name}</p>
                <p className="text-walnut">{addr.line1}</p>
                <p className="text-walnut">
                  {addr.city}
                  {addr.region ? `, ${addr.region}` : ""}
                </p>
                <p className="text-xs text-clay">{addr.phone}</p>
              </div>
              <button
                type="button"
                onClick={() => removeAddress(addr.id)}
                className="text-xs uppercase tracking-wider text-clay hover:text-espresso"
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>

      <form
        onSubmit={addAddress}
        className="space-y-4 border border-clay/30 bg-ivory p-6 lg:col-span-5 lg:self-start"
      >
        <h2 className="font-serif text-2xl text-espresso">Add Address</h2>
        <div>
          <label htmlFor="addr-label" className="mb-1 block text-xs uppercase tracking-wider text-walnut">
            Label
          </label>
          <input
            id="addr-label"
            name="label"
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="min-h-11 w-full border border-clay/40 bg-white px-3 text-sm text-espresso"
          />
        </div>
        <div>
          <label htmlFor="addr-name" className="mb-1 block text-xs uppercase tracking-wider text-walnut">
            Full Name <span aria-hidden="true">*</span>
          </label>
          <input
            id="addr-name"
            name="full_name"
            type="text"
            required
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="min-h-11 w-full border border-clay/40 bg-white px-3 text-sm text-espresso"
          />
        </div>
        <div>
          <label htmlFor="addr-phone" className="mb-1 block text-xs uppercase tracking-wider text-walnut">
            Phone <span aria-hidden="true">*</span>
          </label>
          <input
            id="addr-phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="min-h-11 w-full border border-clay/40 bg-white px-3 text-sm text-espresso"
          />
        </div>
        <div>
          <label htmlFor="addr-line1" className="mb-1 block text-xs uppercase tracking-wider text-walnut">
            Street Address <span aria-hidden="true">*</span>
          </label>
          <input
            id="addr-line1"
            name="line1"
            type="text"
            required
            autoComplete="address-line1"
            value={line1}
            onChange={(e) => setLine1(e.target.value)}
            className="min-h-11 w-full border border-clay/40 bg-white px-3 text-sm text-espresso"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="addr-city" className="mb-1 block text-xs uppercase tracking-wider text-walnut">
              City <span aria-hidden="true">*</span>
            </label>
            <input
              id="addr-city"
              name="city"
              type="text"
              required
              autoComplete="address-level2"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="min-h-11 w-full border border-clay/40 bg-white px-3 text-sm text-espresso"
            />
          </div>
          <div>
            <label htmlFor="addr-region" className="mb-1 block text-xs uppercase tracking-wider text-walnut">
              Region
            </label>
            <input
              id="addr-region"
              name="region"
              type="text"
              autoComplete="address-level1"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="min-h-11 w-full border border-clay/40 bg-white px-3 text-sm text-espresso"
            />
          </div>
        </div>
        <Button type="submit" disabled={saving} className="w-full">
          {saving ? "Saving..." : "Save Address"}
        </Button>
      </form>
    </div>
  );
}
