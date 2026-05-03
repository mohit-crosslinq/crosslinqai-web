"use client";

import { motion } from "framer-motion";

const STATS = [
  {
    label: "Tokens consumed",
    value: "138,241",
    icon: IconStack,
  },
  {
    label: "Loops & retries",
    value: "7",
    icon: IconLoop,
  },
  {
    label: "Total cost",
    value: "$0.0642",
    icon: IconDollar,
  },
  {
    label: "Execution steps",
    value: "312",
    icon: IconSteps,
  },
];

export function FoldStats() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5 }}
      className="mt-14 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
    >
      {STATS.map((s) => (
        <div
          key={s.label}
          className="card-hover-blue flex min-h-[120px] flex-col rounded-2xl border border-white/[0.1] bg-[color:var(--panel)]/75 px-4 py-4 backdrop-blur-sm"
        >
          <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600/25 to-indigo-600/20 text-blue-400">
            <s.icon />
          </div>
          <p className="font-mono text-[32px] font-semibold leading-none tabular-nums tracking-tight text-[color:var(--foreground)]">
            {s.value}
          </p>
          <p className="mt-1.5 text-[12px] text-[color:var(--muted)]">{s.label}</p>
        </div>
      ))}
    </motion.div>
  );
}

function IconStack() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 4L4 8l8 4 8-4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconLoop() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M5 12a7 7 0 0112.5-3M19 12a7 7 0 01-12.5 3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M5 12H2M19 12h3M5 12l2-2M19 12l-2 2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconDollar() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 7v10M15 10H10.5a1.5 1.5 0 100 3H13a1.5 1.5 0 010 3h-5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconSteps() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 10l4 4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
