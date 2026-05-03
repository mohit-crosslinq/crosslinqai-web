"use client";

import { motion } from "framer-motion";
import { Braces, Database, Fingerprint, Gauge, GitFork, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const STEPS = [
  {
    loop: "Loop 1",
    model: "gpt-4o-mini",
    cost: 0.002,
    decision: "allowed",
    memory: "stored",
  },
  {
    loop: "Loop 2",
    model: "claude-haiku",
    cost: 0.001,
    decision: "rerouted",
    memory: "updated",
  },
  {
    loop: "Loop 3",
    model: "gpt-4o",
    cost: 0.006,
    decision: "escalated",
    memory: "reused",
  },
  {
    loop: "Loop 4",
    model: "gpt-4o-mini",
    cost: 0.001,
    decision: "allowed",
    memory: "stored",
  },
] as const;

export function FoldSystemAction() {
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
    [visible],
  );

  return (
    <section className="mt-24 border-t border-[color:var(--border)]/60 pt-16">
      <div className="mx-auto max-w-5xl text-center">
        <h2 className="text-[clamp(1.3rem,2.8vw,2rem)] font-semibold tracking-tight text-[color:var(--foreground)]">
          This is what controlled execution actually looks like.
        </h2>
        <p className="mx-auto mt-3 max-w-3xl text-[15px] leading-relaxed text-[color:var(--foreground)]/88 sm:text-[16px]">
          Not one request.
          <br />
          A system that runs, decides, and remembers — continuously.
        </p>
      </div>

      <div className="card-hover-blue mx-auto mt-10 max-w-6xl rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] px-4 py-4 shadow-sm dark:border-indigo-400/20 dark:bg-[#050b16]">
        {/* layer 1 + layer 2 */}
        <div className="grid items-center gap-3 md:grid-cols-[1fr_1.55fr_1fr]">
          <div className="rounded-xl border border-[color:var(--border)] bg-black/[0.02] px-3 py-3 dark:border-white/10 dark:bg-white/[0.02]">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[color:var(--muted)] dark:text-slate-400">Layer 1 · Input</p>
            <div className="mt-2 space-y-1">
              {["Apps", "Agents", "Teams"].map((x) => (
                <span
                  key={x}
                  className="inline-block rounded-full border border-[color:var(--border)] px-2 py-1 text-[11px] text-[color:var(--foreground)] dark:border-white/10 dark:text-slate-200"
                >
                  {x}
                </span>
              ))}
            </div>
          </div>

          <div className="relative rounded-2xl border border-indigo-400/30 bg-indigo-500/10 px-4 py-4">
            <motion.div
              className="pointer-events-none absolute inset-0 rounded-2xl"
              animate={{ boxShadow: ["0 0 0 rgba(99,102,241,0)", "0 0 24px rgba(99,102,241,0.3)", "0 0 0 rgba(99,102,241,0)"] }}
              transition={{ duration: 2.8, repeat: Infinity }}
            />
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-indigo-300">
              Layer 2 · Crosslinq system
            </p>
            <p className="mt-1 text-[20px] font-semibold leading-tight text-[color:var(--foreground)] dark:text-white">
              One control surface for active execution
            </p>
            <p className="mt-1 text-[12px] text-emerald-600 dark:text-emerald-300">Works with your existing APIs. No rewrites.</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {[
                { label: "Identity", icon: <Fingerprint className="h-3.5 w-3.5" /> },
                { label: "Budget enforcement", icon: <ShieldCheck className="h-3.5 w-3.5" /> },
                { label: "Policies", icon: <GitFork className="h-3.5 w-3.5" /> },
                { label: "Routing", icon: <Braces className="h-3.5 w-3.5" /> },
                { label: "Compression", icon: <Gauge className="h-3.5 w-3.5" /> },
                { label: "Observability", icon: <Database className="h-3.5 w-3.5" /> },
              ].map((item) => (
                <span
                  key={item.label}
                  className="inline-flex items-center gap-1 rounded-full border border-[color:var(--border)] bg-black/[0.02] px-2 py-1 font-mono text-[10px] text-[color:var(--foreground)] dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-200"
                >
                  {item.icon}
                  {item.label}
                </span>
              ))}
            </div>
            <div className="mt-3 rounded-md border border-cyan-300/35 bg-cyan-500/10 px-2 py-1.5 text-[11px] text-cyan-700 dark:text-cyan-100">
              Persistent Memory Layer
            </div>
          </div>

          <div className="rounded-xl border border-[color:var(--border)] bg-black/[0.02] px-3 py-3 dark:border-white/10 dark:bg-white/[0.02]">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[color:var(--muted)] dark:text-slate-400">Execution targets</p>
            <p className="mt-2 font-mono text-[11px] text-[color:var(--foreground)] dark:text-slate-200">
              OPENAI · ANTHROPIC · GEMINI
              <br />
              MISTRAL · COHERE · BEDROCK
            </p>
          </div>
        </div>

        {/* layer 3 */}
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[color:var(--muted)] dark:text-slate-400">
              Layer 3 · Execution stream
            </p>
            <p className="font-mono text-[11px] text-[color:var(--foreground)] dark:text-slate-200">
              cumulative cost <span className="text-emerald-300">${totalCost.toFixed(3)}</span> · memory events {visible}
            </p>
          </div>
          <div className="mt-2 flex w-full flex-wrap items-center justify-center gap-3">
            {STEPS.map((s, i) => {
              const shown = i < visible;
              const active = i === activeIdx;
              return (
                <div key={s.loop} className="flex items-center gap-3">
                  <motion.div
                    animate={{
                      opacity: shown ? 1 : 0.2,
                      scale: active ? 1.02 : 1,
                      borderColor: active ? "rgba(99,102,241,0.6)" : "rgba(148,163,184,0.25)",
                    }}
                    transition={{ duration: 0.22 }}
                    className="card-hover-blue w-[188px] rounded-xl border bg-black/[0.02] px-3 py-2 dark:bg-white/[0.03]"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-indigo-300">{s.loop}</p>
                    <p className="mt-1 font-mono text-[11px] text-[color:var(--foreground)] dark:text-slate-200">model: {s.model}</p>
                    <p className="font-mono text-[11px] text-[color:var(--foreground)] dark:text-slate-200">cost: ${s.cost.toFixed(3)}</p>
                    <p className="font-mono text-[11px] text-[color:var(--foreground)] dark:text-slate-200">decision: {s.decision}</p>
                    <p className="font-mono text-[11px] text-[color:var(--foreground)] dark:text-slate-200">memory: {s.memory}</p>
                  </motion.div>
                  {i < STEPS.length - 1 ? (
                    <span className="font-mono text-[12px] text-slate-400">→</span>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <p className="mt-8 text-center text-[18px] font-semibold text-[color:var(--foreground)]">
        Every step is governed.
        <br />
        Every step is remembered.
      </p>
    </section>
  );
}
