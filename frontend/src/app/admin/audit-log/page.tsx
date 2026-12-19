"use client";

import { useQuery } from "@tanstack/react-query";
import { DataTable } from "../../../components/admin/DataTable";
import { apiFetch, AuditLogEntry, Paginated } from "../../../lib/api";

export default function AdminAuditLogPage() {
  const { data } = useQuery({
    queryKey: ["admin-audit-logs"],
    queryFn: () => apiFetch<Paginated<AuditLogEntry>>("/audit/logs/"),
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-neutral-200 pb-4">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-500">
          <span className="h-1.5 w-1.5 rounded-full bg-walnut" aria-hidden="true" />
          Security
        </p>
        <h1 className="mt-1 font-serif text-3xl text-black">Audit Log</h1>
      </div>

      <DataTable
        caption="Audit trail"
        rows={data?.results || []}
        keyExtractor={(a) => a.id}
        columns={[
          { header: "Timestamp", render: (a) => new Date(a.created_at).toLocaleString() },
          { header: "Actor", render: (a) => a.actor_email || "System" },
          { header: "Action", render: (a) => <span className="font-medium text-black">{a.action}</span> },
          { header: "Target", render: (a) => a.target },
          { header: "Detail", render: (a) => <span className="text-xs text-neutral-600">{JSON.stringify(a.detail)}</span> },
        ]}
      />
    </div>
  );
}
