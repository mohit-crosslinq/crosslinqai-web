"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { apiGetUsers } from "@/lib/api-client";
import { formatDate } from "@/lib/utils";
import { DataTable, type Column } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { UserPlus } from "lucide-react";
import type { User } from "@/lib/types";

const columns: Column<User>[] = [
  {
    key: "name",
    label: "Name",
    render: (user) => (
      <Link
        href={`/individuals/${user.id}`}
        className="font-medium text-[var(--foreground)] hover:text-[var(--accent)] transition-colors"
      >
        {user.name}
      </Link>
    ),
  },
  {
    key: "email",
    label: "Email",
    render: (user) => (
      <span className="text-[var(--muted)]">{user.email}</span>
    ),
  },
  {
    key: "firm_role",
    label: "Firm Role",
    render: (user) => (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-2.5 py-0.5 text-[11px] font-medium capitalize"
        style={{
          color: user.firm_role === "ADMIN" ? "#818cf8" : "var(--muted)",
          backgroundColor: user.firm_role === "ADMIN" ? "rgba(129,140,248,0.1)" : "rgba(255,255,255,0.04)",
        }}
      >
        {user.firm_role}
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (user) => <StatusBadge status={user.status} />,
  },
  {
    key: "teams",
    label: "Teams",
    render: (user) => {
      const teamNames = (user.memberships || [])
        .filter((m) => m.entity_type === "team")
        .map((m) => m.entity_id);
      return (
        <span className="text-[var(--muted)] text-[12px] max-w-[180px] truncate block">
          {teamNames.length > 0 ? teamNames.join(", ") : "—"}
        </span>
      );
    },
  },
  {
    key: "joined",
    label: "Joined",
    render: (user) => (
      <span className="text-[var(--muted)] tabular-nums">
        {formatDate(user.created_at)}
      </span>
    ),
  },
];

export default function IndividualsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: () => apiGetUsers(),
  });

  const users = data?.data ?? [];

  return (
    <div className="px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-[var(--foreground)]">
            Individuals
          </h1>
          <p className="text-[12px] text-[var(--muted)] mt-0.5">
            Manage team members and their access
          </p>
        </div>
        <Link
          href="/individuals/invite"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2 text-[13px] font-medium text-white shadow hover:brightness-105 transition"
        >
          <UserPlus size={15} />
          Invite
        </Link>
      </div>

      {!isLoading && users.length === 0 ? (
        <EmptyState
          icon={UserPlus}
          title="No individuals yet"
          description="Invite team members to get started."
          action={{ label: "Invite Members", href: "/individuals/invite" }}
        />
      ) : (
        <DataTable
          columns={columns}
          data={users}
          loading={isLoading}
          emptyMessage="No individuals found"
          rowHref={(user) => `/individuals/${user.id}`}
        />
      )}
    </div>
  );
}
