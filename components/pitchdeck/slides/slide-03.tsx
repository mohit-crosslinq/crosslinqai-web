"use client";

import { Tree } from "../ui/tree";
import {
  ArrowRight,
  GitBranch,
  Cpu,
  CheckCircle,
  RefreshCw,
  ChevronRight,
  CircleDot,
  Activity,
  TrendingUp,
  Database,
  DollarSign,
  Lock,
  Boxes,
} from "lucide-react";

const newWorldTree = {
  id: "root",
  label: "Agent",
  children: [
    {
      id: "t1",
      label: "Tool",
      children: [
        {
          id: "sa1",
          label: "Sub-agent",
          children: [
            { id: "leaf1", label: "Sub-agent" },
            { id: "leaf2", label: "Sub-agent" },
          ],
        },
      ],
    },
    {
      id: "m1",
      label: "Model",
      children: [
        {
          id: "sa2",
          label: "Sub-agent",
          children: [
            { id: "leaf3", label: "Sub-agent" },
            { id: "leaf4", label: "Sub-agent" },
          ],
        },
      ],
    },
    {
      id: "t2",
      label: "Tool",
      children: [
        {
          id: "sa3",
          label: "Sub-agent",
          children: [
            { id: "leaf5", label: "Sub-agent" },
            { id: "leaf6", label: "Sub-agent" },
          ],
        },
      ],
    },
  ],
};

export default function Slide03() {
  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="shrink-0 text-center">
        <h1 className="text-xl font-bold tracking-tight text-[color:var(--foreground)] sm:text-2xl lg:text-3xl">
        <span className="text-[color:var(--accent)]">Problem 2:</span> AI Execution is no longer a single, bounded request - its a fission reaction
        </h1>
        <p className="mt-1 text-sm text-[color:var(--accent)] sm:text-base">
        What used to be one call is now a workflow of agents, tools, retries, and loops - mirroring the early log explosion in microservices.
        </p>
      </div>

      {/* Main split */}
      <div className="mt-4 flex flex-1 gap-4 min-h-0">
        {/* LEFT: Old World */}
        <div className="flex flex-1 flex-col min-h-0">
          <div className="shrink-0 flex items-center justify-center gap-2">
            <CircleDot className="h-4 w-4 text-[color:var(--accent)]" />
            <h3 className="text-center text-base font-bold text-[color:var(--foreground)] sm:text-lg">
              Discrete Systems (Old World)
            </h3>
          </div>

          <div className="relative flex flex-1 flex-col items-center justify-center py-4">
            {/* Linear flow */}
            <div className="flex w-full max-w-[300px] items-center justify-between sm:max-w-[360px]">
              <div className="flex flex-col items-center gap-2">
                <ArrowRight className="h-4 w-4 text-[color:var(--muted)] sm:h-5 sm:w-5" />
                <span className="text-[10px] font-medium text-[color:var(--muted)] sm:text-xs">
                  Request
                </span>
              </div>

              <div className="mx-2 h-px flex-1 bg-[color:var(--border)] sm:mx-3" />

              <div className="rounded-lg border border-[color:var(--border)] bg-[color:var(--panel)] px-5 py-2 text-center shadow-sm sm:px-6 sm:py-2.5">
                <div className="flex items-center justify-center gap-1.5">
                  <Cpu className="h-3.5 w-3.5 text-[color:var(--accent)]" />
                  <span className="text-xs font-bold text-[color:var(--foreground)] sm:text-sm">
                    Compute
                  </span>
                </div>
              </div>

              <div className="mx-2 h-px flex-1 bg-[color:var(--border)] sm:mx-3" />

              <div className="flex flex-col items-center gap-2">
                <CheckCircle className="h-4 w-4 text-[color:var(--muted)] sm:h-5 sm:w-5" />
                <span className="text-[10px] font-medium text-[color:var(--muted)] sm:text-xs">
                  Response
                </span>
              </div>
            </div>
          </div>

          {/* Bottom summary */}
          <div className="shrink-0 rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] p-3 text-center sm:p-4">
            <div className="space-y-2 text-[10px] font-semibold text-[color:var(--muted)] sm:text-xs">
              <p className="flex items-center justify-center gap-1.5">
                <DollarSign className="h-3 w-3 text-[color:var(--accent)]" />
                Cost ∝ requests
              </p>
              <p className="flex items-center justify-center gap-1.5">
                <Database className="h-3 w-3 text-[color:var(--accent)]" />
                State = external
              </p>
              <p className="flex items-center justify-center gap-1.5">
                <Lock className="h-3 w-3 text-[color:var(--accent)]" />
                Execution = bounded
              </p>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="w-px shrink-0 bg-[color:var(--border)]" />

        {/* RIGHT: New World */}
        <div className="flex flex-1 flex-col min-h-0">
          <div className="shrink-0 flex items-center justify-center gap-2">
            <GitBranch className="h-4 w-4 text-[color:var(--accent)]" />
            <h3 className="text-center text-base font-bold text-[color:var(--foreground)] sm:text-lg">
              AI Systems (New World)
            </h3>
          </div>

          {/* Chip above Retry */}
          <div className="shrink-0 mt-1 flex justify-center">
            <span className="rounded-full border border-[color:var(--accent)]/20 bg-[color:var(--accent)]/[0.06] px-2.5 py-0.5 text-[9px] font-medium text-[color:var(--accent)]/70 sm:text-[10px]">
              Multi-step, branching, retrying execution
            </span>
          </div>

          {/* Retry label */}
          <div className="shrink-0 mt-1 flex items-center justify-center gap-2">
            <div className="h-px w-6 bg-[color:var(--accent)]/30 sm:w-8" />
            <span className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider text-[color:var(--accent)]/70 sm:text-[10px]">
              <RefreshCw className="h-3 w-3" />
              Retry
            </span>
            <div className="h-px w-6 bg-[color:var(--accent)]/30 sm:w-8" />
          </div>

          {/* Tree */}
          <div className="relative flex flex-1 items-start justify-center overflow-auto py-2">
            <Tree node={newWorldTree} />
          </div>

          {/* Bottom summary */}
          <div className="shrink-0 rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] p-3 text-center sm:p-4">
            <div className="space-y-2 text-[10px] font-semibold text-[color:var(--muted)] sm:text-xs">
              <p className="flex items-center justify-center gap-1.5">
                <Activity className="h-3 w-3 text-[color:var(--accent)]" />
                Execution ={" "}
                <span className="text-[color:var(--foreground)]">continuous</span>
              </p>
              <p className="flex items-center justify-center gap-1.5">
                <GitBranch className="h-3 w-3 text-[color:var(--accent)]" />
                State ={" "}
                <span className="text-[color:var(--foreground)]">
                  internal + evolving
                </span>
              </p>
              <p className="flex items-center justify-center gap-1.5">
                <TrendingUp className="h-3 w-3 text-[color:var(--accent)]" />
                Cost ∝{" "}
                <span className="text-[color:var(--foreground)]">
                  execution depth
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom section: What changes */}
      <div className="shrink-0 mt-4">
        <div className="mx-auto max-w-2xl rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] p-4 sm:p-5">
          <div className="flex items-center justify-center gap-2.5 border-b border-[color:var(--border)] pb-3">
            <Boxes className="h-4 w-4 text-[color:var(--accent)]" />
            <h4 className="text-sm font-bold text-[color:var(--foreground)] sm:text-base">
              What changes
            </h4>
          </div>
          <ul className="mt-3 space-y-2 text-center text-xs text-[color:var(--muted)] sm:text-sm">
            <li>
              <span className="inline-flex items-center gap-2">
                <ChevronRight className="h-3.5 w-3.5 text-[color:var(--accent)]" />
                Execution expands during runtime
              </span>
            </li>
            <li>
              <span className="inline-flex items-center gap-2">
                <ChevronRight className="h-3.5 w-3.5 text-[color:var(--accent)]" />
                Cost no longer maps to requests —{" "}
                <span className="font-semibold text-[color:var(--foreground)]">
                  it maps to depth
                </span>
              </span>
            </li>
            <li>
              <span className="inline-flex items-center gap-2">
                <ChevronRight className="h-3.5 w-3.5 text-[color:var(--accent)]" />
                State accumulates across steps and{" "}
                <span className="font-semibold text-[color:var(--foreground)]">
                  shapes behavior
                </span>
              </span>
            </li>
          </ul>
        </div>

        <p className="mt-3 text-center text-xs font-bold text-[color:var(--foreground)] sm:text-sm">
        AI systems don’t respond — they run. 
        </p>
      </div>
    </div>
  );
}
