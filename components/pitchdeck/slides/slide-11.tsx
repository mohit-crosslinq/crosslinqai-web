"use client";

import { motion } from "framer-motion";
import { TrendingUp, Zap, Users, X, Equal } from "lucide-react";

/* ─── Shared box styles — theme-aware ─── */
const boxBase =
  "rounded-lg border border-[color:var(--border)] bg-[color:var(--panel)] px-3 py-2 text-center shadow-sm transition-all duration-200 hover:bg-[color:var(--accent)]/[0.05] hover:border-[color:var(--accent)]/25";

const boxTitle = "text-xs font-semibold text-[color:var(--foreground)] sm:text-sm";
const boxSub = "text-[10px] text-[color:var(--muted)] sm:text-xs";

const accentBoxBase =
  "rounded-lg border border-[color:var(--accent)]/25 bg-[color:var(--accent)]/[0.06] px-3 py-2 text-center shadow-sm";

export default function Slide11() {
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
          AI is not a SaaS market. It is an usage economy, like card payments.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-0.5 text-sm font-medium text-[color:var(--accent)] sm:text-base"
        >
          Spend scales with execution — not seats.
        </motion.p>
      </div>

      {/* Two cards side-by-side */}
      <div className="mt-3 flex flex-1 items-stretch gap-3 min-h-0 sm:gap-4 lg:gap-5">
        {/* LEFT — Seat-Based */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-1 flex-col rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] shadow-sm"
        >
          <div className="shrink-0 flex items-center justify-center gap-2 border-b border-[color:var(--border)] px-4 py-2 sm:px-5 sm:py-2.5">
            <Users className="h-4 w-4 text-[color:var(--muted)]" />
            <p className="text-sm font-bold text-[color:var(--foreground)] sm:text-base">
              Human Usage (Seat-based)
            </p>
          </div>
          <div className="flex flex-1 flex-col justify-center gap-0 px-3 py-3 sm:px-4 sm:py-4">
            {/* Left flow */}
            <div className="flex flex-1 flex-col gap-0">
              <div className={boxBase}>
                <p className={boxTitle}>Global developer base</p>
                <p className={boxSub}>30–50M developers</p>
              </div>

              <div className="flex h-6 items-center justify-center">
                <X className="h-4 w-4 text-[color:var(--muted)]" />
              </div>

              <div className={boxBase}>
                <p className={boxTitle}>Per Engg. token usage</p>
                <p className={boxSub}>$500–$3K</p>
              </div>

              <div className="flex h-6 items-center justify-center">
                <Equal className="h-4 w-4 text-[color:var(--muted)]" />
              </div>

              <div className={boxBase}>
                <p className={boxTitle}>Engg. token usage</p>
                <p className={boxSub}>$15B–$150B</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* RIGHT — Event-Based */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-1 flex-col rounded-xl border-2 border-[color:var(--accent)]/40 bg-[color:var(--accent)]/[0.06] shadow-lg"
        >
          <div className="relative shrink-0 flex items-center justify-center gap-2 border-b border-[color:var(--accent)]/30 px-4 py-2 sm:px-5 sm:py-2.5">
            <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded bg-[color:var(--accent)] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[color:var(--background)] sm:text-[10px]">
              Primary Growth Driver
            </span>
            <Zap className="h-4 w-4 text-[color:var(--accent)]" />
            <p className="text-sm font-bold text-[color:var(--accent)] sm:text-base">
              Agent Execution (Event-based)
            </p>
          </div>
          <div className="flex flex-1 flex-col justify-center gap-1 px-3 py-3 sm:px-4 sm:py-4">
            {/* Right flow / table */}
            <div className="flex flex-1 flex-col gap-1.5">
              <div className="overflow-hidden rounded-lg border border-[color:var(--border)] bg-[color:var(--panel)]">
                {/* Table header */}
                <div className="grid grid-cols-[1.3fr_0.7fr_0.8fr_1.2fr_0.9fr_0.9fr] gap-1 border-b border-[color:var(--border)] bg-[color:var(--background)] px-2 py-1.5 text-[9px] font-semibold uppercase tracking-wider text-[color:var(--muted)] sm:text-[10px]">
                  <span>Type</span>
                  <span className="text-center"># Cos. (K)</span>
                  <span className="text-center">Agents</span>
                  <span>Typical Roles</span>
                  <span className="text-right">Cost/mo</span>
                  <span className="text-right">Spend/mo</span>
                </div>
                {/* Rows */}
                {[
                  { type: "Small team / SMB (10–50)", companies: "200K", agents: "~2–10", roles: "FAQ / chatbots, internal helpers (e.g. Slack bot)", cost: "~$500–$2,000", total: "~$1–$20K" },
                  { type: "Mid-size (50–500)", companies: "30K", agents: "~10–50", roles: "Workflow bots (RAG assistants, DevOps, HR)", cost: "~$1,500–$5,000", total: "~$15–$250K" },
                  { type: "Large enterprise (500–5,000)", companies: "5K", agents: "~50–200+", roles: "Multi-agent systems (support, finance, sales, security)", cost: "$4,000–$15,000+", total: "$200K–$3M+" },
                  { type: "Fortune 500 / global (5,000+)", companies: "500", agents: "Hundreds to tens of thousands", roles: "Enterprise-grade AI platforms (multi-dept networks)", cost: "~$8,400 median, up to $20K+", total: "Millions" },
                ].map((row, i) => (
                  <motion.div
                    key={row.type}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.2 + i * 0.08 }}
                    className="grid grid-cols-[1.3fr_0.7fr_0.8fr_1.2fr_0.9fr_0.9fr] gap-1 border-b border-[color:var(--border)] px-2 py-1.5 last:border-b-0 sm:py-2"
                  >
                    <span className="text-[10px] font-medium text-[color:var(--foreground)] sm:text-xs">
                      {row.type}
                    </span>
                    <span className="text-center text-[10px] text-[color:var(--muted)] sm:text-xs">{row.companies}</span>
                    <span className="text-center text-[10px] text-[color:var(--muted)] sm:text-xs">{row.agents}</span>
                    <span className="text-[10px] leading-snug text-[color:var(--muted)] sm:text-xs">{row.roles}</span>
                    <span className="text-right text-[10px] text-[color:var(--muted)] sm:text-xs">{row.cost}</span>
                    <span className="text-right text-[10px] font-medium text-[color:var(--foreground)] sm:text-xs">{row.total}</span>
                  </motion.div>
                ))}
              </div>

              <div className="flex h-5 items-center justify-center">
                <div className="h-full w-px bg-[color:var(--border)]" />
              </div>

              <div className={accentBoxBase}>
                <p className="text-xs font-bold text-[color:var(--accent)] sm:text-sm">
                  Total Agent Execution = $50B–$450B
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom convergence */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="mx-auto mt-3 w-full max-w-2xl shrink-0"
      >
        <div className="rounded-xl border border-[color:var(--accent)]/30 bg-[color:var(--accent)]/[0.06] px-5 py-2.5 text-center shadow-sm sm:px-6 sm:py-3">
          <div className="flex items-center justify-center gap-2">
            <TrendingUp className="h-4 w-4 text-[color:var(--accent)] sm:h-5 sm:w-5" />
            <p className="text-sm font-bold text-[color:var(--foreground)] sm:text-base">
              Total AI Spend Transitions to Execution Volume
            </p>
          </div>
          <p className="mt-1 text-xs text-[color:var(--foreground)] sm:text-sm">
            <span className="font-bold text-[color:var(--accent)]">$65B–$600B</span>{" "}
            <span className="text-[color:var(--muted)]">GMV</span>
          </p>
        </div>
      </motion.div>

      {/* Revenue opportunity */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="mx-auto mt-2 w-full max-w-xl shrink-0"
      >
        <div className="rounded-lg border border-[color:var(--accent)]/20 bg-[color:var(--accent)]/[0.04] px-4 py-2 text-center sm:px-5">
          <p className="text-xs text-[color:var(--muted)] sm:text-sm">
            Control Plane Capture: × 5.5% take rate
          </p>
          <p className="mt-0.5 text-sm font-bold text-[color:var(--accent)] sm:text-base">
            = $3.6B–$33B revenue opportunity
          </p>
        </div>
      </motion.div>

      {/* Footer tagline */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 1 }}
        className="mt-2 shrink-0 text-center text-[10px] text-[color:var(--muted)] sm:text-xs"
      >
        The shift mirrors observability: logs → events → cost explosion.{" "}
        <span className="font-semibold text-[color:var(--accent)]">
          Agents are the new event layer.
        </span>{" "}
        Spend scales with execution, not seats.
      </motion.p>
    </div>
  );
}
