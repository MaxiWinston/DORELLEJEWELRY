"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch, SiteSettings } from "../../lib/api";

export function AnnouncementBar() {
  const { data } = useQuery({
    queryKey: ["cms-settings"],
    queryFn: () => apiFetch<SiteSettings>("/cms/settings/", { skipAuth: true }),
  });

  if (!data?.announcement_active || !data?.announcement_text) return null;

  return (
    <div className="bg-espresso px-4 py-2 text-center text-[11px] uppercase tracking-[0.2em] text-ivory">
      {data.announcement_text}
    </div>
  );
}
