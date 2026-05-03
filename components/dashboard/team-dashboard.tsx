"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  Cell,
} from "recharts";
import { DollarSign, Bot, Users, CircleGauge, RefreshCw } from "lucide-react";
import { apiGetTeamDashboard } from "@/lib/api-client";
import { formatCurrency, formatNumber, formatPercentage, cn } from "@/lib/utils";
import { StatCard } from "./stat-card";

interface TeamDashboardProps {
  teamId: string;
  period?: string;
}

const CHART_COLORS = ["#3b82f6", "#6366f1", "#2563eb", "#60a5fa"];

const chartTooltipStyle = {
  contentStyle: {
    background: "var(--panel)",
    border: "1px solid var(--border)",
    borderRadius: "12px",
    fontSize: "12px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
  },
  labelStyle: { color: "var(--foreground)", fontWeight: 600 },
  itemStyle: { color: "var(--muted)" },
};

function StatSkeleton() {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl animate-pulse">
      <div className="flex items-center justify-between mb-2">
        <div className="h-3 w-20 bg-white/[0.06] rounded" />
        <div className="h-7 w-7 bg-white/[0.06] rounded-lg" />
      </div>
      <div className="h-7 w-24 bg-white/[0.08] rounded mt-2" />
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl animate-pulse">
      <div className="h-4 w-32 bg-white/[0.06] rounded mb-4" />
      <div className="h-[260px] bg-white/[0.04] rounded-xl" />
    </div>
  );
}

export function TeamDashboard({ teamId, period = "last_30d" }: TeamDashboardProps) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["team-dashboard", teamId, period],
    queryFn: () => apiGetTeamDashboard(teamId, period),
  });

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <StatSkeleton key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10">
          <RefreshCw size={20} className="text-red-500" />
        </div>
        <p className="text-[14px] text-[var(--muted)]">Failed to load dashboard data</p>
        <button
          onClick={() => refetch()}
          className="rounded-lg bg-[var(--accent)]/15 px-4 py-2 text-[13px] font-medium text-[var(--accent)] hover:bg-[var(--accent)]/20 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  const budgetConsumedPct = data.budget_total_cents > 0
    ? Math.round((1 - data.budget_remaining_cents / data.budget_total_cents) * 100)
    : 0;
  const budgetVariant = budgetConsumedPct >= 80 ? "danger" : budgetConsumedPct >= 50 ? "warning" : "default";

  const spendByModelData = data.spend_by_model.map((item) => ({
    name: item.name,
    cost: Math.round(item.value_cents / 100),
    pct: item.percentage,
  }));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Team Spend"
          value={formatCurrency(data.team_spend_cents)}
          icon={DollarSign}
        />
        <StatCard
          label="Active Agents"
          value={String(data.active_agents)}
          icon={Bot}
        />
        <StatCard
          label="Active Members"
          value={String(data.active_members)}
          icon={Users}
        />
        <StatCard
          label="Budget Remaining"
          value={formatCurrency(data.budget_remaining_cents)}
          icon={CircleGauge}
          variant={budgetVariant}
        />
      </div>

      {/* Budget Gauge */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[12px] font-medium text-[var(--muted)] uppercase tracking-wide">
            Budget Consumed
          </span>
          <span className="text-[13px] font-semibold text-[var(--foreground)] font-mono">
            {formatPercentage(budgetConsumedPct)}
          </span>
        </div>
        <div className="relative h-2.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${budgetConsumedPct}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className={cn(
              "h-full rounded-full",
              budgetConsumedPct >= 80
                ? "bg-red-500"
                : budgetConsumedPct >= 50
                ? "bg-amber-500"
                : "bg-emerald-500"
            )}
          />
        </div>
        <div className="flex justify-between mt-2 text-[11px] text-[var(--muted)]">
          <span>${formatNumber(Math.round(data.budget_remaining_cents / 100))} left</span>
          <span>${formatNumber(Math.round(data.budget_total_cents / 100))} total</span>
        </div>
      </div>

      {/* Row 2: Top Agents + Spend by Model */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Agents */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl">
          <h3 className="text-[15px] font-semibold text-[var(--foreground)] mb-4">
            Top Agents
          </h3>
          <div className="overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  <th className="text-left py-2 text-[11px] font-medium text-[var(--muted)] uppercase tracking-wide">
                    Agent
                  </th>
                  <th className="text-right py-2 text-[11px] font-medium text-[var(--muted)] uppercase tracking-wide">
                    Cost
                  </th>
                  <th className="text-right py-2 text-[11px] font-medium text-[var(--muted)] uppercase tracking-wide">
                    Calls
                  </th>
                  <th className="text-right py-2 text-[11px] font-medium text-[var(--muted)] uppercase tracking-wide">
                    Tokens
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.top_agents.map((agent) => (
                  <tr
                    key={agent.agent_id}
                    className="border-b border-[var(--border)] hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="py-2.5 pr-3">
                      <span className="text-[13px] font-medium text-[var(--foreground)]">
                        {agent.agent_name}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <span className="text-[13px] text-[var(--foreground)] font-mono">
                        {formatCurrency(agent.cost_cents)}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <span className="text-[13px] text-[var(--muted)]">
                        {formatNumber(agent.calls)}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <span className="text-[13px] text-[var(--muted)]">
                        {formatNumber(agent.tokens)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Spend by Model */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl">
          <h3 className="text-[15px] font-semibold text-[var(--foreground)] mb-4">
            Spend by Model
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={spendByModelData}
              layout="vertical"
              margin={{ top: 5, right: 20, left: 5, bottom: 5 }}
            >
              <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" horizontal vertical={false} />
              <XAxis type="number" tick={false} axisLine={false} tickLine={false} />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 11, fill: "var(--muted)" }}
                axisLine={false}
                tickLine={false}
                width={110}
              />
              <Tooltip {...chartTooltipStyle} />
              <Bar dataKey="cost" radius={[0, 6, 6, 0]} barSize={22}>
                {spendByModelData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 3: Usage Over Time + Per Member Usage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Usage Over Time */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl">
          <h3 className="text-[15px] font-semibold text-[var(--foreground)] mb-4">
            Usage Over Time
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={data.usage_over_time} margin={{ top: 5, right: 5, left: -15, bottom: 5 }}>
              <defs>
                <linearGradient id="teamTokenGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" horizontal vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: "var(--muted)" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: string) => {
                  const d = new Date(v);
                  return `${d.getMonth() + 1}/${d.getDate()}`;
                }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--muted)" }}
                axisLine={false}
                tickLine={false}
                width={50}
                tickFormatter={(v: number) => formatNumber(v)}
              />
              <Tooltip {...chartTooltipStyle} />
              <Area
                type="monotone"
                dataKey="tokens"
                stroke="#3b82f6"
                strokeWidth={2}
                fill="url(#teamTokenGradient)"
                name="Tokens"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Per Member Usage */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl">
          <h3 className="text-[15px] font-semibold text-[var(--foreground)] mb-4">
            Per Member Usage
          </h3>
          <div className="overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  <th className="text-left py-2 text-[11px] font-medium text-[var(--muted)] uppercase tracking-wide">
                    Member
                  </th>
                  <th className="text-right py-2 text-[11px] font-medium text-[var(--muted)] uppercase tracking-wide">
                    Cost
                  </th>
                  <th className="text-right py-2 text-[11px] font-medium text-[var(--muted)] uppercase tracking-wide">
                    Calls
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.per_member_usage.map((member) => (
                  <tr
                    key={member.user_id}
                    className="border-b border-[var(--border)] hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="py-2.5 pr-3">
                      <span className="text-[13px] font-medium text-[var(--foreground)]">
                        {member.user_name}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <span className="text-[13px] text-[var(--foreground)] font-mono">
                        {formatCurrency(member.cost_cents)}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <span className="text-[13px] text-[var(--muted)]">
                        {formatNumber(member.calls)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
