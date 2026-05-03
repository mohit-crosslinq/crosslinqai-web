"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BadgeDollarSign, Braces, ShieldCheck, Wallet } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

const STAGES = ["CREATE", "MONITOR", "GOVERN", "CONTROL"] as const;

type Stage = (typeof STAGES)[number];

type StageContent = {
  intro: string;
  sectionA?: string;
  bulletsA?: string[];
  sectionB?: string;
  bulletsB?: string[];
  lineA?: string;
  lineB?: string;
  lineC?: string;
};

const STAGE_CONTENT: Record<Stage, StageContent> = {
  CREATE: {
    intro: "Every agent enters the system somewhere.",
    sectionA: "But today:",
    bulletsA: [
      "agents are created across teams",
      "across tools",
      "across environments",
    ],
    lineA: "You don’t know what’s running.",
  },
  MONITOR: {
    intro: "Execution produces signals:",
    bulletsA: [
      "tokens (input / output / tool / system)",
      "cost",
      "latency",
      "logs",
      "decisions",
    ],
    sectionB: "But they are:",
    bulletsB: ["fragmented", "unstructured", "short-lived"],
    lineA: "You see usage.",
    lineB: "You don’t see execution.",
  },
  GOVERN: {
    intro: "You need to answer:",
    bulletsA: [
      "Which team owns this spend?",
      "Which project exceeded budget?",
      "Which agent violated policy?",
      "Are we compliant?",
    ],
    sectionB: "But today:",
    bulletsB: [
      "no unified reports",
      "no audit trail",
      "no enforcement layer",
    ],
    lineA: "You can review outcomes.",
    lineB: "You cannot govern behavior.",
  },
  CONTROL: {
    intro: "Real control means:",
    bulletsA: [
      "budget per agent / team / project",
      "model approvals",
      "velocity / volume / spend limits",
      "execution cutoffs",
    ],
    lineA: "You don’t control spend after execution.",
    lineB: "You control whether execution happens at all.",
    lineC: "Not alerts. Not dashboards. Decisions enforced in real time.",
  },
};

export function FoldLifecycle() {
  const [active, setActive] = useState<Stage>("CREATE");
  const activeContent = useMemo(() => STAGE_CONTENT[active], [active]);

  return (
    <section className="mt-24 border-t border-[color:var(--border)]/60 pt-16">
      <div className="mx-auto max-w-5xl text-center">
        <h2 className="text-[clamp(1.3rem,2.8vw,2rem)] font-semibold tracking-tight text-[color:var(--foreground)]">
          AI execution is not just something you run.
          <br />
          It&apos;s something you must operate.
        </h2>
        <p className="mt-3 text-[15px] text-[color:var(--foreground)]/88 sm:text-[16px]">
          Creation. Monitoring. Governance. Control.
        </p>
      </div>

      {/* SECTION 1: lifecycle tabs */}
      <div className="mt-10 flex justify-center">
        <div className="inline-flex items-center rounded-full border border-[color:var(--border)] bg-black/[0.03] p-1 dark:bg-white/[0.03]">
          {STAGES.map((stage) => (
            <button
              key={stage}
              type="button"
              onClick={() => setActive(stage)}
              className={`rounded-full px-4 py-1.5 font-mono text-[11px] tracking-[0.14em] transition-all ${
                active === stage
                  ? "bg-indigo-500/14 text-indigo-700 dark:bg-indigo-400/18 dark:text-indigo-200"
                  : "text-[color:var(--foreground)]/80 hover:text-[color:var(--foreground)]"
              }`}
            >
              {stage}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-4 text-center text-[13px] text-[color:var(--foreground)]/86">
        This is an operating loop, not a pipeline.
      </p>

      {/* SECTION 2: one main panel */}
      <div className="card-hover-blue mx-auto mt-10 max-w-5xl rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] px-5 py-5 shadow-sm">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="grid gap-5 md:grid-cols-[170px_1fr]"
          >
            <div>
              <p className="font-mono text-[12px] font-semibold tracking-[0.18em] text-indigo-700 dark:text-indigo-200">
                {active}
              </p>
            </div>
            <div className="space-y-3 text-[15px] leading-6 text-[color:var(--foreground)]">
              <p>{activeContent.intro}</p>
              {activeContent.sectionA || activeContent.sectionB ? (
                <div className={`grid gap-4 ${activeContent.sectionB ? "md:grid-cols-2" : ""}`}>
                  <div className="space-y-2">
                    {activeContent.sectionA ? <p className="font-medium">{activeContent.sectionA}</p> : null}
                    {activeContent.bulletsA ? (
                      <ul className="list-disc space-y-1 pl-5 text-[15px]">
                        {activeContent.bulletsA.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                  {activeContent.sectionB ? (
                    <div className="space-y-2">
                      <p className="font-medium">{activeContent.sectionB}</p>
                      {activeContent.bulletsB ? (
                        <ul className="list-disc space-y-1 pl-5 text-[15px]">
                          {activeContent.bulletsB.map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ) : null}
              {activeContent.lineA ? <p>{activeContent.lineA}</p> : null}
              {activeContent.lineB ? <p>{activeContent.lineB}</p> : null}
              {activeContent.lineC ? <p>{activeContent.lineC}</p> : null}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* SECTION 3: system hierarchy */}
      <div className="mt-12">
        <p className="text-center font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--muted)]">
          System hierarchy
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {["Enterprise", "Workspace", "Project", "Team", "Agent"].map((n, i, arr) => (
            <div key={n} className="flex items-center gap-2">
              <span className="card-hover-blue rounded-lg border border-[color:var(--border)] bg-[color:var(--panel)] px-3 py-1.5 text-[13px] text-[color:var(--foreground)]">
                {n}
              </span>
              {i < arr.length - 1 ? (
                <span className="font-mono text-[12px] text-[color:var(--foreground)]/55">→</span>
              ) : null}
            </div>
          ))}
        </div>
        <div className="mt-3 text-center text-[15px] text-[color:var(--foreground)]">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Chip icon={<BadgeDollarSign className="h-3.5 w-3.5" />} label="cost" />
            <Chip icon={<Braces className="h-3.5 w-3.5" />} label="tokens" />
            <Chip icon={<Wallet className="h-3.5 w-3.5" />} label="budgets" />
            <Chip icon={<ShieldCheck className="h-3.5 w-3.5" />} label="policies" />
          </div>
          <p className="mt-2 font-medium">Control applies across every level.</p>
        </div>
      </div>

      {/* SECTION 4: final insight */}
      <div className="mt-14 text-center">
        <p className="text-[19px] font-semibold leading-relaxed text-[color:var(--foreground)]">
          Execution happens.
          <br />
          But no one can reconstruct it.
        </p>
      </div>
    </section>
  );
}

function Chip({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <span className="card-hover-blue inline-flex items-center gap-1 rounded-full border border-[color:var(--border)] bg-[color:var(--panel)] px-2.5 py-1 font-mono text-[12px] text-[color:var(--foreground)]">
      {icon}
      {label}
    </span>
  );
}
