"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Users,
  Server,
  Fingerprint,
  ShieldCheck,
  Database,
  Gauge,
  Eye,
  Layers,
} from "lucide-react";

const controlBlocks = [
  { id: "identity", title: "Identity", subtitle: "Who/what is executing", Icon: Fingerprint },
  { id: "control", title: "Control", subtitle: "Budgets, policies, enforcement", Icon: ShieldCheck },
  { id: "context", title: "Context", subtitle: "Memory across execution", Icon: Database },
  { id: "allocation", title: "Allocation", subtitle: "Optimize cost / quality", Icon: Gauge },
  { id: "visibility", title: "Visibility", subtitle: "Unified view across org", Icon: Eye },
];

export default function Slide06() {
  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="shrink-0 text-center">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-xl font-bold tracking-tight text-[color:var(--foreground)] sm:text-2xl lg:text-3xl"
        >
          What&apos;s missing is not another tool — but a system layer
        </motion.h1>
      </div>

      {/* Main content */}
      <div className="mt-5 flex flex-1 gap-5 min-h-0">
        {/* LEFT: Stacked layers */}
        <div className="flex flex-[3] flex-col items-center justify-center min-h-0">
          {/* ── Top Layer: Applications / Agents ── */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative z-30 w-full max-w-[520px] -mb-4 rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)]/80 px-5 py-3 text-center shadow-lg backdrop-blur-sm sm:px-6 sm:py-4"
          >
            <div className="flex items-center justify-center gap-2">
              <Users className="h-4 w-4 text-[color:var(--accent)]" />
              <h3 className="text-sm font-bold text-[color:var(--foreground)] sm:text-base">
                Applications / Agents
              </h3>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
              {["Copilots", "Cursor", "Workflows", "Internal Tools", "Autonomous Systems"].map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-[color:var(--border)] bg-[color:var(--background)] px-2.5 py-0.5 text-[10px] font-medium text-[color:var(--muted)] sm:text-xs"
                >
                  {t}
                </span>
              ))}
            </div>
          </motion.div>

          {/* ── Middle Layer: Control Plane (heaviest) ── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="relative z-20 w-full max-w-[600px] rounded-xl border-2 border-[color:var(--accent)]/40 bg-[color:var(--accent)]/[0.08] px-4 py-5 shadow-xl sm:px-6 sm:py-6"
          >
            <div className="mb-3 text-center">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[color:var(--accent)] sm:text-xs">
                Control Plane + System of Record
              </span>
            </div>

            {/* 5 connected blocks */}
            <div className="flex items-stretch justify-center gap-0">
              {controlBlocks.map((block, i) => (
                <div key={block.id} className="flex items-center">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.35 + i * 0.08 }}
                    className="flex flex-1 flex-col items-center justify-center rounded-lg border border-[color:var(--border)] bg-[color:var(--panel)] px-2 py-3 text-center shadow-sm transition-all duration-150 ease-out hover:scale-105 hover:-translate-y-0.5 hover:shadow-md hover:border-[color:var(--accent)]/30 sm:px-3 sm:py-4"
                  >
                    <div className="flex flex-col items-center gap-1">
                      <block.Icon className="h-4 w-4 text-[color:var(--accent)]" />
                      <span className="text-[10px] font-bold text-[color:var(--foreground)] sm:text-xs">
                        {block.title}
                      </span>
                    </div>
                    <span className="mt-0.5 text-[9px] text-[color:var(--muted)] sm:text-[10px]">
                      {block.subtitle}
                    </span>
                  </motion.div>

                  {/* Connector arrow */}
                  {i < controlBlocks.length - 1 && (
                    <ArrowRight className="mx-1 h-3 w-3 shrink-0 text-[color:var(--accent)]/40 sm:mx-1.5 sm:h-3.5 sm:w-3.5" />
                  )}
                </div>
              ))}
            </div>
          </motion.div>

          {/* ── Bottom Layer: Models / Tools / APIs ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45 }}
            className="relative z-10 w-full max-w-[560px] -mt-4 rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)]/60 px-5 py-3 text-center shadow-md backdrop-blur-sm sm:px-6 sm:py-4"
          >
            <div className="flex items-center justify-center gap-2">
              <Server className="h-4 w-4 text-[color:var(--accent)]" />
              <h3 className="text-sm font-bold text-[color:var(--foreground)] sm:text-base">
                Models / Tools / APIs
              </h3>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
              {["OpenAI", "Anthropic", "Mistral", "DeepSeek", "Kimi", "External services"].map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-[color:var(--border)] bg-[color:var(--background)] px-2.5 py-0.5 text-[10px] font-medium text-[color:var(--muted)] sm:text-xs"
                >
                  {t}
                </span>
              ))}
            </div>
          </motion.div>
        </div>

        {/* RIGHT: Side messaging */}
        <div className="hidden flex-[2] flex-col justify-center gap-6 sm:flex">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] p-5 shadow-sm"
          >
            <div className="flex items-center gap-2.5 border-b border-[color:var(--border)] pb-2">
              <Eye className="h-4 w-4 text-[color:var(--muted)]" />
              <p className="text-xs font-semibold uppercase tracking-wider text-[color:var(--muted)] sm:text-sm">
                Today:
              </p>
            </div>
            <p className="mt-2 text-sm text-[color:var(--foreground)] sm:text-base">
            Execution is fragmented, untracked, and resets every run
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="rounded-xl border-2 border-[color:var(--accent)]/40 bg-[color:var(--accent)]/[0.08] p-5 shadow-lg"
          >
            <div className="flex items-center gap-2.5 border-b border-[color:var(--border)] pb-2">
              <Layers className="h-4 w-4 text-[color:var(--accent)]" />
              <p className="text-xs font-semibold uppercase tracking-wider text-[color:var(--accent)] sm:text-sm">
                With this layer:
              </p>
            </div>
            <p className="mt-2 text-sm font-semibold text-[color:var(--foreground)] sm:text-base">
            Execution is controlled, recorded, and improves over time
            </p>
          </motion.div>
        </div>
      </div>

      {/* Bottom statement */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.7 }}
        className="shrink-0 mt-4 text-center text-xs font-bold text-[color:var(--foreground)] sm:text-sm"
      >
        This is where cost, context, execution, and control converge.
      </motion.p>
    </div>
  );
}
