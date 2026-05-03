"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  apiGetTeam,
  apiGetTeamDashboard,
  apiGetAgents,
  apiGetUsers,
  apiDeleteTeam,
  apiAddTeamMember,
  apiRemoveTeamMember,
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
  Shield,
  Plus,
  X,
} from "lucide-react";
import type { Agent, MembershipRole } from "@/lib/types";

type Tab = "overview" | "members" | "agents" | "budget" | "settings";

const tabs: { key: Tab; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "members", label: "Members" },
  { key: "agents", label: "Agents" },
  { key: "budget", label: "Budget" },
  { key: "settings", label: "Settings" },
];

const roleOptions: { value: MembershipRole; label: string }[] = [
  { value: "OWNER", label: "Owner" },
  { value: "MANAGER", label: "Manager" },
  { value: "VIEWER", label: "Viewer" },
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

export default function TeamDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const addToast = useUIStore((s) => s.addToast);
  const teamId = params.teamId as string;
  const [tab, setTab] = useState<Tab>("overview");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberId, setNewMemberId] = useState("");
  const [newMemberRole, setNewMemberRole] =
    useState<MembershipRole>("VIEWER");

  const { data: team, isLoading: teamLoading } = useQuery({
    queryKey: ["team", teamId],
    queryFn: () => apiGetTeam(teamId),
    enabled: !!teamId,
  });

  const { data: dashboard } = useQuery({
    queryKey: ["team-dashboard", teamId],
    queryFn: () => apiGetTeamDashboard(teamId),
    enabled: !!teamId,
  });

  const { data: agentsData } = useQuery({
    queryKey: ["agents", teamId],
    queryFn: () => apiGetAgents({ scope_type: "team", scope_id: teamId }),
    enabled: !!teamId,
  });

  const { data: usersData } = useQuery({
    queryKey: ["users"],
    queryFn: () => apiGetUsers(),
  });

  const deleteMutation = useMutation({
    mutationFn: () => apiDeleteTeam(teamId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teams"] });
      addToast("success", "Team deleted");
      router.push("/teams");
    },
    onError: () => {
      addToast("error", "Failed to delete team");
    },
  });

  const addMemberMutation = useMutation({
    mutationFn: (data: { user_id: string; role: string }) =>
      apiAddTeamMember(teamId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      addToast("success", "Member added");
      setShowAddMember(false);
      setNewMemberId("");
      setNewMemberRole("VIEWER");
    },
    onError: () => {
      addToast("error", "Failed to add member");
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: (userId: string) => apiRemoveTeamMember(teamId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      addToast("success", "Member removed");
    },
    onError: () => {
      addToast("error", "Failed to remove member");
    },
  });

  if (teamLoading || !team) {
    return (
      <div className="px-6 py-6">
        <div className="h-8 w-40 rounded-lg bg-white/[0.04] animate-pulse mb-6" />
        <div className="grid grid-cols-4 gap-4">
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

  const agents = agentsData?.data ?? [];
  const allUsers = usersData?.data ?? [];
  const budget = team.budget;

  const memberColumns: Column<{
    user_id: string;
    user_name: string;
    email: string;
    role: MembershipRole;
  }>[] = [
    {
      key: "user_name",
      label: "Name",
      render: (m) => (
        <div>
          <p className="font-medium text-[var(--foreground)]">{m.user_name}</p>
          <p className="text-[12px] text-[var(--muted)]">{m.email}</p>
        </div>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (m) => (
        <div className="flex items-center gap-2">
          <Shield size={12} className="text-[var(--muted)]" />
          <span
            className={cn(
              "text-[12px] font-medium",
              m.role === "OWNER"
                ? "text-amber-400"
                : m.role === "MANAGER"
                  ? "text-blue-400"
                  : "text-[var(--muted)]"
            )}
          >
            {m.role}
          </span>
        </div>
      ),
    },
    {
      key: "actions",
      label: "",
      render: (m) =>
        m.role !== "OWNER" ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              removeMemberMutation.mutate(m.user_id);
            }}
            className="text-[12px] text-red-400 hover:text-red-300 transition-colors"
          >
            Remove
          </button>
        ) : null,
    },
  ];

  const agentColumns: Column<Agent>[] = [
    {
      key: "name",
      label: "Name",
      render: (agent) => <span className="font-medium">{agent.name}</span>,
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

  const teamMembers = allUsers
    .filter((u) =>
      u.memberships?.some(
        (m) => m.entity_type === "team" && m.entity_id === teamId
      )
    )
    .map((u) => {
      const membership = u.memberships.find(
        (m) => m.entity_type === "team" && m.entity_id === teamId
      );
      return {
        user_id: u.id,
        user_name: u.name,
        email: u.email,
        role: membership!.role,
      };
    });

  const availableUsers = allUsers.filter(
    (u) => !teamMembers.some((m) => m.user_id === u.id)
  );

  return (
    <div className="px-6 py-6">
      <div className="flex items-center gap-1.5 text-[12px] text-[var(--muted)] mb-4">
        <Link
          href="/teams"
          className="hover:text-[var(--foreground)] transition-colors"
        >
          Teams
        </Link>
        <ChevronRight size={12} />
        <span className="text-[var(--foreground)] font-medium">
          {team.name}
        </span>
      </div>

      <h1 className="text-xl font-semibold text-[var(--foreground)] mb-6">
        {team.name}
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
              label="Team Spend"
              value={budget ? formatCurrency(budget.consumed_cents) : "—"}
              icon={DollarSign}
              accent="bg-emerald-500/10"
            />
            <StatCard
              label="Active Agents"
              value={String(dashboard?.active_agents ?? team.agent_count)}
              icon={Bot}
              accent="bg-blue-500/10"
            />
            <StatCard
              label="Members"
              value={String(dashboard?.active_members ?? team.member_count)}
              icon={Users}
              accent="bg-purple-500/10"
            />
            <StatCard
              label="Budget Remaining"
              value={
                budget
                  ? formatCurrency(
                      budget.remaining_cents > 0
                        ? budget.remaining_cents
                        : 0
                    )
                  : "—"
              }
              icon={User}
              accent="bg-amber-500/10"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-semibold text-[var(--foreground)]">
                Members
              </h2>
              <button
                onClick={() => setTab("members")}
                className="text-[12px] text-[var(--accent)] hover:underline"
              >
                View all
              </button>
            </div>
            {teamMembers.slice(0, 5).map((m) => (
              <div
                key={m.user_id}
                className="flex items-center justify-between py-2.5 border-b border-[var(--border)]/50 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[11px] font-medium text-[var(--accent)]">
                    {m.user_name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-[var(--foreground)]">
                      {m.user_name}
                    </p>
                    <p className="text-[11px] text-[var(--muted)]">
                      {m.email}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "text-[11px] font-medium",
                    m.role === "OWNER"
                      ? "text-amber-400"
                      : m.role === "MANAGER"
                        ? "text-blue-400"
                        : "text-[var(--muted)]"
                  )}
                >
                  {m.role}
                </span>
              </div>
            ))}
          </div>

          <div>
            <h2 className="text-[15px] font-semibold text-[var(--foreground)] mb-3">
              Agents
            </h2>
            {agents.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-8 text-center text-[13px] text-[var(--muted)]">
                No agents scoped to this team
              </div>
            ) : (
              <DataTable columns={agentColumns} data={agents} />
            )}
          </div>
        </div>
      )}

      {tab === "members" && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-semibold text-[var(--foreground)]">
              Team Members
            </h2>
            <button
              onClick={() => setShowAddMember(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-3 py-1.5 text-[12px] font-medium text-white shadow hover:brightness-105 transition"
            >
              <Plus size={13} />
              Add Member
            </button>
          </div>

          {teamMembers.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-8 text-center text-[13px] text-[var(--muted)]">
              No members in this team
            </div>
          ) : (
            <DataTable
              columns={memberColumns}
              data={teamMembers}
              idKey="user_id"
            />
          )}

          {showAddMember && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center">
              <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={() => setShowAddMember(false)}
              />
              <div className="relative w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-2xl backdrop-blur-xl mx-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[15px] font-semibold text-[var(--foreground)]">
                    Add Team Member
                  </h3>
                  <button
                    onClick={() => setShowAddMember(false)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-[12px] font-medium text-[var(--muted)] mb-1.5">
                      User
                    </label>
                    <select
                      value={newMemberId}
                      onChange={(e) => setNewMemberId(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--panel)] px-4 py-2.5 text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none"
                    >
                      <option value="" className="bg-[var(--background)]">
                        Select user...
                      </option>
                      {availableUsers.map((user) => (
                        <option
                          key={user.id}
                          value={user.id}
                          className="bg-[var(--background)]"
                        >
                          {user.name} ({user.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[var(--muted)] mb-1.5">
                      Role
                    </label>
                    <select
                      value={newMemberRole}
                      onChange={(e) =>
                        setNewMemberRole(e.target.value as MembershipRole)
                      }
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--panel)] px-4 py-2.5 text-[13px] text-[var(--foreground)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none"
                    >
                      {roleOptions.map((r) => (
                        <option
                          key={r.value}
                          value={r.value}
                          className="bg-[var(--background)]"
                        >
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-end gap-3">
                  <button
                    onClick={() => setShowAddMember(false)}
                    className="rounded-xl border border-[var(--border)] px-4 py-2 text-[13px] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (newMemberId) {
                        addMemberMutation.mutate({
                          user_id: newMemberId,
                          role: newMemberRole,
                        });
                      }
                    }}
                    disabled={!newMemberId}
                    className="rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2 text-[13px] font-medium text-white shadow hover:brightness-105 transition disabled:opacity-50"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "agents" && (
        <DataTable
          columns={agentColumns}
          data={agents}
          emptyMessage="No agents scoped to this team"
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
                No budget configured for this team.
              </p>
            )}
          </div>
        </div>
      )}

      {tab === "settings" && (
        <div className="max-w-2xl space-y-6">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-xl space-y-4">
            <h3 className="text-[15px] font-semibold text-[var(--foreground)]">
              Team Details
            </h3>
            <div>
              <label className="block text-[12px] font-medium text-[var(--muted)] mb-1">
                Name
              </label>
              <input
                defaultValue={team.name}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-[13px] text-[var(--foreground)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none"
              />
            </div>
            <div className="flex justify-end">
              <Link
                href={`/teams/${teamId}/edit`}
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
              Permanently delete this team and all associated data.
            </p>
            <button
              onClick={() => setShowDeleteDialog(true)}
              className="rounded-xl border border-red-500/30 px-4 py-2 text-[13px] font-medium text-red-400 hover:bg-red-500/10 transition"
            >
              Delete Team
            </button>
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={() => deleteMutation.mutate()}
        title="Delete Team"
        description={`This will permanently delete ${team.name} and all associated data. This action cannot be undone.`}
        confirmLabel="Delete"
        destructive
        requireTyping={team.name}
      />
    </div>
  );
}
