"use client";

import { useState, useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  Search,
  Activity,
  MonitorPlay,
  Zap,
} from "lucide-react";
import { apiGetCalls, apiGetSessions, apiGetAgents } from "@/lib/api-client";
import { formatDateTime, formatCurrency, formatDuration, cn, timeAgo } from "@/lib/utils";
import { DataTable, Column } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { SlideDrawer } from "@/components/shared/slide-drawer";
import { JsonViewer } from "@/components/shared/json-viewer";
import type { Call, Session } from "@/lib/types";

type Tab = "calls" | "sessions";

const TIME_FILTERS = [
  { label: "24h", value: "last_24h" },
  { label: "7d", value: "last_7d" },
  { label: "30d", value: "last_30d" },
];

export default function TelemetryPage() {
  const [tab, setTab] = useState<Tab>("calls");
  const [timeFilter, setTimeFilter] = useState("last_24h");
  const [agentFilter, setAgentFilter] = useState("");
  const [modelFilter, setModelFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCall, setSelectedCall] = useState<Call | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { data: agentsData } = useQuery({
    queryKey: ["agents"],
    queryFn: () => apiGetAgents(),
  });
  const agents = useMemo(() => agentsData?.data ?? [], [agentsData]);


  const { data: callsData, isLoading: callsLoading } = useQuery({
    queryKey: ["calls", agentFilter, modelFilter, statusFilter, search],
    queryFn: () =>
      apiGetCalls({
        agent_id: agentFilter || undefined,
        model: modelFilter || undefined,
        status: statusFilter || undefined,
        search: search || undefined,
      }),
  });
  const calls = useMemo(() => callsData?.data ?? [], [callsData]);

  const { data: sessionsData, isLoading: sessionsLoading } = useQuery({
    queryKey: ["sessions", agentFilter],
    queryFn: () =>
      apiGetSessions({
        agent_id: agentFilter || undefined,
        status: statusFilter || undefined,
      }),
  });
  const sessions = sessionsData?.data ?? [];

  const agentNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const a of agents) map[a.id] = a.name;
    return map;
  }, [agents]);

  const handleCallClick = useCallback((call: Call) => {
    setSelectedCall(call);
    setDrawerOpen(true);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
    setTimeout(() => setSelectedCall(null), 200);
  }, []);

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
      key: "agent_id",
      label: "Agent",
      render: (c) => (
        <Link
          href={`/agents/${c.agent_id}`}
          className="text-[var(--accent)] hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          {agentNameMap[c.agent_id] || c.agent_id}
        </Link>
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

  const sessionColumns: Column<Session>[] = [
    {
      key: "session_token",
      label: "Session Token",
      render: (s) => (
        <Link
          href={`/telemetry/session/${s.id}`}
          className="font-mono text-[var(--accent)] hover:underline"
        >
          {s.session_token.length > 20
            ? s.session_token.slice(0, 20) + "..."
            : s.session_token}
        </Link>
      ),
    },
    {
      key: "agent_id",
      label: "Agent",
      render: (s) => (
        <Link
          href={`/agents/${s.agent_id}`}
          className="text-[var(--accent)] hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          {agentNameMap[s.agent_id] || s.agent_id}
        </Link>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (s) => <StatusBadge status={s.status} />,
    },
    {
      key: "started_at",
      label: "Started",
      render: (s) => (
        <span className="text-[var(--muted)]">{timeAgo(s.started_at)}</span>
      ),
    },
    {
      key: "call_count",
      label: "Calls",
      render: (s) => (
        <span className="font-mono text-[var(--foreground)]">
          {s.call_count}
        </span>
      ),
    },
    {
      key: "total_tokens",
      label: "Tokens",
      render: (s) => (
        <span className="font-mono text-[var(--muted)]">
          {s.total_tokens.toLocaleString()}
        </span>
      ),
    },
    {
      key: "total_cost_cents",
      label: "Cost",
      render: (s) => (
        <span className="font-mono text-[var(--foreground)]">
          {formatCurrency(s.total_cost_cents)}
        </span>
      ),
    },
  ];

  const uniqueModels = useMemo(
    () => [...new Set(calls.map((c) => c.model_used))],
    [calls]
  );

  return (
    <div className="px-6 py-6 space-y-5">
      <div>
        <h1 className="text-[18px] font-semibold text-[var(--foreground)] tracking-tight">
          Telemetry
        </h1>
        <p className="text-[13px] text-[var(--muted)] mt-0.5">
          Monitor every LLM call across your organization
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--panel)] p-1 w-fit">
        {([
          { key: "calls" as Tab, label: "All Calls", icon: Activity },
          { key: "sessions" as Tab, label: "Sessions", icon: MonitorPlay },
        ]).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={cn(
              "flex items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-medium transition-colors",
              tab === key
                ? "bg-[var(--accent)] text-white shadow"
                : "text-[var(--muted)] hover:text-[var(--foreground)]"
            )}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-2 flex-wrap">
        {TIME_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setTimeFilter(f.value)}
            className={cn(
              "rounded-xl border px-3 py-1.5 text-[12px] transition-colors",
              timeFilter === f.value
                ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--foreground)]"
            )}
          >
            {f.label}
          </button>
        ))}

        <span className="w-px h-5 bg-[var(--border)] mx-1" />

        <select
          value={agentFilter}
          onChange={(e) => setAgentFilter(e.target.value)}
          className="rounded-xl border border-[var(--border)] bg-[var(--panel)] px-3 py-1.5 text-[12px] text-[var(--muted)] outline-none focus:border-[var(--accent)]"
        >
          <option value="">All Agents</option>
          {agents.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>

        <select
          value={modelFilter}
          onChange={(e) => setModelFilter(e.target.value)}
          className="rounded-xl border border-[var(--border)] bg-[var(--panel)] px-3 py-1.5 text-[12px] text-[var(--muted)] outline-none focus:border-[var(--accent)]"
        >
          <option value="">All Models</option>
          {uniqueModels.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[var(--border)] bg-[var(--panel)] px-3 py-1.5 text-[12px] text-[var(--muted)] outline-none focus:border-[var(--accent)]"
        >
          <option value="">All Status</option>
          <option value="success">Success</option>
          <option value="error">Error</option>
        </select>

        <div className="relative flex-1 min-w-[200px]">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
          />
          <input
            type="text"
            placeholder="Search by call ID, model, error..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--panel)] pl-9 pr-3 py-1.5 text-[12px] text-[var(--foreground)] placeholder:text-[var(--muted)] outline-none focus:border-[var(--accent)]"
          />
        </div>
      </div>

      {/* Data Table */}
      {tab === "calls" ? (
        <DataTable
          columns={callColumns}
          data={calls}
          loading={callsLoading}
          emptyMessage="No calls found"
          emptyIcon={
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--background)]">
              <Zap size={24} className="text-[var(--muted)]" />
            </div>
          }
          onRowClick={handleCallClick}
          idKey="id"
        />
      ) : (
        <DataTable
          columns={sessionColumns}
          data={sessions}
          loading={sessionsLoading}
          emptyMessage="No sessions found"
          emptyIcon={
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--background)]">
              <MonitorPlay size={24} className="text-[var(--muted)]" />
            </div>
          }
          rowHref={(s) => `/telemetry/session/${s.id}`}
          idKey="id"
        />
      )}

      {/* Call Detail Drawer */}
      <SlideDrawer
        open={drawerOpen && !!selectedCall}
        onClose={handleCloseDrawer}
        title={`Call ${selectedCall?.id || ""}`}
        width="xl"
      >
        {selectedCall && (
          <div className="space-y-5">
            {/* Metadata Card */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl">
              <h3 className="text-[13px] font-medium text-[var(--muted)] mb-3">
                Metadata
              </h3>
              <div className="grid grid-cols-2 gap-4 text-[13px]">
                <div>
                  <span className="text-[var(--muted)]">Session ID</span>
                  <p>
                    <Link
                      href={`/telemetry/session/${selectedCall.session_id}`}
                      className="text-[var(--accent)] hover:underline font-mono"
                    >
                      {selectedCall.session_id}
                    </Link>
                  </p>
                </div>
                <div>
                  <span className="text-[var(--muted)]">Agent</span>
                  <p>
                    <Link
                      href={`/agents/${selectedCall.agent_id}`}
                      className="text-[var(--accent)] hover:underline"
                    >
                      {agentNameMap[selectedCall.agent_id] || selectedCall.agent_id}
                    </Link>
                  </p>
                </div>
                <div>
                  <span className="text-[var(--muted)]">User</span>
                  <p className="text-[var(--foreground)]">{selectedCall.session_id}</p>
                </div>
                <div>
                  <span className="text-[var(--muted)]">Time</span>
                  <p className="text-[var(--foreground)] font-mono text-[12px]">
                    {new Date(selectedCall.created_at).toISOString()}
                  </p>
                </div>
                <div>
                  <span className="text-[var(--muted)]">Model</span>
                  <p className="text-[var(--foreground)]">{selectedCall.model_used}</p>
                </div>
                <div>
                  <span className="text-[var(--muted)]">Provider</span>
                  <p className="text-[var(--foreground)] capitalize">{selectedCall.provider}</p>
                </div>
              </div>
            </div>

            {/* Token Breakdown */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl">
              <h3 className="text-[13px] font-medium text-[var(--muted)] mb-4">
                Token Breakdown
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[13px]">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-blue-400" />
                    <span className="text-[var(--muted)]">Input tokens</span>
                  </div>
                  <span className="font-mono text-[var(--foreground)]">
                    {selectedCall.tokens_input.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[13px]">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="text-[var(--muted)]">Output tokens</span>
                  </div>
                  <span className="font-mono text-[var(--foreground)]">
                    {selectedCall.tokens_output.toLocaleString()}
                  </span>
                </div>
                {/* Visual bar */}
                <div className="flex h-2 rounded-full overflow-hidden bg-[var(--border)]/20">
                  <div
                    className="bg-blue-400"
                    style={{
                      width: `${
                        (selectedCall.tokens_input / selectedCall.tokens_total) * 100
                      }%`,
                    }}
                  />
                  <div
                    className="bg-emerald-400"
                    style={{
                      width: `${
                        (selectedCall.tokens_output / selectedCall.tokens_total) * 100
                      }%`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[13px] pt-1 border-t border-[var(--border)]/50">
                  <span className="font-medium text-[var(--foreground)]">Total</span>
                  <span className="font-mono font-medium text-[var(--foreground)]">
                    {selectedCall.tokens_total.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Performance Card */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl">
              <h3 className="text-[13px] font-medium text-[var(--muted)] mb-3">
                Performance
              </h3>
              <div className="grid grid-cols-3 gap-4 text-[13px]">
                <div className="space-y-1">
                  <span className="text-[var(--muted)]">Latency</span>
                  <p className="font-mono text-[var(--foreground)] text-[15px] font-medium">
                    {formatDuration(selectedCall.latency_ms)}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="text-[var(--muted)]">TTFT</span>
                  <p className="font-mono text-[var(--foreground)] text-[15px] font-medium">
                    {selectedCall.ttft_ms != null
                      ? formatDuration(selectedCall.ttft_ms)
                      : "—"}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="text-[var(--muted)]">TPS</span>
                  <p className="font-mono text-[var(--foreground)] text-[15px] font-medium">
                    {selectedCall.tps != null
                      ? `${selectedCall.tps} tokens/s`
                      : "—"}
                  </p>
                </div>
              </div>
            </div>

            {/* Routing Decision */}
            {selectedCall.routing_decision && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl">
                <h3 className="text-[13px] font-medium text-[var(--muted)] mb-3">
                  Routing Decision
                </h3>
                <div className="space-y-3 text-[13px]">
                  <div>
                    <span className="text-[var(--muted)]">Router</span>
                    <p className="text-[var(--foreground)] capitalize">
                      {selectedCall.routing_decision.router}
                    </p>
                  </div>
                  <div>
                    <span className="text-[var(--muted)]">Candidates</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {selectedCall.routing_decision.candidates.map((c) => (
                        <span
                          key={c}
                          className={cn(
                            "rounded-full border px-2.5 py-0.5 text-[11px] font-mono",
                            c === selectedCall.routing_decision!.selected
                              ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                              : "border-[var(--border)] text-[var(--muted)]"
                          )}
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-[var(--muted)]">Reason</span>
                    <p className="text-[var(--foreground)]">
                      {selectedCall.routing_decision.reason}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Error Display */}
            {selectedCall.status === "error" && (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5">
                <h3 className="text-[13px] font-medium text-red-400 mb-3">
                  Error Details
                </h3>
                <div className="space-y-2 text-[13px]">
                  {selectedCall.error_type && (
                    <div>
                      <span className="text-red-400/60">Type</span>
                      <p className="font-mono text-red-400 font-medium">
                        {selectedCall.error_type}
                      </p>
                    </div>
                  )}
                  {selectedCall.error_message && (
                    <div>
                      <span className="text-red-400/60">Message</span>
                      <p className="text-red-400">{selectedCall.error_message}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Request Payload */}
            {selectedCall.request_payload && (
              <div>
                <h3 className="text-[13px] font-medium text-[var(--muted)] mb-2">
                  Request Payload
                </h3>
                <JsonViewer data={selectedCall.request_payload} />
              </div>
            )}

            {/* Response Payload */}
            {selectedCall.response_payload && (
              <div>
                <h3 className="text-[13px] font-medium text-[var(--muted)] mb-2">
                  Response Payload
                </h3>
                <JsonViewer data={selectedCall.response_payload} />
              </div>
            )}
          </div>
        )}
      </SlideDrawer>
    </div>
  );
}
