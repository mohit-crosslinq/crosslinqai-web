"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Repeat, Calculator } from "lucide-react";

interface TokenStep {
  step: number;
  label: string;
  tokens: string[];
  heightPct: number;
}

const steps: TokenStep[] = [
  {
    step: 1,
    label: "Step 1",
    tokens: ["[System Prompt]", "[Task]"],
    heightPct: 20,
  },
  {
    step: 2,
    label: "Step 2",
    tokens: ["[System Prompt]", "[Task]", "[Output 1]"],
    heightPct: 35,
  },
  {
    step: 3,
    label: "Step 3",
    tokens: ["[System Prompt]", "[Task]", "[Output 1]", "[Output 2]"],
    heightPct: 50,
  },
  {
    step: 4,
    label: "Step 4",
    tokens: ["[System Prompt]", "[Task]", "[Outputs 1-3]", "[Tool Response]"],
    heightPct: 75,
  },
];

function TokenBar({ step, index }: { step: TokenStep; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.15 }}
      className="flex flex-1 flex-col items-center"
    >
      {/* Token pills stacked */}
      <div className="flex w-full flex-col gap-1">
        {step.tokens.map((token, i) => (
          <div
            key={i}
            className="rounded border border-[color:var(--border)] bg-[color:var(--panel)] px-2 py-1 text-center text-[9px] font-medium text-[color:var(--foreground)] shadow-sm sm:text-[10px]"
          >
            {token}
          </div>
        ))}
      </div>

      {/* Bar */}
      <div className="mt-2 flex w-full flex-col items-center">
        <div
          className="w-full rounded-sm bg-[color:var(--accent)]/70 transition-all duration-300 hover:bg-[color:var(--accent)]"
          style={{ height: `${step.heightPct * 1.2}px` }}
        />
        <span className="mt-1.5 text-[9px] font-semibold text-[color:var(--muted)] sm:text-[10px]">
          {step.label}
        </span>
      </div>
    </motion.div>
  );
}

export default function Slide04() {
  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="shrink-0 text-center">
        <h1 className="text-xl font-bold tracking-tight text-[color:var(--foreground)] sm:text-2xl lg:text-3xl">
          <span className="text-[color:var(--accent)]">Problem 3:</span>{" "}
          Enterprise token usage grew 320X y-o-y and is fast becoming a PnL item
        </h1>
        <p className="mt-1 text-sm text-[color:var(--accent)] sm:text-base">
          As of 2026, 30% of enterprises are consuming more than 10 billion AI
          tokens per month. By 2028, this will be 61% of enterprises.
        </p>
      </div>

      {/* Main content */}
      <div className="mt-3 flex flex-1 gap-3 min-h-0">
        {/* LEFT: Deloitte chart + Token graph */}
        <div className="flex flex-[3] flex-col min-h-0">
          {/* Deloitte research image — scaled down ~12% */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-2 shrink-0 overflow-hidden rounded-lg border border-[color:var(--border)] bg-[color:var(--panel)] shadow-sm"
          >
            <img
              src="/slide4-deloitte-chart.jpeg"
              alt="Deloitte research: large token usage volumes (10B+ tokens per month) approximately double from 2026 to 2028"
              className="mx-auto h-auto w-[88%] object-contain"
            />
          </motion.div>

          <div className="relative flex flex-1 flex-col min-h-0">
            {/* Chart area */}
            <div className="relative flex flex-1 items-end gap-3 px-2 pb-4 sm:gap-4 sm:px-4">
              {/* Y-axis label */}
              <div className="absolute left-0 top-0 bottom-6 flex items-center">
                <span className="origin-center -rotate-90 whitespace-nowrap text-[10px] font-semibold uppercase tracking-wider text-[color:var(--muted)] sm:text-xs">
                  Tokens Processed
                </span>
              </div>

              {/* Bars */}
              <div className="ml-6 flex flex-1 items-end gap-3 sm:ml-8 sm:gap-4">
                {steps.map((step, i) => (
                  <TokenBar key={step.step} step={step} index={i} />
                ))}
              </div>

              {/* Growth arrow */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.8 }}
                className="pointer-events-none absolute right-4 top-4 bottom-10 w-px bg-[color:var(--accent)]/40"
              >
                <div className="absolute -top-1 -left-[3px] h-0 w-0 border-b-[6px] border-l-[4px] border-r-[4px] border-b-[color:var(--accent)]/60 border-l-transparent border-r-transparent" />
              </motion.div>
            </div>

            {/* X-axis */}
            <div className="shrink-0 border-t border-[color:var(--border)] pt-1.5 text-center">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[color:var(--muted)] sm:text-xs">
                Execution Depth (Steps 1 through 4)
              </span>
            </div>

            {/* Caption below visual */}
            <p className="mt-1.5 text-center text-xs text-[color:var(--foreground)]/70 sm:text-sm">
              Each step reprocesses all prior context —{" "}
              <span className="text-[color:var(--accent)]">
                tokens grow with execution depth
              </span>
              .
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="w-px shrink-0 bg-[color:var(--border)]" />

        {/* RIGHT: Info cards */}
        <div className="flex flex-[2] flex-col gap-2 min-h-0">
          {/* The Stateless Penalty */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="shrink-0 rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] p-3 shadow-sm sm:p-4"
          >
            <div className="flex items-center gap-2 border-b border-[color:var(--border)] pb-2">
              <AlertTriangle className="h-4 w-4 text-[color:var(--accent)]" />
              <h3 className="text-sm font-bold text-[color:var(--foreground)]">
                The Stateless Penalty
              </h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[color:var(--muted)]">
              LLMs do not retain memory between steps.
              <br />
              Each step starts from scratch.
            </p>
          </motion.div>

          {/* The Compounding Effect */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            className="shrink-0 rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] p-3 shadow-sm sm:p-4"
          >
            <div className="flex items-center gap-2 border-b border-[color:var(--border)] pb-2">
              <Repeat className="h-4 w-4 text-[color:var(--accent)]" />
              <h3 className="text-sm font-bold text-[color:var(--foreground)]">
                The Compounding Effect
              </h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[color:var(--muted)]">
              Each retry, tool call, and loop reloads prior context.
              <br />
              The same tokens are processed repeatedly.
            </p>
          </motion.div>

          {/* The Result */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className="shrink-0 rounded-xl border-2 border-[color:var(--accent)]/40 bg-[color:var(--accent)]/[0.06] p-3 shadow-sm sm:p-4"
          >
            <div className="flex items-center gap-2 border-b border-[color:var(--border)] pb-2">
              <Calculator className="h-4 w-4 text-[color:var(--accent)]" />
              <h3 className="text-sm font-bold text-[color:var(--foreground)]">
                The Result
              </h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[color:var(--muted)]">
              A 5-step workflow does not cost 5x a single query. It costs
              incrementally more at{" "}
              <span className="font-semibold text-[color:var(--foreground)]">
                every single step
              </span>
              .
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
