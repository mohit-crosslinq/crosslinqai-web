"use client";

import { Brain, Database, Network } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState, type ReactNode } from "react";

const CYCLE_MS = 11000;

const TURNS = [
  { turn: "Turn 1", text: "read package.json (2KB)", noise: 8, offset: "0rem" },
  { turn: "Turn 2", text: "+ read Editor.vue (partial)", noise: 16, offset: "0.6rem" },
  { turn: "Turn 3", text: "+ search results (15 files, 2 relevant)", noise: 28, offset: "1rem" },
  { turn: "Turn 5", text: "carries all prior context forward", noise: 44, offset: "1.35rem" },
  { turn: "Turn 8", text: "context ~50% noise · model starts drifting", noise: 56, offset: "1.7rem" },
] as const;

export function FoldMemory() {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const t0 = Date.now();
    const id = window.setInterval(() => setElapsed((Date.now() - t0) % CYCLE_MS), 120);
    return () => window.clearInterval(id);
  }, []);

  const timelinePhase = Math.min(1, elapsed / 4500);
  const visibleTurns = Math.max(1, Math.floor(timelinePhase * TURNS.length));
  const noisePct = Math.min(56, Math.round(56 * timelinePhase));
  const dimTop = elapsed >= 5200;
  const memoryVisible = elapsed >= 5600;
  const turnsShown = useMemo(() => TURNS.slice(0, visibleTurns), [visibleTurns]);

  return (
    <section className="mt-24 border-t border-[color:var(--border)]/60 pt-16">
      <div className="mx-auto max-w-5xl text-center">
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.42 }}
          className="text-[clamp(1.35rem,2.9vw,2rem)] font-semibold tracking-tight text-[color:var(--foreground)]"
        >
          Execution generates knowledge.
          <br />
          Your system does not retain it.
        </motion.h2>
        <p className="mt-3 text-[15px] text-[color:var(--foreground)]/88 sm:text-[16px]">
          Every run produces context.
          <br />
          None of it compounds.
        </p>
      </div>

      {/* SECTION 1: CONTEXT DECAY (unstructured) */}
      <motion.div
        animate={{ opacity: dimTop ? 0.7 : 1 }}
        transition={{ duration: 0.35 }}
        className="relative mt-10"
      >
        <div className="grid gap-8 lg:grid-cols-[1.7fr_1fr]">
          <div className="relative">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--muted)]">
              Context timeline
            </p>
            <div className="mt-4">
              {turnsShown.map((t, idx) => (
                <motion.div
                  key={t.turn}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{
                    opacity: idx === turnsShown.length - 1 ? 1 : 0.74 - idx * 0.07,
                    x: 0,
                    filter: "blur(0px)",
                  }}
                  transition={{ duration: 0.22, delay: idx * 0.04 }}
                  className="relative"
                  style={{ marginLeft: t.offset, marginTop: idx === 0 ? 0 : `${0.55 + idx * 0.12}rem` }}
                >
                  <p className="font-mono text-[10px] text-indigo-600/90 dark:text-indigo-300/90">{t.turn}</p>
                  <p className="mt-0.5 text-[14px] text-[color:var(--foreground)]">{t.text}</p>
                </motion.div>
              ))}
            </div>
            <div className="mt-5">
              <div className="relative h-[4px] w-full overflow-hidden rounded bg-black/15 dark:bg-white/10">
                <motion.div
                  className="h-full bg-amber-400"
                  animate={{
                    width: `${Math.max(6, noisePct)}%`,
                    opacity: 1,
                    filter: "brightness(1)",
                  }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <p className="mt-1 font-mono text-[10px] tracking-wide text-amber-600 dark:text-amber-300">
                noise accumulation {noisePct}%
              </p>
              <p className="mt-2 text-[13px] text-[color:var(--foreground)]/88">
                irrelevant context accumulates · useful signal gets diluted · earlier decisions disappear
              </p>
            </div>
          </div>

          <div className="relative pt-5 lg:pt-8">
            <motion.div
              className="absolute -left-7 top-5 hidden h-[78%] w-px bg-gradient-to-b from-amber-400/0 via-amber-300/55 to-amber-400/0 lg:block"
              animate={{ opacity: [0.2, 0.6, 0.2] }}
              transition={{ duration: 2.2, repeat: Infinity }}
            />
            <p className="text-right font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--muted)]">
              token math
            </p>
            <div className="mt-3 space-y-2 text-right font-mono text-[13px] leading-relaxed text-[color:var(--foreground)]">
              <p>package.json = ~500 tokens</p>
              <p>15 turns → 7,500 tokens</p>
              <p>5 irrelevant files → 30K-100K tokens wasted</p>
              <p>all carried forward, every turn</p>
            </div>
            <p className="mt-5 text-right text-[15px] font-semibold text-[color:var(--foreground)]">
              You&apos;re not just paying for tokens.
              <br />
              You&apos;re paying for tokens that make the system worse.
            </p>
          </div>
        </div>
      </motion.div>

      {/* SECTION 2: TRANSITION */}
      <div className="mt-14 mb-14">
        <motion.div
          className="h-px w-full bg-gradient-to-r from-transparent via-indigo-400/70 to-transparent"
          animate={{ opacity: [0.35, 1, 0.35], scaleX: [0.95, 1, 0.95], filter: ["blur(0px)", "blur(0.8px)", "blur(0px)"] }}
          transition={{ duration: 2.8, repeat: Infinity }}
        />
        <motion.p
          animate={{ opacity: [0.65, 1, 0.65] }}
          transition={{ duration: 2.6, repeat: Infinity }}
          className="mt-5 text-center text-[16px] font-semibold text-[color:var(--foreground)]"
        >
          The system cannot build on what it already learned.
        </motion.p>
      </div>

      {/* SECTION 3: MEMORY SYSTEM (structured layers) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.45 }}
        animate={{ opacity: memoryVisible ? 1 : 0.72 }}
        className="mt-8"
      >
        <p className="text-center font-mono text-[clamp(0.7rem,1.5vw,0.95rem)] font-semibold uppercase tracking-[0.08em] text-[color:var(--foreground)]">
          Organizational memory is not one thing.
        </p>

        <div className="mt-5 grid gap-3 lg:grid-cols-3">
          <MemoryCard
            title="INTUITION"
            icon={<Brain className="h-4 w-4" />}
            subtitle="(subtle, inferred layer)"
            points={[
              "which patterns work",
              "which paths to explore",
              "which signals matter",
              "how to reason through problems",
            ]}
            footer="This is not stored directly. It emerges from repeated execution."
            active={memoryVisible}
            tone="soft"
          />
          <MemoryCard
            title="PERSISTENT MEMORY"
            icon={<Database className="h-4 w-4" />}
            subtitle="(explicit system memory)"
            points={[
              "codebases, repos, APIs",
              "project structures",
              "SOPs, workflows",
              "internal knowledge",
            ]}
            footer="This is stored and reused across runs."
            active={memoryVisible}
            tone="stable"
          />
          <MemoryCard
            title="RAG MEMORY"
            icon={<Network className="h-4 w-4" />}
            subtitle="(indexed + retrievable)"
            points={[
              "indexed documents",
              "embeddings",
              "search results",
              "enrichment context",
            ]}
            footer="This powers retrieval and augmentation."
            active={memoryVisible}
            tone="active"
          />
        </div>

        <div className="mt-10 space-y-6 text-center">
          <p className="text-[16px] font-medium text-[color:var(--foreground)]">
            This is how organizations learn.
            <br />
            Gradually. Repeatedly. Compounding over time.
          </p>
          <p className="mx-auto max-w-3xl text-[18px] font-semibold text-[color:var(--foreground)]">
            Without memory, every run starts from zero.
            <br />
            With memory, every run builds on the last.
          </p>
        </div>
      </motion.div>
    </section>
  );
}

function MemoryCard({
  title,
  icon,
  subtitle,
  points,
  footer,
  active,
  tone,
}: {
  title: string;
  icon: ReactNode;
  subtitle: string;
  points: string[];
  footer: string;
  active: boolean;
  tone: "soft" | "stable" | "active";
}) {
  const toneClass =
    tone === "soft"
      ? "bg-black/[0.015] dark:bg-white/[0.015]"
      : tone === "stable"
        ? "bg-indigo-500/[0.04]"
        : "bg-cyan-500/[0.05]";

  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      animate={{
        opacity: active ? 1 : 0.82,
        filter: "blur(0px)",
        boxShadow:
          active && tone !== "soft"
            ? "inset 0 1px 0 rgba(99,102,241,0.14), inset 0 -1px 0 rgba(99,102,241,0.08)"
            : active && tone === "soft"
              ? "0 0 24px rgba(99,102,241,0.08)"
              : "none",
      }}
      transition={{ duration: 0.28 }}
      className={`card-hover-blue rounded-xl border border-[color:var(--border)] px-3 py-3 ${toneClass}`}
    >
      <div>
        <div className="flex items-center gap-1.5">
          <span className="text-indigo-600 dark:text-indigo-300">{icon}</span>
          <p className="font-mono text-[13px] font-semibold tracking-[0.08em] text-indigo-600 dark:text-indigo-300">
            {title}
          </p>
        </div>
        <p className="mt-0.5 text-[11px] text-[color:var(--foreground)]/72">{subtitle}</p>
        <ul className="mt-2 space-y-1.5 text-[13px] text-[color:var(--foreground)]">
          {points.map((p) => (
            <li key={p}>- {p}</li>
          ))}
        </ul>
        <p className="mt-2 text-[12px] text-[color:var(--foreground)]/75">{footer}</p>
      </div>
    </motion.div>
  );
}
