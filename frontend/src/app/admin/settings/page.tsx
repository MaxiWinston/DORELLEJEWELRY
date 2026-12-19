"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useEffect, useState } from "react";
import { Button } from "../../../components/ui/Button";
import { apiFetch, SiteSettings } from "../../../lib/api";

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ["cms-settings"],
    queryFn: () => apiFetch<SiteSettings>("/cms/settings/"),
  });

  const [announcementText, setAnnouncementText] = useState("");
  const [announcementActive, setAnnouncementActive] = useState(true);
  const [aboutTitle, setAboutTitle] = useState("");
  const [aboutBody, setAboutBody] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactAddress, setContactAddress] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    if (data) {
      setAnnouncementText(data.announcement_text || "");
      setAnnouncementActive(Boolean(data.announcement_active));
      setAboutTitle(data.about_title || "");
      setAboutBody(data.about_body || "");
      setContactEmail(data.contact_email || "");
      setContactPhone(data.contact_phone || "");
      setContactAddress(data.contact_address || "");
    }
  }, [data]);

  async function saveSettings(e: FormEvent) {
    e.preventDefault();
    setSavedMsg("");
    await apiFetch("/cms/settings/", {
      method: "PATCH",
      body: JSON.stringify({
        announcement_text: announcementText,
        announcement_active: announcementActive,
        about_title: aboutTitle,
        about_body: aboutBody,
        contact_email: contactEmail,
        contact_phone: contactPhone,
        contact_address: contactAddress,
      }),
    });
    setSavedMsg("Settings saved.");
    queryClient.invalidateQueries({ queryKey: ["cms-settings"] });
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="border-b border-neutral-200 pb-4">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-500">
          <span className="h-1.5 w-1.5 rounded-full bg-walnut" aria-hidden="true" />
          Configuration
        </p>
        <h1 className="mt-1 font-serif text-3xl text-black">Store Settings</h1>
      </div>

      <form onSubmit={saveSettings} className="space-y-5 rounded-2xl border border-neutral-200 bg-neutral-50 p-6 shadow-sm">
        <div className="space-y-2">
          <label htmlFor="st-ann" className="block text-xs uppercase tracking-wider text-neutral-600">
            Announcement Bar Text
          </label>
          <input
            id="st-ann"
            value={announcementText}
            onChange={(e) => setAnnouncementText(e.target.value)}
            className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
          />
          <label className="inline-flex items-center gap-2 text-xs text-black">
            <input
              type="checkbox"
              checked={announcementActive}
              onChange={(e) => setAnnouncementActive(e.target.checked)}
              className="accent-walnut"
            />
            Show announcement bar
          </label>
        </div>

        <div>
          <label htmlFor="st-about-t" className="mb-1 block text-xs uppercase tracking-wider text-neutral-600">
            About Title
          </label>
          <input
            id="st-about-t"
            value={aboutTitle}
            onChange={(e) => setAboutTitle(e.target.value)}
            className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="st-about-b" className="mb-1 block text-xs uppercase tracking-wider text-neutral-600">
            About Story
          </label>
          <textarea
            id="st-about-b"
            rows={4}
            value={aboutBody}
            onChange={(e) => setAboutBody(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 bg-white p-3 text-sm text-black focus:border-black focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="st-email" className="mb-1 block text-xs uppercase tracking-wider text-neutral-600">
              Contact Email
            </label>
            <input
              id="st-email"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="st-phone" className="mb-1 block text-xs uppercase tracking-wider text-neutral-600">
              Contact Phone
            </label>
            <input
              id="st-phone"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="st-addr" className="mb-1 block text-xs uppercase tracking-wider text-neutral-600">
            Base Location
          </label>
          <textarea
            id="st-addr"
            rows={2}
            value={contactAddress}
            onChange={(e) => setContactAddress(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 bg-white p-3 text-sm text-black focus:border-black focus:outline-none"
          />
        </div>

        {savedMsg && <p className="text-xs text-emerald-800">{savedMsg}</p>}
        <Button type="submit" variant="black" className="rounded-full">
          Save Store Settings
        </Button>
      </form>
    </div>
  );
}
