"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  apiGetOrgUnit,
  apiGetOUDashboard,
  apiGetTeams,
  apiGetAgents,
  apiDeleteOrgUnit,
} from "@/lib/api-client";
import { useUIStore } from "@/stores/ui-store";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { formatCurrency, formatNumber, cn } from "@/lib/utils";
import { DataTable, type Column } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import {
  DollarSign,
  Bot,
  Users,
  User,
  ChevronRight,
} from "lucide-react";
import type { Team, Agent } from "@/lib/types";

type Tab = "overview" | "teams" | "budget" | "settings";

const tabs: { key: Tab; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "teams", label: "Teams" },
  { key: "budget", label: "Budget" },
  { key: "settings", label: "Settings" },
];

function StatCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  accent?: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[12px] text-[var(--muted)]">{label}</span>
        <div
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)]",
            accent || "bg-white/[0.04]"
          )}
        >
          <Icon size={15} className="text-[var(--muted)]" />
        </div>
      </div>
      <p className="text-2xl font-semibold text-[var(--foreground)] tabular-nums">
        {value}
      </p>
    </div>
  );
}

export default function OrgUnitDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const addToast = useUIStore((s) => s.addToast);
  const ouId = params.ouId as string;
  const [tab, setTab] = useState<Tab>("overview");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const { data: ou, isLoading: ouLoading } = useQuery({
    queryKey: ["org-unit", ouId],
    queryFn: () => apiGetOrgUnit(ouId),
    enabled: !!ouId,
  });

  const { data: dashboard } = useQuery({
    queryKey: ["ou-dashboard", ouId],
    queryFn: () => apiGetOUDashboard(ouId),
    enabled: !!ouId,
  });

  const { data: teamsData } = useQuery({
    queryKey: ["teams", ouId],
    queryFn: () => apiGetTeams(ouId),
    enabled: !!ouId,
  });

  const { data: agentsData } = useQuery({
    queryKey: ["agents", ouId],
    queryFn: () =>
      apiGetAgents({ scope_type: "org_unit", scope_id: ouId }),
    enabled: !!ouId,
  });

  const deleteMutation = useMutation({
    mutationFn: () => apiDeleteOrgUnit(ouId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org-units"] });
      addToast("success", "Org unit deleted");
      router.push("/org-units");
    },
    onError: () => {
      addToast("error", "Failed to delete org unit");
    },
  });

  if (ouLoading || !ou) {
    return (
      <div className="px-6 py-6">
        <div className="h-8 w-40 rounded-lg bg-white/[0.04] animate-pulse mb-6" />
        <div className="grid grid-cols-4 gap-4 mb-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-white/[0.04] animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  const teams = teamsData?.data ?? [];
  const agents = agentsData?.data ?? [];
  const budget = ou.budget;

  const teamColumns: Column<Team>[] = [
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
      label: "Spend",
      render: (team) =>
        team.budget ? formatCurrency(team.budget.consumed_cents) : "—",
    },
    {
      key: "status",
      label: "Budget",
      render: (team) =>
        team.budget ? (
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-16 rounded-full bg-white/[0.06] overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full",
                  team.budget.consumed_pct >= 90
                    ? "bg-red-500"
                    : team.budget.consumed_pct >= 75
                      ? "bg-amber-500"
                      : "bg-emerald-500"
                )}
                style={{
                  width: `${Math.min(team.budget.consumed_pct, 100)}%`,
                }}
              />
            </div>
            <span className="text-[12px] text-[var(--muted)] tabular-nums">
              {team.budget.consumed_pct.toFixed(0)}%
            </span>
          </div>
        ) : (
          "—"
        ),
    },
  ];

  const agentColumns: Column<Agent>[] = [
    {
      key: "name",
      label: "Name",
      render: (agent) => (
        <span className="font-medium">{agent.name}</span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (agent) => <StatusBadge status={agent.status} />,
    },
    {
      key: "calls",
      label: "Calls (MTD)",
      render: (agent) => (
        <span className="tabular-nums">
          {formatNumber(agent.calls_this_month)}
        </span>
      ),
    },
    {
      key: "cost",
      label: "Cost (MTD)",
      render: (agent) => (
        <span className="tabular-nums">
          {formatCurrency(agent.cost_this_month_cents)}
        </span>
      ),
    },
    {
      key: "budget_pct",
      label: "Budget %",
      render: (agent) => (
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-12 rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full",
                agent.budget_consumed_pct >= 90
                  ? "bg-red-500"
                  : agent.budget_consumed_pct >= 75
                    ? "bg-amber-500"
                    : "bg-emerald-500"
              )}
              style={{
                width: `${Math.min(agent.budget_consumed_pct, 100)}%`,
              }}
            />
          </div>
          <span className="text-[12px] text-[var(--muted)] tabular-nums">
            {agent.budget_consumed_pct.toFixed(0)}%
          </span>
        </div>
      ),
    },
  ];

  return (
    <div className="px-6 py-6">
      <div className="flex items-center gap-1.5 text-[12px] text-[var(--muted)] mb-4">
        <Link
          href="/org-units"
          className="hover:text-[var(--foreground)] transition-colors"
        >
          Org Units
        </Link>
        <ChevronRight size={12} />
        <span className="text-[var(--foreground)] font-medium">{ou.name}</span>
      </div>

      <h1 className="text-xl font-semibold text-[var(--foreground)] mb-6">
        {ou.name}
      </h1>

      <div className="flex items-center gap-6 border-b border-[var(--border)] mb-6">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "pb-3 text-[13px] font-medium transition-colors",
              tab === t.key
                ? "text-[var(--foreground)] border-b-2 border-[var(--accent)] -mb-px"
                : "text-[var(--muted)] hover:text-[var(--foreground)]"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Spend"
              value={budget ? formatCurrency(budget.consumed_cents) : "—"}
              icon={DollarSign}
              accent="bg-emerald-500/10"
            />
            <StatCard
              label="Active Agents"
              value={
                dashboard
                  ? `${dashboard.active_agents} / ${dashboard.total_agents}`
                  : `${ou.agent_count}`
              }
              icon={Bot}
              accent="bg-blue-500/10"
            />
            <StatCard
              label="Teams"
              value={String(ou.team_count)}
              icon={Users}
              accent="bg-purple-500/10"
            />
            <StatCard
              label="Members"
              value={String(ou.member_count)}
              icon={User}
              accent="bg-amber-500/10"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-semibold text-[var(--foreground)]">
                Teams
              </h2>
              <Link
                href={`/teams/new`}
                className="text-[12px] text-[var(--accent)] hover:underline"
              >
                + Add team
              </Link>
            </div>
            {teams.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-8 text-center text-[13px] text-[var(--muted)]">
                No teams in this org unit
              </div>
            ) : (
              <DataTable
                columns={teamColumns}
                data={teams}
                rowHref={(t) => `/teams/${t.id}`}
              />
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-semibold text-[var(--foreground)]">
                Agents
              </h2>
            </div>
            {agents.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-8 text-center text-[13px] text-[var(--muted)]">
                No agents scoped to this org unit
              </div>
            ) : (
              <DataTable columns={agentColumns} data={agents} />
            )}
          </div>
        </div>
      )}

      {tab === "teams" && (
        <DataTable
          columns={teamColumns}
          data={teams}
          loading={false}
          emptyMessage="No teams in this org unit"
          rowHref={(t) => `/teams/${t.id}`}
        />
      )}

      {tab === "budget" && (
        <div className="max-w-2xl">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-xl space-y-5">
            <h3 className="text-[15px] font-semibold text-[var(--foreground)]">
              Budget
            </h3>

            {budget ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[12px] text-[var(--muted)]">
                      Allocated
                    </p>
                    <p className="text-lg font-semibold text-[var(--foreground)]">
                      {formatCurrency(budget.allocated_cents)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] text-[var(--muted)]">
                      Consumed
                    </p>
                    <p className="text-lg font-semibold text-[var(--foreground)]">
                      {formatCurrency(budget.consumed_cents)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] text-[var(--muted)]">
                      Remaining
                    </p>
                    <p className="text-lg font-semibold text-[var(--foreground)]">
                      {formatCurrency(budget.remaining_cents)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] text-[var(--muted)]">
                      Consumed %
                    </p>
                    <p
                      className={cn(
                        "text-lg font-semibold",
                        budget.consumed_pct >= 90
                          ? "text-red-400"
                          : budget.consumed_pct >= 75
                            ? "text-amber-400"
                            : "text-emerald-400"
                      )}
                    >
                      {budget.consumed_pct.toFixed(1)}%
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[12px] mb-1">
                    <span className="text-[var(--muted)]">Usage</span>
                    <span className="text-[var(--muted)] tabular-nums">
                      {budget.consumed_pct.toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        budget.consumed_pct >= 90
                          ? "bg-red-500"
                          : budget.consumed_pct >= 75
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                      )}
                      style={{
                        width: `${Math.min(budget.consumed_pct, 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="text-[12px] text-[var(--muted)]">
                  Period: {budget.period}
                </div>
              </>
            ) : (
              <p className="text-[13px] text-[var(--muted)]">
                No budget configured for this org unit. It inherits from the
                firm default.
              </p>
            )}
          </div>
        </div>
      )}

      {tab === "settings" && (
        <div className="max-w-2xl space-y-6">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-xl space-y-4">
            <h3 className="text-[15px] font-semibold text-[var(--foreground)]">
              Org Unit Details
            </h3>
            <div>
              <label className="block text-[12px] font-medium text-[var(--muted)] mb-1">
                Name
              </label>
              <input
                defaultValue={ou.name}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[var(--muted)] mb-1">
                Description
              </label>
              <textarea
                defaultValue={ou.description || ""}
                rows={3}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none"
              />
            </div>
            <div className="flex justify-end">
              <Link
                href={`/org-units/${ouId}/edit`}
                className="rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2 text-[13px] font-medium text-white shadow hover:brightness-105 transition"
              >
                Edit Details
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.03] p-6 backdrop-blur-xl">
            <h3 className="text-[15px] font-semibold text-red-400 mb-2">
              Danger Zone
            </h3>
            <p className="text-[13px] text-[var(--muted)] mb-4">
              Permanently delete this org unit and all associated data.
            </p>
            <button
              onClick={() => setShowDeleteDialog(true)}
              className="rounded-xl border border-red-500/30 px-4 py-2 text-[13px] font-medium text-red-400 hover:bg-red-500/10 transition"
            >
              Delete Org Unit
            </button>
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={() => deleteMutation.mutate()}
        title="Delete Org Unit"
        description={`This will permanently delete ${ou.name} and all its teams. This action cannot be undone.`}
        confirmLabel="Delete"
        destructive
        requireTyping={ou.name}
      />
    </div>
  );
}
