"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { apiGetCall, apiGetAgents } from "@/lib/api-client";
import { formatDuration, formatDateTime, cn } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/status-badge";
import { JsonViewer } from "@/components/shared/json-viewer";

export default function CallDetailPage() {
  const params = useParams();
  const router = useRouter();
  const callId = params.callId as string;

  const { data: call, isLoading } = useQuery({
    queryKey: ["call", callId],
    queryFn: () => apiGetCall(callId),
  });

  const { data: agentsData } = useQuery({
    queryKey: ["agents"],
    queryFn: () => apiGetAgents(),
  });
  const agents = agentsData?.data ?? [];
  const agentNameMap: Record<string, string> = {};
  for (const a of agents) agentNameMap[a.id] = a.name;

  if (isLoading) {
    return (
      <div className="px-6 py-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-white/5 animate-pulse" />
          <div className="h-6 w-48 rounded-md bg-white/5 animate-pulse" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl border border-[var(--border)] bg-[var(--panel)] animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!call) {
    return (
      <div className="px-6 py-6">
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
          <h2 className="text-[15px] font-medium text-[var(--foreground)]">
            Call not found
          </h2>
          <p className="text-[13px] text-[var(--muted)]">
            The call you are looking for does not exist.
          </p>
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

  const inputCostFormatted =
    call.cost_cents > 0 && call.tokens_total > 0
      ? `$${((call.cost_cents / 100) * (call.tokens_input / call.tokens_total)).toFixed(4)}`
      : "$0.0000";
  const outputCostFormatted =
    call.cost_cents > 0 && call.tokens_total > 0
      ? `$${((call.cost_cents / 100) * (call.tokens_output / call.tokens_total)).toFixed(4)}`
      : "$0.0000";
  const totalCostFormatted = `$${(call.cost_cents / 100).toFixed(4)}`;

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
            Call {call.id}
          </h1>
          <p className="text-[13px] text-[var(--muted)] mt-0.5">
            {formatDateTime(call.created_at)}
          </p>
        </div>
        <StatusBadge status={call.status === "success" ? "completed" : "failed"} className="ml-auto" />
      </div>

      {/* Metadata Card Grid */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl">
        <h3 className="text-[13px] font-medium text-[var(--muted)] mb-3">
          Metadata
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-[13px]">
          <div>
            <span className="text-[var(--muted)]">Session ID</span>
            <p>
              <Link
                href={`/telemetry/session/${call.session_id}`}
                className="text-[var(--accent)] hover:underline font-mono"
              >
                {call.session_id}
              </Link>
            </p>
          </div>
          <div>
            <span className="text-[var(--muted)]">Agent</span>
            <p>
              <Link
                href={`/agents/${call.agent_id}`}
                className="text-[var(--accent)] hover:underline"
              >
                {agentNameMap[call.agent_id] || call.agent_id}
              </Link>
            </p>
          </div>
          <div>
            <span className="text-[var(--muted)]">User</span>
            <p className="text-[var(--foreground)] font-mono text-[12px]">
              {call.session_id}
            </p>
          </div>
          <div>
            <span className="text-[var(--muted)]">Time (UTC)</span>
            <p className="text-[var(--foreground)] font-mono text-[12px]">
              {new Date(call.created_at).toISOString()}
            </p>
          </div>
          <div>
            <span className="text-[var(--muted)]">Model</span>
            <p className="text-[var(--foreground)]">{call.model_used}</p>
          </div>
          <div>
            <span className="text-[var(--muted)]">Provider</span>
            <p className="text-[var(--foreground)] capitalize">{call.provider}</p>
          </div>
        </div>
      </div>

      {/* Token Breakdown Card */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl">
        <h3 className="text-[13px] font-medium text-[var(--muted)] mb-4">
          Token Breakdown
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-[13px]">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-400" />
              <span className="text-[var(--muted)]">Input tokens</span>
              <span className="font-mono text-[11px] text-[var(--muted)]">
                ({inputCostFormatted})
              </span>
            </div>
            <span className="font-mono text-[var(--foreground)]">
              {call.tokens_input.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between text-[13px]">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="text-[var(--muted)]">Output tokens</span>
              <span className="font-mono text-[11px] text-[var(--muted)]">
                ({outputCostFormatted})
              </span>
            </div>
            <span className="font-mono text-[var(--foreground)]">
              {call.tokens_output.toLocaleString()}
            </span>
          </div>
          <div className="flex h-2 rounded-full overflow-hidden bg-[var(--border)]/20">
            <div
              className="bg-blue-400"
              style={{
                width: `${(call.tokens_input / call.tokens_total) * 100}%`,
              }}
            />
            <div
              className="bg-emerald-400"
              style={{
                width: `${(call.tokens_output / call.tokens_total) * 100}%`,
              }}
            />
          </div>
          <div className="flex items-center justify-between text-[13px] pt-1 border-t border-[var(--border)]/50">
            <span className="font-medium text-[var(--foreground)]">Total</span>
            <span className="font-mono font-medium text-[var(--foreground)]">
              {call.tokens_total.toLocaleString()}
              <span className="text-[var(--muted)] ml-2 text-[12px] font-normal">
                ({totalCostFormatted})
              </span>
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
              {formatDuration(call.latency_ms)}
            </p>
          </div>
          <div className="space-y-1">
            <span className="text-[var(--muted)]">Time to First Token</span>
            <p className="font-mono text-[var(--foreground)] text-[15px] font-medium">
              {call.ttft_ms != null ? formatDuration(call.ttft_ms) : "—"}
            </p>
          </div>
          <div className="space-y-1">
            <span className="text-[var(--muted)]">Tokens per Second</span>
            <p className="font-mono text-[var(--foreground)] text-[15px] font-medium">
              {call.tps != null ? `${call.tps} tokens/s` : "—"}
            </p>
          </div>
        </div>
      </div>

      {/* Routing Decision Card */}
      {call.routing_decision && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl">
          <h3 className="text-[13px] font-medium text-[var(--muted)] mb-3">
            Routing Decision
          </h3>
          <div className="space-y-3 text-[13px]">
            <div>
              <span className="text-[var(--muted)]">Router</span>
              <p className="text-[var(--foreground)] capitalize">
                {call.routing_decision.router}
              </p>
            </div>
            <div>
              <span className="text-[var(--muted)]">Candidates</span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {call.routing_decision.candidates.map((c) => (
                  <span
                    key={c}
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-[11px] font-mono",
                      c === call.routing_decision!.selected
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
                {call.routing_decision.reason}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {call.status === "error" && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5">
          <h3 className="text-[13px] font-medium text-red-400 mb-3">
            Error Details
          </h3>
          <div className="space-y-2 text-[13px]">
            {call.error_type && (
              <div>
                <span className="text-red-400/60">Type</span>
                <p className="font-mono text-red-400 font-medium">
                  {call.error_type}
                </p>
              </div>
            )}
            {call.error_message && (
              <div>
                <span className="text-red-400/60">Message</span>
                <p className="text-red-400">{call.error_message}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Request Payload */}
      {call.request_payload && (
        <div>
          <h3 className="text-[13px] font-medium text-[var(--muted)] mb-2">
            Request Payload
          </h3>
          <JsonViewer data={call.request_payload} />
        </div>
      )}

      {/* Response Payload */}
      {call.response_payload && (
        <div>
          <h3 className="text-[13px] font-medium text-[var(--muted)] mb-2">
            Response Payload
          </h3>
          <JsonViewer data={call.response_payload} />
        </div>
      )}
    </div>
  );
}
