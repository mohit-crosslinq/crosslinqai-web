"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  apiGetAgent,
  apiGetCalls,
  apiGetSessions,
  apiUpdateAgent,
  apiDeleteAgent,
  apiRotateAgentKey,
} from "@/lib/api-client";
import { useUIStore } from "@/stores/ui-store";
import {
  formatCurrency,
  formatNumber,
  formatDate,
  formatDuration,
  cn,
} from "@/lib/utils";
import { DataTable, type Column } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { ScopeBadge } from "@/components/shared/scope-badge";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { KeyRevealer } from "@/components/shared/key-revealer";
import {
  Bot,
  ChevronRight,
  Phone,
  DollarSign,
  Zap,
  Clock,
  Activity,
  Users,
  Key,
  RefreshCw,
  X,
  Check,
} from "lucide-react";
import type { Agent, Call, Session, Model } from "@/lib/types";

type Tab = "overview" | "telemetry" | "sessions" | "settings";
const tabs: { key: Tab; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "telemetry", label: "Telemetry" },
  { key: "sessions", label: "Sessions" },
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

function BudgetGauge({ consumed, limit, alertPct }: { consumed: number; limit: number; alertPct: number }) {
  const pct = limit > 0 ? (consumed / limit) * 100 : 0;
  const color =
    pct >= 80 ? "bg-red-500" : pct >= 50 ? "bg-amber-500" : "bg-emerald-500";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[12px]">
        <span className="text-[var(--muted)]">Budget Usage</span>
        <span className={cn("tabular-nums", pct >= 80 ? "text-red-400" : "text-[var(--muted)]")}>
          {formatCurrency(consumed)} / {limit > 0 ? formatCurrency(limit) : "Unlimited"}
        </span>
      </div>
      <div className="relative h-2 w-full rounded-full bg-white/[0.06] overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all", color)}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
        {alertPct > 0 && limit > 0 && (
          <div
            className="absolute top-0 h-full w-0.5 bg-amber-400/60"
            style={{ left: `${alertPct}%` }}
          />
        )}
      </div>
      <div className="flex items-center justify-between text-[11px]">
        <span className={cn("font-medium tabular-nums", pct >= 80 ? "text-red-400" : "text-emerald-400")}>
          {pct.toFixed(1)}%
        </span>
        <span className="text-[var(--muted)]">Alert at {alertPct}%</span>
      </div>
    </div>
  );
}

export default function AgentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const addToast = useUIStore((s) => s.addToast);
  const agentId = params.agentId as string;
  const [tab, setTab] = useState<Tab>("overview");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showRotateDialog, setShowRotateDialog] = useState(false);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [keyPrefix, setKeyPrefix] = useState("");

  const { data: agent, isLoading: agentLoading } = useQuery({
    queryKey: ["agent", agentId],
    queryFn: () => apiGetAgent(agentId),
    enabled: !!agentId,
  });

  const { data: callsData } = useQuery({
    queryKey: ["calls", agentId],
    queryFn: () => apiGetCalls({ agent_id: agentId }),
    enabled: !!agentId,
  });

  const { data: sessionsData } = useQuery({
    queryKey: ["sessions", agentId],
    queryFn: () => apiGetSessions({ agent_id: agentId }),
    enabled: !!agentId,
  });

  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const updateMutation = useMutation({
    mutationFn: (data: Partial<{ name: string; description: string; status: string }>) =>
      apiUpdateAgent(agentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agent", agentId] });
      addToast("success", "Agent updated");
    },
    onError: () => addToast("error", "Failed to update agent"),
  });

  const deleteMutation = useMutation({
    mutationFn: () => apiDeleteAgent(agentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agents"] });
      addToast("success", "Agent deleted");
      router.push("/agents");
    },
    onError: () => addToast("error", "Failed to delete agent"),
  });

  const rotateMutation = useMutation({
    mutationFn: () => apiRotateAgentKey(agentId),
    onSuccess: (result) => {
      setNewKey(result.new_api_key);
      setKeyPrefix("cl_ag_rt");
      addToast("success", "API key rotated");
    },
    onError: () => addToast("error", "Failed to rotate key"),
  });

  if (agentLoading || !agent) {
    return (
      <div className="px-6 py-6">
        <div className="h-8 w-40 rounded-lg bg-white/[0.04] animate-pulse mb-6" />
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-white/[0.04] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const calls = callsData?.data ?? [];
  const sessions = sessionsData?.data ?? [];
  const recentCalls = calls.slice(0, 10);

  const callColumns: Column<Call>[] = [
    {
      key: "model_used",
      label: "Model",
      render: (call) => (
        <span className="text-[var(--foreground)]">{call.model_used}</span>
      ),
    },
    {
      key: "tokens",
      label: "Tokens",
      render: (call) => (
        <span className="tabular-nums">{formatNumber(call.tokens_total)}</span>
      ),
    },
    {
      key: "cost",
      label: "Cost",
      render: (call) => (
        <span className="tabular-nums">{formatCurrency(call.cost_cents)}</span>
      ),
    },
    {
      key: "latency",
      label: "Latency",
      render: (call) => (
        <span className="tabular-nums text-[var(--muted)]">
          {formatDuration(call.latency_ms)}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (call) => <StatusBadge status={call.status} />,
    },
    {
      key: "time",
      label: "Time",
      render: (call) => (
        <span className="text-[12px] text-[var(--muted)] tabular-nums">
          {formatDate(call.created_at)}
        </span>
      ),
    },
  ];

  const sessionColumns: Column<Session>[] = [
    {
      key: "session_token",
      label: "Session ID",
      render: (s) => (
        <span className="font-mono text-[12px] text-[var(--foreground)]">
          {s.session_token.substring(0, 12)}...
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (s) => <StatusBadge status={s.status} />,
    },
    {
      key: "calls",
      label: "Calls",
      render: (s) => (
        <span className="tabular-nums">{formatNumber(s.call_count)}</span>
      ),
    },
    {
      key: "tokens",
      label: "Tokens",
      render: (s) => (
        <span className="tabular-nums">{formatNumber(s.total_tokens)}</span>
      ),
    },
    {
      key: "cost",
      label: "Cost",
      render: (s) => (
        <span className="tabular-nums">{formatCurrency(s.total_cost_cents)}</span>
      ),
    },
    {
      key: "duration",
      label: "Duration",
      render: (s) => {
        if (!s.ended_at) return <span className="text-emerald-400">Active</span>;
        const ms =
          new Date(s.ended_at).getTime() - new Date(s.started_at).getTime();
        return (
          <span className="tabular-nums text-[var(--muted)]">
            {formatDuration(ms)}
          </span>
        );
      },
    },
  ];

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none";
  const labelClass = "block text-[12px] font-medium text-[var(--muted)] mb-1.5";

  return (
    <div className="px-6 py-6">
      <div className="flex items-center gap-1.5 text-[12px] text-[var(--muted)] mb-4">
        <Link href="/agents" className="hover:text-[var(--foreground)] transition-colors">
          Agents
        </Link>
        <ChevronRight size={12} />
        <span className="text-[var(--foreground)] font-medium">{agent.name}</span>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <h1 className="text-xl font-semibold text-[var(--foreground)]">
          {agent.name}
        </h1>
        <StatusBadge status={agent.status} />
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Calls Today"
              value={formatNumber(agent.calls_today)}
              icon={Phone}
              accent="bg-blue-500/10"
            />
            <StatCard
              label="Monthly Spend"
              value={formatCurrency(agent.cost_this_month_cents)}
              icon={DollarSign}
              accent="bg-emerald-500/10"
            />
            <StatCard
              label="Tokens (MTD)"
              value={formatNumber(agent.tokens_this_month)}
              icon={Zap}
              accent="bg-amber-500/10"
            />
            <StatCard
              label="Avg Latency"
              value={
                calls.length > 0
                  ? formatDuration(
                      Math.round(
                        calls.reduce((sum, c) => sum + c.latency_ms, 0) /
                          calls.length
                      )
                    )
                  : "—"
              }
              icon={Clock}
              accent="bg-purple-500/10"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-xl">
              <h3 className="text-[15px] font-semibold text-[var(--foreground)] mb-4">
                Budget
              </h3>
              <BudgetGauge
                consumed={agent.cost_this_month_cents}
                limit={agent.budget_limit_cents}
                alertPct={agent.budget_alert_pct}
              />
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-xl">
              <h3 className="text-[15px] font-semibold text-[var(--foreground)] mb-4">
                Agent Info
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-[var(--border)]/40">
                  <span className="text-[12px] text-[var(--muted)]">Agent ID</span>
                  <span className="text-[13px] font-mono text-[var(--foreground)]">
                    {agent.agent_id.substring(0, 12)}...
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-[var(--border)]/40">
                  <span className="text-[12px] text-[var(--muted)]">API Key</span>
                  <span className="text-[13px] font-mono text-[var(--foreground)]">
                    {agent.api_key_prefix}...
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-[var(--border)]/40">
                  <span className="text-[12px] text-[var(--muted)]">Scope</span>
                  <ScopeBadge type={agent.scope_type} name={agent.scope_id} />
                </div>
                <div className="flex items-center justify-between py-2 border-b border-[var(--border)]/40">
                  <span className="text-[12px] text-[var(--muted)]">Owner</span>
                  <span className="text-[13px] text-[var(--foreground)]">
                    {agent.owner_user_id}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-[12px] text-[var(--muted)]">Created</span>
                  <span className="text-[13px] text-[var(--foreground)] tabular-nums">
                    {formatDate(agent.created_at)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-semibold text-[var(--foreground)]">
                Recent Calls
              </h2>
              <button
                onClick={() => setTab("telemetry")}
                className="text-[12px] text-[var(--accent)] hover:underline"
              >
                View all
              </button>
            </div>
            <DataTable
              columns={callColumns}
              data={recentCalls}
              emptyMessage="No recent calls"
            />
          </div>
        </div>
      )}

      {tab === "telemetry" && (
        <DataTable
          columns={callColumns}
          data={calls}
          emptyMessage="No telemetry data available"
        />
      )}

      {tab === "sessions" && (
        <DataTable
          columns={sessionColumns}
          data={sessions}
          emptyMessage="No sessions found"
        />
      )}

      {tab === "settings" && (
        <div className="max-w-2xl space-y-6">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-xl space-y-4">
            <h3 className="text-[15px] font-semibold text-[var(--foreground)]">
              Agent Details
            </h3>
            <div>
              <label className={labelClass}>Name</label>
              <input
                type="text"
                defaultValue={agent.name}
                onChange={(e) => setEditName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Description</label>
              <textarea
                defaultValue={agent.description}
                onChange={(e) => setEditDescription(e.target.value)}
                rows={3}
                className={cn(inputClass, "resize-none")}
              />
            </div>
            <div className="flex justify-end gap-3">
              <Link
                href={`/agents/${agentId}/edit`}
                className="rounded-xl border border-[var(--border)] px-4 py-2 text-[13px] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition"
              >
                Edit All Settings
              </Link>
              <button
                onClick={() => {
                  updateMutation.mutate({
                    name: editName || agent.name,
                    description: editDescription || agent.description,
                  });
                }}
                className="rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2 text-[13px] font-medium text-white shadow hover:brightness-105 transition"
              >
                Save
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-xl space-y-4">
            <h3 className="text-[15px] font-semibold text-[var(--foreground)]">
              Status
            </h3>
            <div className="flex items-center gap-3">
              <span className="text-[13px] text-[var(--muted)]">Current:</span>
              <StatusBadge status={agent.status} />
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  const newStatus = agent.status === "active" ? "paused" : "active";
                  updateMutation.mutate({ status: newStatus });
                }}
                className={cn(
                  "rounded-xl border px-4 py-2 text-[13px] font-medium transition",
                  agent.status === "active"
                    ? "border-amber-500/30 text-amber-400 hover:bg-amber-500/10"
                    : "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                )}
              >
                {agent.status === "active" ? "Pause Agent" : "Activate Agent"}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-xl space-y-4">
            <h3 className="text-[15px] font-semibold text-[var(--foreground)]">
              API Key
            </h3>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3">
              <span className="text-[12px] text-[var(--muted)]">Prefix: </span>
              <span className="text-[13px] font-mono text-[var(--foreground)]">
                {agent.api_key_prefix}...
              </span>
            </div>
            <button
              onClick={() => setShowRotateDialog(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 px-4 py-2 text-[13px] font-medium text-amber-400 hover:bg-amber-500/10 transition"
            >
              <RefreshCw size={14} />
              Rotate Key
            </button>
            {newKey && (
              <div className="mt-3">
                <KeyRevealer value={newKey} prefix={keyPrefix} />
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.03] p-6 backdrop-blur-xl">
            <h3 className="text-[15px] font-semibold text-red-400 mb-2">
              Danger Zone
            </h3>
            <p className="text-[13px] text-[var(--muted)] mb-4">
              Permanently delete this agent and all associated data. This cannot be undone.
            </p>
            <button
              onClick={() => setShowDeleteDialog(true)}
              className="rounded-xl border border-red-500/30 px-4 py-2 text-[13px] font-medium text-red-400 hover:bg-red-500/10 transition"
            >
              Delete Agent
            </button>
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={() => deleteMutation.mutate()}
        title="Delete Agent"
        description={`This will permanently delete ${agent.name} and all associated data. This action cannot be undone.`}
        confirmLabel="Delete"
        destructive
        requireTyping={agent.name}
      />

      <ConfirmationDialog
        open={showRotateDialog}
        onClose={() => setShowRotateDialog(false)}
        onConfirm={() => {
          rotateMutation.mutate();
          setShowRotateDialog(false);
        }}
        title="Rotate API Key"
        description="This will generate a new API key and revoke the old one after a 5-minute grace period. Make sure to update all applications using this key."
        confirmLabel="Rotate Key"
      />
    </div>
  );
}
