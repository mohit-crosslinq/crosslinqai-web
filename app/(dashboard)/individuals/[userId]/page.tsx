"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  apiGetUser,
  apiUpdateUser,
  apiGetAgents,
  apiGetIndividualDashboard,
} from "@/lib/api-client";
import { useUIStore } from "@/stores/ui-store";
import { useAuthStore } from "@/stores/auth-store";
import {
  formatCurrency,
  formatNumber,
  formatDate,
  cn,
} from "@/lib/utils";
import { DataTable, type Column } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import {
  User,
  ChevronRight,
  Shield,
  Bot,
  DollarSign,
  Zap,
  Activity,
  Phone,
} from "lucide-react";
import type { Agent, FirmRole, UserStatus } from "@/lib/types";

type Tab = "overview" | "agents" | "usage";

const tabs: { key: Tab; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "agents", label: "Agents" },
  { key: "usage", label: "Usage" },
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

export default function IndividualDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const addToast = useUIStore((s) => s.addToast);
  const currentUser = useAuthStore((s) => s.user);
  const userId = params.userId as string;
  const [tab, setTab] = useState<Tab>("overview");
  const [showSuspendDialog, setShowSuspendDialog] = useState(false);
  const [showChangeRoleDialog, setShowChangeRoleDialog] = useState(false);
  const [newRole, setNewRole] = useState<FirmRole>("MEMBER");
  const [showRemoveMemberDialog, setShowRemoveMemberDialog] = useState(false);
  const [removeTeamId, setRemoveTeamId] = useState<string | null>(null);

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ["user", userId],
    queryFn: () => apiGetUser(userId),
    enabled: !!userId,
  });

  const { data: agentsData } = useQuery({
    queryKey: ["agents", "user", userId],
    queryFn: () => apiGetAgents(),
    enabled: !!userId,
  });

  const { data: dashboard } = useQuery({
    queryKey: ["individual-dashboard", userId],
    queryFn: () => apiGetIndividualDashboard(userId),
    enabled: !!userId,
  });

  const updateMutation = useMutation({
    mutationFn: (data: { status?: UserStatus; firm_role?: FirmRole }) =>
      apiUpdateUser(userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", userId] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      addToast("success", "User updated");
    },
    onError: () => {
      addToast("error", "Failed to update user");
    },
  });

  const isAdmin = currentUser?.firm_role === "ADMIN";

  if (userLoading || !user) {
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
  const userAgents = agents.filter((a) => a.owner_user_id === userId);

  const teamMemberships = (user.memberships || []).filter(
    (m) => m.entity_type === "team"
  );

  const agentColumns: Column<Agent>[] = [
    {
      key: "name",
      label: "Name",
      render: (agent) => (
        <Link
          href={`/agents/${agent.id}`}
          className="font-medium text-[var(--foreground)] hover:text-[var(--accent)] transition-colors"
        >
          {agent.name}
        </Link>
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
      key: "budget",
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
          href="/individuals"
          className="hover:text-[var(--foreground)] transition-colors"
        >
          Individuals
        </Link>
        <ChevronRight size={12} />
        <span className="text-[var(--foreground)] font-medium">
          {user.name}
        </span>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[15px] font-semibold text-[var(--accent)] shrink-0">
          {user.name.charAt(0)}
        </div>
        <div>
          <h1 className="text-xl font-semibold text-[var(--foreground)]">
            {user.name}
          </h1>
          <p className="text-[12px] text-[var(--muted)]">{user.email}</p>
        </div>
      </div>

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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-xl">
              <h3 className="text-[15px] font-semibold text-[var(--foreground)] mb-4">
                Profile
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-[var(--border)]/40">
                  <span className="text-[12px] text-[var(--muted)]">Name</span>
                  <span className="text-[13px] text-[var(--foreground)]">
                    {user.name}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-[var(--border)]/40">
                  <span className="text-[12px] text-[var(--muted)]">Email</span>
                  <span className="text-[13px] text-[var(--foreground)]">
                    {user.email}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-[var(--border)]/40">
                  <span className="text-[12px] text-[var(--muted)]">
                    Firm Role
                  </span>
                  <span
                    className={cn(
                      "text-[13px] font-medium capitalize",
                      user.firm_role === "ADMIN"
                        ? "text-indigo-400"
                        : "text-[var(--foreground)]"
                    )}
                  >
                    {user.firm_role}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-[var(--border)]/40">
                  <span className="text-[12px] text-[var(--muted)]">Status</span>
                  <StatusBadge status={user.status} />
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-[12px] text-[var(--muted)]">Joined</span>
                  <span className="text-[13px] text-[var(--foreground)] tabular-nums">
                    {formatDate(user.created_at)}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-xl">
              <h3 className="text-[15px] font-semibold text-[var(--foreground)] mb-4">
                Memberships
              </h3>
              {teamMemberships.length === 0 ? (
                <p className="text-[13px] text-[var(--muted)]">
                  No team memberships
                </p>
              ) : (
                <div className="space-y-2">
                  {teamMemberships.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between py-2.5 border-b border-[var(--border)]/40 last:border-0"
                    >
                      <div className="flex items-center gap-2.5">
                        <Shield size={12} className="text-[var(--muted)]" />
                        <div>
                          <p className="text-[13px] font-medium text-[var(--foreground)]">
                            {m.entity_id}
                          </p>
                          <p className="text-[11px] text-[var(--muted)] capitalize">
                            {m.entity_type.replace("_", " ")}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "text-[11px] font-medium capitalize",
                            m.role === "OWNER"
                              ? "text-amber-400"
                              : m.role === "MANAGER"
                                ? "text-blue-400"
                                : "text-[var(--muted)]"
                          )}
                        >
                          {m.role}
                        </span>
                        {isAdmin && (
                          <button
                            onClick={() => {
                              setRemoveTeamId(m.entity_id);
                              setShowRemoveMemberDialog(true);
                            }}
                            className="text-[11px] text-red-400 hover:text-red-300 transition-colors"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setNewRole(
                    user.firm_role === "ADMIN" ? "MEMBER" : "ADMIN"
                  );
                  setShowChangeRoleDialog(true);
                }}
                className="rounded-xl border border-[var(--border)] px-4 py-2 text-[13px] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition"
              >
                Change Role
              </button>
              <button
                onClick={() => setShowSuspendDialog(true)}
                className={cn(
                  "rounded-xl border px-4 py-2 text-[13px] font-medium transition",
                  user.status === "SUSPENDED"
                    ? "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                    : "border-amber-500/30 text-amber-400 hover:bg-amber-500/10"
                )}
              >
                {user.status === "SUSPENDED" ? "Activate" : "Suspend"}
              </button>
            </div>
          )}
        </div>
      )}

      {tab === "agents" && (
        <DataTable
          columns={agentColumns}
          data={userAgents}
          emptyMessage="No agents owned by this user"
          rowHref={(agent) => `/agents/${agent.id}`}
        />
      )}

      {tab === "usage" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Personal Spend"
              value={
                dashboard
                  ? formatCurrency(dashboard.personal_spend_cents)
                  : "—"
              }
              icon={DollarSign}
              accent="bg-emerald-500/10"
            />
            <StatCard
              label="Agents"
              value={String(dashboard?.agent_count ?? userAgents.length)}
              icon={Bot}
              accent="bg-blue-500/10"
            />
            <StatCard
              label="Budget Remaining"
              value={
                dashboard
                  ? formatCurrency(dashboard.budget_remaining_cents)
                  : "—"
              }
              icon={Zap}
              accent="bg-amber-500/10"
            />
            <StatCard
              label="Budget Total"
              value={
                dashboard
                  ? formatCurrency(dashboard.budget_total_cents)
                  : "—"
              }
              icon={Activity}
              accent="bg-purple-500/10"
            />
          </div>

          {dashboard && dashboard.agent_breakdown.length > 0 && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-xl">
              <h3 className="text-[15px] font-semibold text-[var(--foreground)] mb-4">
                Agent Breakdown
              </h3>
              <div className="space-y-3">
                {dashboard.agent_breakdown.map((ab) => (
                  <div
                    key={ab.agent_id}
                    className="flex items-center gap-4 py-2.5 border-b border-[var(--border)]/40 last:border-0"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-[var(--foreground)] truncate">
                        {ab.agent_name}
                      </p>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-[11px] text-[var(--muted)]">
                          {formatCurrency(ab.cost_cents)}
                        </span>
                        <span className="text-[11px] text-[var(--muted)]">
                          {formatNumber(ab.tokens)} tokens
                        </span>
                        <span className="text-[11px] text-[var(--muted)]">
                          {formatNumber(ab.calls)} calls
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            ab.budget_consumed_pct >= 90
                              ? "bg-red-500"
                              : ab.budget_consumed_pct >= 75
                                ? "bg-amber-500"
                                : "bg-emerald-500"
                          )}
                          style={{
                            width: `${Math.min(ab.budget_consumed_pct, 100)}%`,
                          }}
                        />
                      </div>
                      <span className="text-[12px] text-[var(--muted)] tabular-nums w-10 text-right">
                        {ab.budget_consumed_pct.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmationDialog
        open={showSuspendDialog}
        onClose={() => setShowSuspendDialog(false)}
        onConfirm={() => {
          updateMutation.mutate({
            status: user.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED",
          });
        }}
        title={
          user.status === "SUSPENDED"
            ? "Activate User"
            : "Suspend User"
        }
        description={
          user.status === "SUSPENDED"
            ? "This will reactivate the user's account."
            : "This will suspend the user's account. They won't be able to access the platform."
        }
        confirmLabel={
          user.status === "SUSPENDED" ? "Activate" : "Suspend"
        }
        destructive={user.status !== "SUSPENDED"}
      />

      <ConfirmationDialog
        open={showChangeRoleDialog}
        onClose={() => setShowChangeRoleDialog(false)}
        onConfirm={() => {
          updateMutation.mutate({ firm_role: newRole });
        }}
        title="Change Firm Role"
        description={`Change ${user.name}'s role to ${newRole}.`}
        confirmLabel="Change Role"
      />

      <ConfirmationDialog
        open={showRemoveMemberDialog}
        onClose={() => {
          setShowRemoveMemberDialog(false);
          setRemoveTeamId(null);
        }}
        onConfirm={() => {
          if (removeTeamId) {
            addToast("info", "Member removed from team");
          }
          setShowRemoveMemberDialog(false);
          setRemoveTeamId(null);
        }}
        title="Remove from Team"
        description="This will remove the user from the team. They will lose access to the team's resources."
        confirmLabel="Remove"
        destructive
      />
    </div>
  );
}
