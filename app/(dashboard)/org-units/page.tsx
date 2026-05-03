"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { apiGetOrgUnits } from "@/lib/api-client";
import { formatCurrency } from "@/lib/utils";
import { DataTable, type Column } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { Building2, Plus } from "lucide-react";
import type { OrgUnit, BudgetSummary } from "@/lib/types";

function BudgetBar({ budget }: { budget: BudgetSummary | null }) {
  if (!budget) return <span className="text-[var(--muted)]">—</span>;

  const pct = budget.consumed_pct;
  const color =
    pct >= 90 ? "bg-red-500" : pct >= 75 ? "bg-amber-500" : "bg-emerald-500";

  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 rounded-full bg-white/[0.06] overflow-hidden">
        <div
          className={`h-full rounded-full ${color} transition-all`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
      <span className="text-[12px] text-[var(--muted)] tabular-nums">
        {pct.toFixed(0)}%
      </span>
    </div>
  );
}

const columns: Column<OrgUnit>[] = [
  {
    key: "name",
    label: "Name",
    render: (ou) => (
      <Link
        href={`/org-units/${ou.id}`}
        className="font-medium text-[var(--foreground)] hover:text-[var(--accent)] transition-colors"
      >
        {ou.name}
      </Link>
    ),
  },
  { key: "team_count", label: "Teams" },
  { key: "agent_count", label: "Agents" },
  { key: "member_count", label: "Members" },
  {
    key: "spend",
    label: "Monthly Spend",
    render: (ou) => (
      <span className="tabular-nums">
        {ou.budget ? formatCurrency(ou.budget.consumed_cents) : "—"}
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (ou) => <BudgetBar budget={ou.budget} />,
  },
];

export default function OrgUnitsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["org-units"],
    queryFn: () => apiGetOrgUnits(),
  });

  const orgUnits = data?.data ?? [];

  return (
    <div className="px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-[var(--foreground)]">
          Org Units
        </h1>
        <Link
          href="/org-units/new"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2 text-[13px] font-medium text-white shadow hover:brightness-105 transition"
        >
          <Plus size={15} />
          Create Org Unit
        </Link>
      </div>

      {!isLoading && orgUnits.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No org units yet"
          description="Organize your firm into departments or divisions to manage budgets and teams."
          action={{ label: "Create Org Unit", href: "/org-units/new" }}
        />
      ) : (
        <DataTable
          columns={columns}
          data={orgUnits}
          loading={isLoading}
          emptyMessage="No org units found"
          rowHref={(ou) => `/org-units/${ou.id}`}
        />
      )}
    </div>
  );
}
