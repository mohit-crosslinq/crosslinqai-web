"use client";

import { motion } from "framer-motion";

interface EntryBoxProps {
  label: string;
  audience: string;
  sections: { title: string; body: string }[];
  delay?: number;
}

function EntryBox({ label, audience, sections, delay = 0 }: EntryBoxProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="flex h-full flex-col rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] shadow-sm"
    >
      {/* Box header */}
      <div className="shrink-0 border-b border-[color:var(--border)] px-5 py-4 text-center">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[color:var(--accent)]">
          {label}
        </p>
        <p className="mt-1 text-base font-bold text-[color:var(--foreground)]">
          {audience}
        </p>
      </div>

      {/* Sections */}
      <div className="flex flex-1 flex-col gap-3 px-5 py-4">
        {sections.map((s, i) => (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: delay + 0.15 + i * 0.1 }}
            className="rounded-lg border border-[color:var(--border)] bg-[color:var(--background)] px-4 py-3"
          >
            <span className="inline-block rounded bg-[color:var(--accent)]/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[color:var(--accent)] sm:text-[10px]">
              {s.title}
            </span>
            <p className="mt-2 text-sm leading-relaxed text-[color:var(--foreground)]/90">
              {s.body}
            </p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

const leftSections = [
  {
    title: "Their Reality",
    body: "Own AI budgets. No visibility across teams.",
  },
  {
    title: "The Problem",
    body: "Spend is growing fast. No attribution. No control.",
  },
  {
    title: "The Hook",
    body: "See and control AI spend across the entire org — in real time.",
  },
];

const rightSections = [
  {
    title: "Their Reality",
    body: "Building agents, managing model access.",
  },
  {
    title: "The Problem",
    body: "No control over execution depth, retries, or cost.",
  },
  {
    title: "The Hook",
    body: "Enforce cost and execution control — without changing how developers build.",
  },
];

export default function Slide09() {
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
          Leadership brings us in. Developers standardize on us.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-1 text-sm font-medium text-[color:var(--accent)] sm:text-base"
        >
          Bottoms-up integration. Top-down enforcement.
        </motion.p>
      </div>

      {/* Main split: two equal-width panels */}
      <div className="mt-5 grid flex-1 grid-cols-2 items-stretch gap-5 min-h-0 sm:gap-6 lg:gap-8">
        {/* LEFT — Where we enter */}
        <EntryBox
          label="Where we enter"
          audience="CTO / Finance / Leadership"
          sections={leftSections}
          delay={0.2}
        />

        {/* RIGHT — Where we expand */}
        <EntryBox
          label="Where we expand"
          audience="AI Platform / Infra Teams"
          sections={rightSections}
          delay={0.35}
        />
      </div>

      {/* Bottom statement */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="shrink-0 mt-5 text-center text-sm font-bold text-[color:var(--foreground)] sm:text-base"
      >
        AI adoption is bottom-up. Control is top-down. We unify both.
      </motion.p>
    </div>
  );
}
