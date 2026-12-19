"use client";

import { useQuery } from "@tanstack/react-query";
import { DataTable } from "../../../components/admin/DataTable";
import { apiFetch, formatGHS, Paginated, User } from "../../../lib/api";

interface AdminUserRow extends User {
  order_count: number;
  total_spent: string;
}

export default function AdminCustomersPage() {
  const { data } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => apiFetch<Paginated<AdminUserRow>>("/auth/users/"),
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-neutral-200 pb-4">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-500">
          <span className="h-1.5 w-1.5 rounded-full bg-walnut" aria-hidden="true" />
          Directory
        </p>
        <h1 className="mt-1 font-serif text-3xl text-black">Customers &amp; Staff</h1>
      </div>

      <DataTable
        caption="Users directory"
        rows={data?.results || []}
        keyExtractor={(u) => u.id}
        columns={[
          { header: "Name", render: (u) => u.full_name },
          { header: "Email", render: (u) => u.email },
          {
            header: "Role",
            render: (u) => (
              <span className="text-xs uppercase">
                {u.role === "super_admin" ? "Owner" : u.role.replace("_", " ")}
              </span>
            ),
          },
          { header: "Orders", render: (u) => u.order_count },
          { header: "Total Spent", render: (u) => formatGHS(u.total_spent) },
        ]}
      />
    </div>
  );
}
