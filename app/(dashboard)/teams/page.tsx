"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiGetTeams } from "@/lib/api-client";
import { useScopeStore } from "@/stores/scope-store";
import { formatCurrency } from "@/lib/utils";
import { DataTable, type Column } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { Users, Plus } from "lucide-react";
import type { Team, BudgetSummary } from "@/lib/types";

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

const columns: Column<Team>[] = [
  {
    key: "name",
    label: "Name",
    render: (team) => (
      <Link
        href={`/teams/${team.id}`}
        className="font-medium text-[var(--foreground)] hover:text-[var(--accent)] transition-colors"
      >
        {team.name}
      </Link>
    ),
  },
  { key: "member_count", label: "Members" },
  { key: "agent_count", label: "Agents" },
  {
    key: "spend",
    label: "Monthly Spend",
    render: (team) => (
      <span className="tabular-nums">
        {team.budget ? formatCurrency(team.budget.consumed_cents) : "—"}
      </span>
    ),
  },
  {
    key: "status",
    label: "Budget",
    render: (team) => <BudgetBar budget={team.budget} />,
  },
];

export default function TeamsPage() {
  const router = useRouter();
  const activeScope = useScopeStore((s) => s.activeScope);

  useEffect(() => {
    if (activeScope?.type === "team") {
      router.replace(`/teams/${activeScope.id}`);
    }
  }, [activeScope, router]);

  const ouId =
    activeScope?.type === "org_unit" ? activeScope.id : undefined;

  const { data, isLoading } = useQuery({
    queryKey: ["teams", ouId ?? "all"],
    queryFn: () => apiGetTeams(ouId),
  });

  const teams = data?.data ?? [];

  if (activeScope?.type === "team") {
    return (
      <div className="px-6 py-6 flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--accent)]" />
      </div>
    );
  }

  return (
    <div className="px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-[var(--foreground)]">
            Teams
          </h1>
          {activeScope?.type === "org_unit" && (
            <p className="text-[12px] text-[var(--muted)] mt-0.5">
              Showing teams in {activeScope.name}
            </p>
          )}
        </div>
        <Link
          href="/teams/new"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2 text-[13px] font-medium text-white shadow hover:brightness-105 transition"
        >
          <Plus size={15} />
          Create Team
        </Link>
      </div>

      {!isLoading && teams.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No teams yet"
          description={
            activeScope?.type === "org_unit"
              ? `No teams in ${activeScope.name}. Create one to get started.`
              : "Select an org unit from the sidebar scope selector."
          }
          action={{ label: "Create Team", href: "/teams/new" }}
        />
      ) : (
        <DataTable
          columns={columns}
          data={teams}
          loading={isLoading}
          emptyMessage="No teams found"
          rowHref={(team) => `/teams/${team.id}`}
        />
      )}
    </div>
  );
}
