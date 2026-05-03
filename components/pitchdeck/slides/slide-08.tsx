"use client";

import { motion } from "framer-motion";
import {
  Sparkles,
  ShieldCheck,
  Activity,
  Scale,
  Database,
  ArrowRight,
  Braces,
  Fingerprint,
  Gauge,
  GitFork,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

/* ─── System Action Data ─── */
const STEPS = [
  { loop: "Loop 1", model: "gpt-4o-mini", cost: 0.002, decision: "allowed", memory: "stored" },
  { loop: "Loop 2", model: "claude-haiku", cost: 0.001, decision: "rerouted", memory: "updated" },
  { loop: "Loop 3", model: "gpt-4o", cost: 0.006, decision: "escalated", memory: "reused" },
  { loop: "Loop 4", model: "gpt-4o-mini", cost: 0.001, decision: "allowed", memory: "stored" },
] as const;

/* ─── Pipeline Card ─── */
interface PipelineCardProps {
  title: string;
  icon: React.ReactNode;
  bullets: string[];
  delay: number;
}

function PipelineCard({ title, icon, bullets, delay, number }: PipelineCardProps & { number: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: "easeOut" }}
      className="relative flex h-full flex-col rounded-xl border border-[color:var(--accent)]/15 bg-[color:var(--panel)] px-3 py-1.5 shadow-sm transition-all duration-200 ease-out hover:scale-[1.02] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[color:var(--accent-glow)] hover:border-[color:var(--accent)]/40 sm:px-4 sm:py-2"
    >
      {/* Numbered circle — top-left */}
      <div className="absolute -top-2 -left-2 flex h-5 w-5 items-center justify-center rounded-full bg-[color:var(--accent)] text-[10px] font-bold text-[color:var(--background)] shadow-sm sm:h-6 sm:w-6 sm:text-xs">
        {number}
      </div>
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-[color:var(--border)] pb-2">
        <span className="text-[color:var(--accent)]">{icon}</span>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[color:var(--foreground)] sm:text-sm">
          {title}
        </h3>
      </div>
      {/* Bullets */}
      <ul className="mt-2 space-y-1">
        {bullets.map((b, i) => (
          <li
            key={i}
            className="flex items-start gap-2 text-xs leading-snug text-[color:var(--foreground)]/70 sm:text-[13px]"
          >
            <span className="mt-0.5 h-1 w-1 shrink-0 rounded-full bg-[color:var(--accent)]/60" />
            {b}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

const pipeline = [
  {
    title: "Create",
    icon: <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2} />,
    bullets: [
      "Agents scoped to team / project / user",
      "Single entrypoint for all execution",
      "Supports workflows, coding, research",
    ],
  },
  {
    title: "Control",
    icon: <ShieldCheck className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2} />,
    bullets: [
      "Enforce budgets in real time",
      "Prevent loops, retries, runaway agents",
      "Optimize via routing, compression, caching",
    ],
  },
  {
    title: "Monitor",
    icon: <Activity className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2} />,
    bullets: [
      "Track tokens, cost, and decisions",
      "Full execution trace (steps, tools, paths)",
      "Real-time signals (not logs)",
    ],
  },
  {
    title: "Govern",
    icon: <Scale className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2} />,
    bullets: [
      "Enforce policies (PII, compliance, safety)",
      "Attribute spend across org hierarchy",
      "Complete audit trail of execution",
    ],
  },
  {
    title: "Remember",
    icon: <Database className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2} />,
    bullets: [
      "Persist memory across runs",
      "Capture workflows and best practices",
      "Context compounds over time",
    ],
  },
];

/* ─── Compact System Action Diagram ─── */
function CompactSystemAction() {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % STEPS.length);
    }, 1500);
    return () => window.clearInterval(id);
  }, []);

  const visible = activeIdx + 1;
  const totalCost = useMemo(
    () => STEPS.slice(0, visible).reduce((s, x) => s + x.cost, 0),
    [visible]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="w-full rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] px-3 py-3 shadow-sm dark:border-indigo-400/20 dark:bg-[#050b16]"
    >
      {/* layer 1 + layer 2 */}
      <div className="grid items-center gap-2 md:grid-cols-[1fr_1.55fr_1fr]">
        <div className="rounded-xl border border-[color:var(--border)] bg-black/[0.02] px-2.5 py-2.5 dark:border-white/10 dark:bg-white/[0.02]">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[color:var(--muted)] dark:text-slate-400">Layer 1 · Input</p>
          <div className="mt-1.5 space-y-1">
            {["Apps", "Agents", "Teams"].map((x) => (
              <span
                key={x}
                className="inline-block rounded-full border border-[color:var(--border)] px-2 py-0.5 text-[10px] text-[color:var(--foreground)] dark:border-white/10 dark:text-slate-200"
              >
                {x}
              </span>
            ))}
          </div>
        </div>

        <div className="relative rounded-2xl border-2 border-indigo-400/45 bg-indigo-500/[0.14] px-4 py-4">
          <motion.div
            className="pointer-events-none absolute inset-0 rounded-2xl"
            animate={{ boxShadow: ["0 0 0 rgba(99,102,241,0)", "0 0 32px rgba(99,102,241,0.38)", "0 0 0 rgba(99,102,241,0)"] }}
            transition={{ duration: 2.8, repeat: Infinity }}
          />
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-indigo-300">
            Layer 2 · Crosslinq system
          </p>
          <p className="mt-0.5 text-base font-bold leading-tight text-[color:var(--foreground)] dark:text-white sm:text-lg">
            One control surface for active execution
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-600 dark:text-emerald-300">Works with your existing APIs. No rewrites.</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {[
              { label: "Identity", icon: <Fingerprint className="h-3 w-3" /> },
              { label: "Budget enforcement", icon: <ShieldCheck className="h-3 w-3" /> },
              { label: "Policies", icon: <GitFork className="h-3 w-3" /> },
              { label: "Routing", icon: <Braces className="h-3 w-3" /> },
              { label: "Compression", icon: <Gauge className="h-3 w-3" /> },
              { label: "Observability", icon: <Database className="h-3 w-3" /> },
            ].map((item) => (
              <span
                key={item.label}
                className="inline-flex items-center gap-1 rounded-full border border-[color:var(--border)] bg-black/[0.02] px-1.5 py-0.5 font-mono text-[9px] text-[color:var(--foreground)] dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-200"
              >
                {item.icon}
                {item.label}
              </span>
            ))}
          </div>
          <div className="mt-2 rounded-md border border-cyan-300/35 bg-cyan-500/10 px-2 py-1 text-[10px] text-cyan-700 dark:text-cyan-100">
            Persistent Memory Layer
          </div>
        </div>

        <div className="rounded-xl border border-[color:var(--border)] bg-black/[0.02] px-2.5 py-2.5 dark:border-white/10 dark:bg-white/[0.02]">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[color:var(--muted)] dark:text-slate-400">Execution targets</p>
          <p className="mt-1.5 font-mono text-[10px] text-[color:var(--foreground)] dark:text-slate-200">
            OPENAI · ANTHROPIC · GEMINI
            <br />
            MISTRAL · COHERE · BEDROCK
          </p>
        </div>
      </div>

      {/* layer 3 */}
      <div className="mt-4 opacity-90">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[color:var(--muted)] dark:text-slate-400">
            Layer 3 · Execution stream
          </p>
          <p className="font-mono text-[10px] text-[color:var(--foreground)] dark:text-slate-200">
            cumulative cost <span className="text-emerald-300">${totalCost.toFixed(3)}</span> · memory events {visible}
          </p>
        </div>
        <div className="mt-1.5 flex w-full flex-wrap items-center justify-center gap-2">
          {STEPS.map((s, i) => {
            const shown = i < visible;
            const active = i === activeIdx;
            return (
              <div key={s.loop} className="flex items-center gap-2">
                <motion.div
                  animate={{
                    opacity: shown ? 1 : 0.2,
                    scale: active ? 1.02 : 1,
                    borderColor: active ? "rgba(99,102,241,0.45)" : "rgba(148,163,184,0.20)",
                  }}
                  transition={{ duration: 0.22 }}
                  className="w-[150px] rounded-xl border border-slate-500/20 bg-black/[0.02] px-2.5 py-1.5 dark:bg-white/[0.03] sm:w-[170px]"
                >
                  <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-indigo-300">{s.loop}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-[color:var(--foreground)] dark:text-slate-200">model: {s.model}</p>
                  <p className="font-mono text-[10px] text-[color:var(--foreground)] dark:text-slate-200">cost: ${s.cost.toFixed(3)}</p>
                  <p className="font-mono text-[10px] text-[color:var(--foreground)] dark:text-slate-200">decision: {s.decision}</p>
                  <p className="font-mono text-[10px] text-[color:var(--foreground)] dark:text-slate-200">memory: {s.memory}</p>
                </motion.div>
                {i < STEPS.length - 1 ? (
                  <span className="font-mono text-[11px] text-slate-400">→</span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

export default function Slide08() {
  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="shrink-0 text-center">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-lg font-bold tracking-tight text-[color:var(--foreground)] sm:text-xl lg:text-2xl"
        >
          This is what controlled execution actually looks like.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-1 text-xs text-[color:var(--muted)] sm:text-sm"
        >
          Not one request. A system that runs, decides, and remembers — continuously.
        </motion.p>
      </div>

      {/* Middle content: vertically centered system diagram + pipeline cards */}
      <div className="flex flex-1 flex-col justify-center min-h-0">
        {/* Entry label */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mb-2 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-[color:var(--muted)]/70 sm:text-xs"
        >
          What actually happens per execution
        </motion.p>

        {/* System Action Diagram */}
        <div className="shrink-0">
          <CompactSystemAction />
        </div>

        {/* Pipeline cards — minor secondary focal points */}
        <div className="mt-5 flex items-stretch justify-center gap-1 sm:gap-2 lg:gap-3">
          {pipeline.map((card, i) => (
              <div key={card.title} className="flex flex-1 items-stretch gap-1 sm:gap-2 min-w-0">
              <div className="h-full w-full min-w-0">
                <PipelineCard {...card} number={i + 1} delay={0.2 + i * 0.1} />
              </div>
              {i < pipeline.length - 1 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.25 + i * 0.1 }}
                  className="flex shrink-0 items-center text-[color:var(--accent)]/60"
                >
                  <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom tagline */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="shrink-0 mt-5 text-center"
      >
        <p className="text-sm font-bold text-[color:var(--foreground)] sm:text-base lg:text-lg">
          <span className="text-[color:var(--foreground)]">Every step is controlled.</span>
          {" "}
          <span className="text-[color:var(--foreground)]">Every decision is recorded.</span>
          {" "}
          <span className="text-[color:var(--accent)]">Every run improves the system.</span>
        </p>
      </motion.div>
    </div>
  );
}
