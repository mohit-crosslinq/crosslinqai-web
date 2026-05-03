"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { apiGetAgents } from "@/lib/api-client";
import { useScopeStore } from "@/stores/scope-store";
import { formatCurrency, formatNumber, cn } from "@/lib/utils";
import { DataTable, type Column } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { ScopeBadge } from "@/components/shared/scope-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Bot, Plus } from "lucide-react";
import type { Agent, ScopeType } from "@/lib/types";

type FilterStatus = "all" | "active" | "paused" | "suspended";

const filters: { key: FilterStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "paused", label: "Paused" },
  { key: "suspended", label: "Suspended" },
];

const scopeTypeLabels: Record<ScopeType, string> = {
  firm: "Firm",
  org_unit: "Org Unit",
  team: "Team",
  individual: "Individual",
};

const columns: Column<Agent>[] = [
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
    key: "scope",
    label: "Scope",
    render: (agent) => (
      <ScopeBadge type={agent.scope_type} name={agent.scope_id} />
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (agent) => <StatusBadge status={agent.status} />,
  },
  {
    key: "calls_today",
    label: "Calls Today",
    render: (agent) => (
      <span className="tabular-nums">{formatNumber(agent.calls_today)}</span>
    ),
  },
  {
    key: "cost",
    label: "Monthly Cost",
    render: (agent) => (
      <span className="tabular-nums">
        {formatCurrency(agent.cost_this_month_cents)}
      </span>
    ),
  },
  {
    key: "budget",
    label: "Budget",
    render: (agent) => {
      const pct = agent.budget_consumed_pct;
      const color =
        pct >= 80 ? "bg-red-500" : pct >= 50 ? "bg-amber-500" : "bg-emerald-500";
      const textColor =
        pct >= 80 ? "text-red-400" : pct >= 50 ? "text-amber-400" : "text-emerald-400";
      return (
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-16 rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all", color)}
              style={{ width: `${Math.min(pct, 100)}%` }}
            />
          </div>
          <span className={cn("text-[12px] tabular-nums", textColor)}>
            {pct.toFixed(0)}%
          </span>
        </div>
      );
    },
  },
];

export default function AgentsPage() {
  const activeScope = useScopeStore((s) => s.activeScope);
  const [filter, setFilter] = useState<FilterStatus>("all");

  const scopeType = activeScope?.type ?? undefined;
  const scopeId = activeScope?.id ?? undefined;

  const { data, isLoading } = useQuery({
    queryKey: ["agents", scopeType, scopeId, filter],
    queryFn: () =>
      apiGetAgents({
        scope_type: scopeType,
        scope_id: scopeId,
        status: filter !== "all" ? filter : undefined,
      }),
  });

  const agents = data?.data ?? [];

  return (
    <div className="px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-[var(--foreground)]">
            Agents
          </h1>
          {activeScope && (
            <p className="text-[12px] text-[var(--muted)] mt-0.5">
              Showing agents in {activeScope.name}
            </p>
          )}
        </div>
        <Link
          href="/agents/new"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2 text-[13px] font-medium text-white shadow hover:brightness-105 transition"
        >
          <Plus size={15} />
          Create Agent
        </Link>
      </div>

      <div className="flex items-center gap-2 mb-5">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors",
              filter === f.key
                ? "bg-[var(--accent)]/15 text-[var(--accent)]"
                : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {!isLoading && agents.length === 0 ? (
        <EmptyState
          icon={Bot}
          title="No agents found"
          description={
            filter !== "all"
              ? `No ${filter} agents. Try a different filter.`
              : "Create your first agent to get started."
          }
          action={{ label: "Create Agent", href: "/agents/new" }}
        />
      ) : (
        <DataTable
          columns={columns}
          data={agents}
          loading={isLoading}
          emptyMessage="No agents found"
          rowHref={(agent) => `/agents/${agent.id}`}
        />
      )}
    </div>
  );
}
