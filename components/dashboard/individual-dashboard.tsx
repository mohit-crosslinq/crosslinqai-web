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
  Cell,
} from "recharts";
import { DollarSign, Bot, Users, CircleGauge, RefreshCw } from "lucide-react";
import { apiGetIndividualDashboard } from "@/lib/api-client";
import { formatCurrency, formatNumber, formatPercentage, cn } from "@/lib/utils";
import { StatCard } from "./stat-card";

interface IndividualDashboardProps {
  userId: string;
  period?: string;
}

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

function BudgetGaugeBar({
  label,
  consumedPct,
}: {
  label: string;
  consumedPct: number;
}) {
  const colorClass =
    consumedPct >= 80
      ? "bg-red-500"
      : consumedPct >= 50
      ? "bg-amber-500"
      : "bg-emerald-500";

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-[12px] text-[var(--muted)]">{label}</span>
        <span className="text-[12px] font-semibold text-[var(--foreground)] font-mono">
          {formatPercentage(consumedPct)}
        </span>
      </div>
      <div className="relative h-2 w-full rounded-full bg-white/[0.06] overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${consumedPct}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className={cn("h-full rounded-full", colorClass)}
        />
      </div>
    </div>
  );
}

export function IndividualDashboard({
  userId,
  period = "last_30d",
}: IndividualDashboardProps) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["individual-dashboard", userId, period],
    queryFn: () => apiGetIndividualDashboard(userId, period),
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

  const overallBudgetPct = data.budget_total_cents > 0
    ? Math.round((1 - data.budget_remaining_cents / data.budget_total_cents) * 100)
    : 0;
  const budgetVariant = overallBudgetPct >= 80 ? "danger" : overallBudgetPct >= 50 ? "warning" : "default";

  const dailySpendData = data.daily_spend.map((point) => ({
    date: point.date,
    cost: Math.round(point.cost_cents / 100),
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
          label="My Spend"
          value={formatCurrency(data.personal_spend_cents)}
          icon={DollarSign}
        />
        <StatCard
          label="My Agents"
          value={String(data.agent_count)}
          icon={Bot}
        />
        <StatCard
          label="Budget Remaining"
          value={formatCurrency(data.budget_remaining_cents)}
          icon={CircleGauge}
          variant={budgetVariant}
        />
        <StatCard
          label="Overall Budget"
          value={`${overallBudgetPct}% used`}
          icon={Users}
          variant={budgetVariant}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Agent Breakdown */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl">
          <h3 className="text-[15px] font-semibold text-[var(--foreground)] mb-4">
            Agent Breakdown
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
                    Tokens
                  </th>
                  <th className="text-right py-2 text-[11px] font-medium text-[var(--muted)] uppercase tracking-wide">
                    Calls
                  </th>
                  <th className="text-right py-2 text-[11px] font-medium text-[var(--muted)] uppercase tracking-wide">
                    Budget
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.agent_breakdown.map((agent) => (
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
                        {formatNumber(agent.tokens)}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <span className="text-[13px] text-[var(--muted)]">
                        {formatNumber(agent.calls)}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <span
                        className={cn(
                          "text-[13px] font-medium font-mono",
                          agent.budget_consumed_pct >= 80
                            ? "text-red-500"
                            : agent.budget_consumed_pct >= 50
                            ? "text-amber-500"
                            : "text-emerald-500"
                        )}
                      >
                        {formatPercentage(agent.budget_consumed_pct)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Daily Spend Chart */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl">
          <h3 className="text-[15px] font-semibold text-[var(--foreground)] mb-4">
            Daily Spend
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={dailySpendData} margin={{ top: 5, right: 5, left: -15, bottom: 5 }}>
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
                width={40}
                tickFormatter={(v: number) => `$${v}`}
              />
              <Tooltip {...chartTooltipStyle} />
              <Bar dataKey="cost" radius={[6, 6, 0, 0]} barSize={14} fill="#3b82f6" fillOpacity={0.8}>
                {dailySpendData.map((entry, i) => (
                  <Cell
                    key={i}
                    fill={entry.cost > 50 ? "#6366f1" : "#3b82f6"}
                    fillOpacity={0.8}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Budget Consumed Gauges */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl">
        <h3 className="text-[15px] font-semibold text-[var(--foreground)] mb-4">
          Budget Consumption by Agent
        </h3>
        <div className="space-y-4">
          {data.agent_breakdown.map((agent) => (
            <BudgetGaugeBar
              key={agent.agent_id}
              label={agent.agent_name}
              consumedPct={agent.budget_consumed_pct}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
