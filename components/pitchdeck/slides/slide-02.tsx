"use client";

import { motion } from "framer-motion";import {
  ArrowDown,
  Zap,
  Workflow,
  Boxes,
  ShieldCheck,
  BarChart3,
  Database,
  Bot,
  Code,
  GitBranch,
  Cloud,
  FileCode,
} from "lucide-react";

/* ─── Arrow data: [x1%, y1%, x2%, y2%] ─── */
const chaosArrows: [number, number, number, number][] = [
  [10, 10, 40, 8],
  [10, 10, 14, 32],
  [40, 8, 46, 30],
  [40, 8, 70, 14],
  [70, 14, 78, 34],
  [46, 30, 78, 34],
  [46, 30, 20, 54],
  [14, 32, 30, 76],
  [20, 54, 50, 60],
  [78, 34, 80, 52],
  [80, 52, 64, 80],
  [50, 60, 64, 80],
  [14, 88, 30, 76],
];

/* ─── Chaotic node data ─── */
interface ChaosNode {
  id: string;
  label: string;
  top: string;
  left: string;
  size: "sm" | "md" | "lg";
  annotation?: string;
}

const chaosNodes: ChaosNode[] = [
  { id: "n1", label: "CrewAI agent", top: "6%", left: "4%", size: "sm", annotation: "duplicate system prompt" },
  { id: "n2", label: "Cursor workflow", top: "3%", left: "34%", size: "md", annotation: "no shared context" },
  { id: "n3", label: "Azure agent", top: "10%", left: "66%", size: "md", annotation: "cost not visible" },
  { id: "n4", label: "Anthropic (Opus)", top: "28%", left: "7%", size: "sm" },
  { id: "n5", label: "OpenAI (cheap model)", top: "26%", left: "38%", size: "md", annotation: "different models chosen" },
  { id: "n6", label: "Internal tool", top: "32%", left: "72%", size: "sm", annotation: "no attribution" },
  { id: "n7", label: "Zapier / automation", top: "52%", left: "12%", size: "sm" },
  { id: "n8", label: "Custom script", top: "58%", left: "44%", size: "sm", annotation: "retries / loops hidden" },
  { id: "n9", label: "CrewAI agent", top: "50%", left: "74%", size: "sm" },
  { id: "n10", label: "OpenAI (GPT-4)", top: "74%", left: "22%", size: "md" },
  { id: "n11", label: "Custom script", top: "78%", left: "58%", size: "sm" },
  { id: "n12", label: "Cursor workflow", top: "85%", left: "8%", size: "sm" },
];

const toolPills = [
  { name: "CrewAI", icon: Bot },
  { name: "Cursor", icon: Code },
  { name: "LangGraph", icon: GitBranch },
  { name: "Azure", icon: Cloud },
  { name: "Scripts", icon: FileCode },
];

function nodeSizeClasses(size: ChaosNode["size"]) {
  switch (size) {
    case "lg":
      return "px-3.5 py-2 text-[13px]";
    case "md":
      return "px-3 py-1.5 text-[11px]";
    case "sm":
    default:
      return "px-2.5 py-1 text-[10px]";
  }
}

export default function Slide02() {
  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="shrink-0 text-center">
        <h1 className="text-xl font-bold tracking-tight text-[color:var(--foreground)] sm:text-2xl lg:text-3xl">
        <span className="text-[color:var(--accent)]">Problem 1:</span> AI is already running your Enterprise. You just <span className="text-[color:var(--accent)]">can&apos;t see it or govern it.</span>
        </h1>
        <p className="mt-1 text-[color:var(--accent)] sm:text-base">
        No one knows what is running, where it runs, or what it costs.
        </p>
      </div>

      {/* Main split */}
      <div className="mt-4 flex flex-1 gap-4 min-h-0">
        {/* LEFT: Chaos */}
        <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
          <div className="shrink-0 flex items-center justify-center gap-2">
            <Zap className="h-4 w-4 text-[color:var(--accent)]" />
            <h3 className="text-center text-base font-bold text-[color:var(--foreground)] sm:text-lg">
              Today — Fragmented Execution
            </h3>
          </div>

          <p className="shrink-0 mt-1 text-center text-xs leading-snug text-[color:var(--muted)] sm:text-sm">
            <strong className="text-[color:var(--foreground)]">Cost compounds</strong> with execution.{" "}
            <strong className="text-[color:var(--foreground)]">Context compounds</strong> with state.{" "}
            <strong className="text-[color:var(--foreground)]">Neither is governed</strong> today.
          </p>

          {/* Chaos graph */}
          <div className="relative flex-1 min-h-0 mt-2">
            {/* SVG arrows */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" preserveAspectRatio="none">
              {chaosArrows.map(([x1, y1, x2, y2], i) => (
                <line
                  key={i}
                  x1={`${x1}%`}
                  y1={`${y1}%`}
                  x2={`${x2}%`}
                  y2={`${y2}%`}
                  stroke="rgba(148,163,184,0.18)"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
              ))}
            </svg>

            {chaosNodes.map((node, i) => (
              <motion.div
                key={node.id}
                className="absolute z-10 flex flex-col items-center"
                style={{ top: node.top, left: node.left }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: (i % 5) * 0.06 + 0.02 }}
              >
                <div
                  className={`rounded-lg border border-[color:var(--border)] bg-[color:var(--panel)] font-medium text-[color:var(--foreground)] shadow-sm transition-all duration-150 ease-out cursor-default hover:scale-105 hover:-translate-y-0.5 hover:shadow-lg hover:border-[color:var(--accent)]/40 ${nodeSizeClasses(node.size)}`}
                >
                  {node.label}
                </div>
                {node.annotation && (
                  <span className="mt-1 max-w-[100px] text-center text-[9px] font-medium text-[color:var(--accent)]/80 sm:text-[10px]">
                    {node.annotation}
                  </span>
                )}
              </motion.div>
            ))}
          </div>

          <p className="shrink-0 text-center text-xs font-bold tracking-wide text-[color:var(--muted)] mt-1">
            No unified view. No shared memory. <span className="text-[color:var(--foreground)]">No control.</span>
          </p>
        </div>

        {/* Divider */}
        <div className="w-px shrink-0 bg-[color:var(--border)]" />

        {/* RIGHT: Clean */}
        <div className="flex flex-1 flex-col min-h-0">
          <div className="shrink-0 flex items-center justify-center gap-2">
            <Workflow className="h-4 w-4 text-[color:var(--accent)]" />
            <h3 className="text-center text-base font-bold text-[color:var(--foreground)] sm:text-lg">
              Future — Unified System
            </h3>
          </div>

          <div className="relative flex flex-1 flex-col items-center justify-center py-2">
            {/* Feedback loop arrow */}
            <div className="absolute right-1 top-3 bottom-3 hidden w-px bg-[color:var(--accent)]/30 sm:block">
              <div className="absolute -top-1 -left-[3px] h-0 w-0 border-b-[6px] border-l-[4px] border-r-[4px] border-b-[color:var(--accent)]/50 border-l-transparent border-r-transparent" />
            </div>

            <div className="flex w-full max-w-[380px] flex-col items-center gap-2 sm:max-w-[440px] sm:gap-3">
              {/* Execution Surface — dotted layer with tools inside */}
              <div className="w-full rounded-xl border-2 border-dashed border-[color:var(--accent)]/50 bg-[color:var(--accent)]/[0.06] px-4 py-3 text-center shadow-sm transition-all duration-150 ease-out hover:scale-[1.03] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[color:var(--accent-glow)]">
                <div className="flex items-center justify-center gap-2.5 border-b border-[color:var(--border)] pb-2">
                  <Boxes className="h-4 w-4 text-[color:var(--accent)]" />
                  <h3 className="text-sm font-bold text-[color:var(--foreground)] sm:text-base">
                    Execution Surface
                  </h3>
                </div>
                {/* Tool pills inside the box */}
                <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                  {toolPills.map(({ name, icon: Icon }) => (
                    <div
                      key={name}
                      className="inline-flex items-center gap-1 rounded-full border border-[color:var(--border)] bg-[color:var(--panel)] px-2 py-0.5 text-[10px] font-medium text-[color:var(--muted)] shadow-sm transition-all duration-150 ease-out hover:scale-105 hover:border-[color:var(--accent)]/40 hover:text-[color:var(--foreground)] sm:px-2.5 sm:py-1 sm:text-[11px]"
                    >
                      <Icon className="h-3 w-3" />
                      {name}
                    </div>
                  ))}
                </div>
              </div>

              <ArrowDown className="h-4 w-4 text-[color:var(--accent)]/60 sm:h-5 sm:w-5" />

              {/* Control Plane */}
              <div className="w-full rounded-xl border-2 border-[color:var(--accent)]/60 bg-[color:var(--accent)]/10 px-5 py-3 text-center shadow-sm transition-all duration-150 ease-out hover:scale-[1.03] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[color:var(--accent-glow)]">
                <div className="flex items-center justify-center gap-2.5 border-b border-[color:var(--border)] pb-2">
                  <ShieldCheck className="h-4 w-4 text-[color:var(--accent)]" />
                  <h3 className="text-sm font-bold text-[color:var(--foreground)] sm:text-base">
                    Control Plane
                  </h3>
                </div>
                <div className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--accent)] sm:text-xs">
                  [Governance]
                </div>
              </div>

              <ArrowDown className="h-4 w-4 text-[color:var(--accent)]/60 sm:h-5 sm:w-5" />

              {/* Execution */}
              <div className="w-full rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] px-5 py-3 text-center shadow-sm transition-all duration-150 ease-out hover:scale-[1.03] hover:-translate-y-0.5 hover:shadow-lg hover:border-[color:var(--accent)]/30">
                <div className="flex items-center justify-center gap-2.5 border-b border-[color:var(--border)] pb-2">
                  <Zap className="h-4 w-4 text-[color:var(--accent)]" />
                  <h3 className="text-sm font-bold text-[color:var(--foreground)] sm:text-base">
                    Execution
                  </h3>
                </div>
                <div className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--muted)] sm:text-xs">
                  [Orchestration]
                </div>
              </div>

              <ArrowDown className="h-4 w-4 text-[color:var(--accent)]/60 sm:h-5 sm:w-5" />

              {/* Cost + Context */}
              <div className="w-full rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] px-5 py-3 text-center shadow-sm transition-all duration-150 ease-out hover:scale-[1.03] hover:-translate-y-0.5 hover:shadow-lg hover:border-[color:var(--accent)]/30">
                <div className="flex items-center justify-center gap-2.5 border-b border-[color:var(--border)] pb-2">
                  <BarChart3 className="h-4 w-4 text-[color:var(--accent)]" />
                  <h3 className="text-sm font-bold text-[color:var(--foreground)] sm:text-base">
                    Cost + Context
                  </h3>
                </div>
                <div className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--muted)] sm:text-xs">
                  [Allocation] [State]
                </div>
              </div>

              <ArrowDown className="h-4 w-4 text-[color:var(--accent)]/60 sm:h-5 sm:w-5" />

              {/* System of Record */}
              <div className="w-full rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] px-5 py-3 text-center shadow-sm transition-all duration-150 ease-out hover:scale-[1.03] hover:-translate-y-0.5 hover:shadow-lg hover:border-[color:var(--accent)]/30">
                <div className="flex items-center justify-center gap-2.5 border-b border-[color:var(--border)] pb-2">
                  <Database className="h-4 w-4 text-[color:var(--accent)]" />
                  <h3 className="text-sm font-bold text-[color:var(--foreground)] sm:text-base">
                    System of Record
                  </h3>
                </div>
                <div className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--muted)] sm:text-xs">
                  [Audit]
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="shrink-0 mt-3 text-center text-xs font-bold text-[color:var(--foreground)] sm:text-sm">
      Execution is already compounding. Visibility has not caught up.
      </div>
    </div>
  );
}
