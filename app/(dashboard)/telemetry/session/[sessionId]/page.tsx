"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  apiGetSessionUsageReport,
  apiGetAgents,
} from "@/lib/api-client";
import {
  formatDateTime,
  formatCurrency,
  formatDuration,
  formatNumber,
} from "@/lib/utils";
import { DataTable, Column } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import type { Call } from "@/lib/types";

export default function SessionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const { data: report, isLoading: reportLoading } = useQuery({
    queryKey: ["session-report", sessionId],
    queryFn: () => apiGetSessionUsageReport(sessionId),
  });

  const { data: agentsData } = useQuery({
    queryKey: ["agents"],
    queryFn: () => apiGetAgents(),
  });
  const agents = agentsData?.data ?? [];
  const agentNameMap: Record<string, string> = {};
  for (const a of agents) agentNameMap[a.id] = a.name;

  if (reportLoading) {
    return (
      <div className="px-6 py-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-white/5 animate-pulse" />
          <div className="h-6 w-56 rounded-md bg-white/5 animate-pulse" />
        </div>
        <div className="h-24 rounded-2xl border border-[var(--border)] bg-[var(--panel)] animate-pulse" />
        <div className="h-64 rounded-2xl border border-[var(--border)] bg-[var(--panel)] animate-pulse" />
      </div>
    );
  }

  const session = report?.session;
  const calls = report?.calls ?? [];

  if (!session) {
    return (
      <div className="px-6 py-6">
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
          <h2 className="text-[15px] font-medium text-[var(--foreground)]">
            Session not found
          </h2>
          <button
            onClick={() => router.back()}
            className="rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2 text-[13px] font-medium text-white shadow hover:brightness-105 transition"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  const status = session.status;

  const callColumns: Column<Call>[] = [
    {
      key: "created_at",
      label: "Time",
      render: (c) => (
        <span className="text-[var(--muted)] whitespace-nowrap">
          {formatDateTime(c.created_at)}
        </span>
      ),
    },
    {
      key: "model_used",
      label: "Model",
      render: (c) => (
        <span className="text-[var(--foreground)]">{c.model_used}</span>
      ),
    },
    {
      key: "tokens",
      label: "Tokens",
      render: (c) => (
        <span className="font-mono text-[var(--muted)] text-[12px]">
          <span className="text-blue-400">{c.tokens_input.toLocaleString()}</span>
          <span className="text-zinc-500"> → </span>
          <span className="text-emerald-400">{c.tokens_output.toLocaleString()}</span>
          <span className="text-zinc-500"> = </span>
          <span className="text-[var(--foreground)]">{c.tokens_total.toLocaleString()}</span>
        </span>
      ),
    },
    {
      key: "cost_cents",
      label: "Cost",
      render: (c) => (
        <span className="font-mono text-[var(--foreground)]">
          {formatCurrency(c.cost_cents)}
        </span>
      ),
    },
    {
      key: "latency_ms",
      label: "Latency",
      render: (c) => (
        <span className="font-mono text-[var(--muted)]">
          {formatDuration(c.latency_ms)}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (c) =>
        c.status === "error" ? (
          <div className="group relative">
            <StatusBadge status="failed" className="cursor-default" />
            {c.error_message && (
              <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block z-50 w-56 rounded-xl border border-red-500/20 bg-[#0d1117] px-3 py-2 text-[11px] text-red-400 shadow-xl">
                {c.error_message}
              </div>
            )}
          </div>
        ) : (
          <StatusBadge status="completed" className="cursor-default" />
        ),
    },
  ];

  const started = new Date(session.started_at);
  const ended = session.ended_at ? new Date(session.ended_at) : null;
  const durationMs = ended != null
    ? ended.getTime() - started.getTime()
    : 0;

  return (
    <div className="px-6 py-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition-colors"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-[18px] font-semibold text-[var(--foreground)] tracking-tight font-mono">
            Session {session.session_token}
          </h1>
          <p className="text-[13px] text-[var(--muted)] mt-0.5">
            {formatDateTime(session.started_at)}
          </p>
        </div>
      </div>

      {/* Session Info */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl">
        <h3 className="text-[13px] font-medium text-[var(--muted)] mb-3">
          Session Info
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-[13px]">
          <div>
            <span className="text-[var(--muted)]">Agent</span>
            <p>
              <Link
                href={`/agents/${session.agent_id}`}
                className="text-[var(--accent)] hover:underline"
              >
                {agentNameMap[session.agent_id] || session.agent_id}
              </Link>
            </p>
          </div>
          <div>
            <span className="text-[var(--muted)]">User</span>
            <p className="text-[var(--foreground)]">{session.user_id}</p>
          </div>
          <div>
            <span className="text-[var(--muted)]">Status</span>
            <p>
              <StatusBadge status={status} />
            </p>
          </div>
          <div>
            <span className="text-[var(--muted)]">Duration</span>
            <p className="font-mono text-[var(--foreground)]">
              {formatDuration(durationMs)}
            </p>
          </div>
          <div>
            <span className="text-[var(--muted)]">Started</span>
            <p className="font-mono text-[var(--foreground)] text-[12px]">
              {new Date(session.started_at).toISOString()}
            </p>
          </div>
          <div>
            <span className="text-[var(--muted)]">Ended</span>
            <p className="font-mono text-[var(--foreground)] text-[12px]">
              {session.ended_at
                ? new Date(session.ended_at).toISOString()
                : "—"}
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4 backdrop-blur-xl text-center">
          <p className="text-[12px] text-[var(--muted)]">Call Count</p>
          <p className="text-[24px] font-semibold text-[var(--foreground)] font-mono mt-1">
            {session.call_count}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4 backdrop-blur-xl text-center">
          <p className="text-[12px] text-[var(--muted)]">Total Tokens</p>
          <p className="text-[24px] font-semibold text-[var(--foreground)] font-mono mt-1">
            {formatNumber(session.total_tokens)}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4 backdrop-blur-xl text-center">
          <p className="text-[12px] text-[var(--muted)]">Total Cost</p>
          <p className="text-[24px] font-semibold text-[var(--foreground)] font-mono mt-1">
            {formatCurrency(session.total_cost_cents)}
          </p>
        </div>
      </div>

      {/* Calls Table */}
      <div>
        <h2 className="text-[15px] font-medium text-[var(--foreground)] mb-3">
          Calls ({calls.length})
        </h2>
        <DataTable
          columns={callColumns}
          data={calls}
          loading={false}
          emptyMessage="No calls in this session"
          rowHref={(c) => `/telemetry/call/${c.id}`}
          idKey="id"
        />
      </div>
    </div>
  );
}
