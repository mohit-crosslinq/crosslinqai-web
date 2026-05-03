"use client";

import { motion } from "framer-motion";
import { ArrowRight, TrendingUp, Zap } from "lucide-react";

/* ─── Styles ─── */
const cardBorder = "border-2 border-[color:var(--border)]";
const accentBorder = "border-2 border-[color:var(--accent)]/50";
const panelBg = "bg-[color:var(--panel)]";
const accentBg = "bg-[color:var(--accent)]/[0.08]";

/* ─── LEFT COLUMN ─── */
function LeftColumn() {
  return (
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
      className={`flex flex-1 flex-col rounded-2xl ${cardBorder} ${panelBg} shadow-md overflow-hidden`}
    >
      {/* Header */}
      <div className="shrink-0 border-b-2 border-[color:var(--border)] bg-slate-800/30 px-5 py-4 text-center">
          <p className="text-base font-bold tracking-tight text-[color:var(--foreground)] sm:text-lg">
          Initial Wedge
        </p>
        <p className="mt-0.5 text-[10px] font-semibold text-[color:var(--muted)] sm:text-xs">
          Cost Control
        </p>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-4 px-5 py-5">
        {/* Deal velocity */}
        <div className={`rounded-xl ${cardBorder} ${panelBg} px-5 py-4 text-center`}>
          <p className="text-xl font-bold text-[color:var(--accent)] sm:text-2xl">~4</p>
          <p className="mt-1 text-xs font-semibold text-[color:var(--foreground)] sm:text-sm">
            deals / month
          </p>
          <p className="mt-1 text-sm text-[color:var(--muted)]">$10K – $20K ACV</p>
        </div>

        {/* Year 1 output */}
        <div className={`rounded-xl ${cardBorder} ${panelBg} px-5 py-4 text-center`}>
          <p className="text-xs font-bold text-[color:var(--foreground)] sm:text-sm">
            Year 1 Output
          </p>
          <div className="mt-2 flex items-center justify-center gap-4">
            <div>
              <p className="text-lg font-bold text-[color:var(--accent)] sm:text-xl">~50</p>
              <p className="text-sm text-[color:var(--muted)]">customers</p>
            </div>
            <div className="h-10 w-px bg-[color:var(--border)]" />
            <div>
              <p className="text-lg font-bold text-[color:var(--accent)] sm:text-xl">~$1M</p>
              <p className="text-sm text-[color:var(--muted)]">revenue</p>
            </div>
          </div>
        </div>

        {/* Driver */}
        <div className="rounded-lg border border-[color:var(--accent)]/20 bg-[color:var(--accent)]/[0.05] px-4 py-3 text-center">
          <p className="text-[10px] font-medium text-[color:var(--accent)] sm:text-xs">
            Driver: Immediate cost visibility + control
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── CENTER COLUMN (dominant) ─── */
function CenterColumn() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.25 }}
      className={`flex flex-[1.6] flex-col rounded-2xl ${accentBorder} ${accentBg} shadow-xl overflow-hidden`}
    >
      {/* Header */}
      <div className="shrink-0 border-b-2 border-[color:var(--accent)]/30 bg-[color:var(--accent)]/[0.12] px-6 py-4 text-center">
        <div className="flex items-center justify-center gap-2">
          <Zap className="h-5 w-5 text-[color:var(--accent)]" />
          <p className="text-base font-bold tracking-tight text-[color:var(--accent)] sm:text-lg lg:text-xl">
            Expansion = More Execution
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-4 px-6 py-5">
        {/* Flow diagram */}
        <div className="flex items-center justify-center gap-3">
          {["Team", "Multi-team", "Org-wide"].map((label, i) => (
            <div key={label} className="flex items-center gap-3">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.4 + i * 0.1 }}
                className="rounded-xl border-2 border-slate-500/40 bg-slate-800/60 px-5 py-3 text-center shadow-sm"
              >
                <p className="text-xs font-bold text-slate-200 sm:text-sm">{label}</p>
              </motion.div>
              {i < 2 && (
                <ArrowRight className="h-6 w-6 text-[color:var(--accent)]/70 sm:h-7 sm:w-7" />
              )}
            </div>
          ))}
        </div>

        {/* Formula box */}
        <div className={`rounded-xl ${cardBorder} ${panelBg} px-5 py-4 text-center`}>
          <p className="text-xs font-semibold leading-snug text-[color:var(--foreground)] sm:text-sm">
            More agents + More workflows + More runs
          </p>
          <p className="mt-1 text-xs font-semibold leading-snug text-[color:var(--foreground)] sm:text-sm">
            = Higher GMV →{" "}
            <span className="text-[color:var(--accent)]">5.5% take rate</span> applied
          </p>
        </div>

        {/* Scale box */}
        <div className="rounded-xl border-2 border-[color:var(--accent)]/40 bg-[color:var(--accent)]/[0.12] px-5 py-4 text-center shadow-sm">
          <p className="text-sm font-bold text-[color:var(--accent)] sm:text-base">
            Agents per account scale
          </p>
          <div className="mt-2 flex items-center justify-center gap-3">
            <span className="text-lg font-bold text-[color:var(--foreground)] sm:text-xl">5</span>
            <ArrowRight className="h-5 w-5 text-[color:var(--accent)]" />
            <span className="text-lg font-bold text-[color:var(--foreground)] sm:text-xl">20</span>
            <ArrowRight className="h-5 w-5 text-[color:var(--accent)]" />
            <span className="text-lg font-bold text-[color:var(--accent)] sm:text-xl">100+</span>
          </div>
          <p className="mt-2 text-xs font-semibold text-[color:var(--foreground)] sm:text-sm">
            Each agent ={" "}
            <span className="text-[color:var(--accent)]">$5K – $30K</span> annual spend
          </p>
        </div>

        {/* Bottom line */}
        <div className="text-center">
          <p className="text-xs font-medium text-[color:var(--muted)] sm:text-sm">
            No new sales required for expansion.
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── RIGHT COLUMN ─── */
function RightColumn() {
  const years = [
    { year: "Y1", value: "~$1M", accent: false },
    { year: "Y2", value: "~$3M", accent: false },
    { year: "Y3", value: "~$10M", accent: false },
    { year: "Y4", value: "~$30M+", accent: true },
    { year: "Y5", value: "$100M+", accent: true },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.35 }}
      className={`flex flex-1 flex-col rounded-2xl ${cardBorder} ${panelBg} shadow-md overflow-hidden`}
    >
      {/* Header */}
      <div className="shrink-0 border-b-2 border-[color:var(--border)] bg-slate-800/30 px-5 py-4 text-center">
        <p className="text-base font-bold tracking-tight text-[color:var(--foreground)] sm:text-lg">
          Trajectory
        </p>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-3 px-5 py-5">
        {years.map((y, i) => (
          <motion.div
            key={y.year}
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.45 + i * 0.08 }}
            className={`flex items-center justify-between rounded-xl border-2 px-5 py-3 ${
              y.accent
                ? "border-[color:var(--accent)]/40 bg-[color:var(--accent)]/[0.08]"
                : "border-slate-600/30 bg-slate-800/40"
            }`}
          >
            <span className="text-sm font-bold text-slate-300 sm:text-base">{y.year}</span>
            <span
              className={`text-base font-bold sm:text-lg ${
                y.accent ? "text-[color:var(--accent)]" : "text-[color:var(--foreground)]"
              }`}
            >
              {y.value}
            </span>
          </motion.div>
        ))}

        {/* Formula */}
        <div className="mt-1 rounded-xl border-2 border-[color:var(--accent)]/30 bg-[color:var(--accent)]/[0.08] px-4 py-3 text-center">
          <p className="text-xs font-bold text-[color:var(--accent)] sm:text-sm">
            Growth = Sales × Expansion × Execution
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── MAIN ─── */
export default function Slide12() {
  return (
    <div className="flex h-full flex-col">
      {/* Header — large and dominant */}
      <div className="shrink-0 text-center">
        <motion.h1
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-xl font-extrabold tracking-tight text-[color:var(--foreground)] sm:text-2xl lg:text-3xl"
        >
          From $0 →{" "}
          <span className="text-[color:var(--accent)]">$100M+</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-1 text-sm font-semibold text-[color:var(--muted)] sm:text-base lg:text-lg"
        >
          Driven by Execution, Not Seats
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mt-0.5 text-xs text-[color:var(--muted)] sm:text-sm"
        >
          Revenue compounds as AI execution expands inside each account.
        </motion.p>
      </div>

      {/* Three columns — tight, dense */}
      <div className="mt-4 flex flex-1 items-stretch gap-4 min-h-0 lg:gap-5">
        <LeftColumn />
        <CenterColumn />
        <RightColumn />
      </div>

      {/* Bottom statement */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.7 }}
        className="shrink-0 mt-3 text-center"
      >
        <p className="text-sm font-bold text-[color:var(--foreground)] sm:text-base lg:text-lg">
          Agents turn every customer into a growing revenue stream.
        </p>
        <p className="text-sm font-bold text-[color:var(--foreground)] sm:text-base lg:text-lg">
          This is not a seat-based SaaS curve.{" "}
          <span className="text-[color:var(--accent)]">
            It is an execution-driven revenue curve.
          </span>
        </p>
      </motion.div>
    </div>
  );
}
