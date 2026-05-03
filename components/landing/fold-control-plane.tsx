"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

const CYCLE_MS = 10000;

const CONTROL_TEXT =
  "Allow, modify, or block — before execution\nBudget, velocity, and policy enforced in real time";

const NODES = [
  {
    title: "OPTIMIZATION",
    text: "Route, compress, and price every call\nCost is not observed — it is decided",
  },
  {
    title: "ATTRIBUTION",
    text: "Every execution tied to agent, team, and budget\nResponsibility is explicit, not inferred",
  },
  {
    title: "CONTEXT",
    text: "Every decision and output is recorded\nState compounds into organizational memory",
  },
] as const;

const TRACE_LINES = [
  "{",
  '  "identity": {',
  '    "agent_id": "code-agent",',
  '    "team": "platform"',
  "  },",
  '  "decision": {',
  '    "allowed": true,',
  '    "reason": "within_budget"',
  "  },",
  '  "routing": {',
  '    "model_used": "gpt-4o-mini",',
  '    "cost_saved_pct": 18',
  "  },",
  '  "compression": {',
  '    "input_tokens": 1440,',
  '    "compressed_tokens": 980',
  "  },",
  '  "cost": {',
  '    "total": 0.00099,',
  '    "saved": 0.00031',
  "  },",
  '  "context": {',
  '    "stored": true,',
  '    "memory_key": "auth-flow-v1"',
  "  }",
  "}",
];

export function FoldControlPlane() {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const t0 = Date.now();
    const id = window.setInterval(() => setElapsed((Date.now() - t0) % CYCLE_MS), 100);
    return () => window.clearInterval(id);
  }, []);

  const decisionHot = elapsed >= 1800 && elapsed < 3600;
  const branchHot = elapsed >= 2600 && elapsed < 6200;
  const nodeIndex = branchHot ? Math.min(2, Math.floor((elapsed - 2600) / 900)) : -1;
  const modelFlowHot = elapsed >= 5200;
  const jsonStart = 3000;
  const jsonProgress = elapsed < jsonStart ? 0 : Math.min(1, (elapsed - jsonStart) / 5200);
  const linesVisible = Math.max(1, Math.floor(jsonProgress * TRACE_LINES.length));

  const visibleLines = useMemo(() => TRACE_LINES.slice(0, linesVisible), [linesVisible]);

  return (
    <section className="mt-24 border-t border-[color:var(--border)]/60 pt-16">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.42 }}
        className="mx-auto max-w-5xl text-center"
      >
        <h2 className="text-[clamp(1.3rem,2.8vw,2rem)] font-semibold tracking-tight text-[color:var(--foreground)]">
          A control plane that governs every AI decision.
        </h2>
        <p className="mt-3 text-[15px] text-[color:var(--muted)] sm:text-[16px]">
          Execution is evaluated, optimized, and recorded — in real time.
        </p>
      </motion.div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1.6fr]">
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.42 }}
          className="card-hover-blue rounded-2xl border border-[color:var(--border)]/75 bg-[color:var(--panel)] p-4"
        >
          <FlowPill text="AGENT REQUEST" active={elapsed >= 700} />
          <FlowConnector active={elapsed >= 900} />

          <div>
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-indigo-600 dark:text-indigo-300">
              DECISION LAYER
            </p>
            <div className="mt-2">
              <SystemNode
                title="CONTROL"
                subtitle="(real-time engine)"
                text={CONTROL_TEXT}
                active={decisionHot}
                reached={true}
              />
            </div>
          </div>

          <div className="mt-2 space-y-2">
            {NODES.map((node, idx) => (
              <div key={node.title}>
                <SystemNode
                  title={node.title}
                  text={node.text}
                  active={nodeIndex === idx}
                  reached={nodeIndex >= idx}
                />
                {idx < NODES.length - 1 ? (
                  <div className="mx-auto w-[92%]">
                    <FlowConnector horizontal active={branchHot && idx <= nodeIndex} />
                  </div>
                ) : null}
              </div>
            ))}
          </div>

          <FlowConnector active={modelFlowHot} />
          <FlowPill text="MODELS / TOOLS" active={modelFlowHot} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.42, delay: 0.08 }}
          className="card-hover-blue overflow-hidden rounded-2xl border border-[color:var(--border)] bg-[#0b1119]"
        >
          <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2 font-mono text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
            </span>
            <span>final_evaluated_response.json</span>
          </div>
          <pre className="min-h-[330px] overflow-auto px-3 py-3 font-mono text-[11px] leading-relaxed text-[#f8f8f2]">
            <code>
              {visibleLines.map((line, idx) => (
                <TraceLine key={`${idx}-${line}`} line={line} />
              ))}
              <motion.span
                aria-hidden
                className="ml-px inline-block h-3 w-[5px] bg-emerald-400 align-middle"
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 0.82, repeat: Infinity }}
              />
            </code>
          </pre>
        </motion.div>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.35fr] lg:items-start">
        <div className="space-y-4">
          <p className="text-[17px] font-medium tracking-tight text-[color:var(--foreground)]">
            Without this layer, execution disappears.
            <br />
            With it, every decision compounds.
          </p>
          <p className="text-[15px] text-[color:var(--foreground)]">
            This is not routing.
            <br />
            This is not observability.
            <br />
            This is the system your AI runs through.
          </p>
        </div>
        <div className="space-y-3">
          <StreamBudgetPanel />
        </div>
      </div>
    </section>
  );
}

function FlowPill({ text, active }: { text: string; active: boolean }) {
  return (
    <motion.div
      animate={{ opacity: active ? 1 : 0.55, scale: active ? 1.01 : 1 }}
      transition={{ duration: 0.25 }}
      className="card-hover-blue mx-auto w-fit rounded-md border border-[color:var(--border)] bg-black/[0.03] px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[color:var(--muted)] dark:bg-white/[0.03]"
    >
      {text}
    </motion.div>
  );
}

function FlowConnector({ active, horizontal }: { active: boolean; horizontal?: boolean }) {
  if (horizontal) {
    return (
      <div className="relative h-px w-full overflow-hidden rounded bg-[color:var(--border)]">
        <motion.div
          className="absolute inset-y-0 w-2/5 bg-gradient-to-r from-transparent via-indigo-500/85 to-transparent"
          animate={active ? { x: ["-120%", "260%"] } : { x: "-120%", opacity: 0.25 }}
          transition={{ duration: 1.2, repeat: active ? Infinity : 0, ease: "linear" }}
        />
      </div>
    );
  }
  return (
    <div className="my-1.5 flex justify-center">
      <div className="relative h-6 w-px overflow-hidden rounded bg-[color:var(--border)]">
        <motion.div
          className="absolute left-0 h-1/2 w-full bg-gradient-to-b from-transparent via-indigo-500/85 to-transparent"
          animate={active ? { y: ["-100%", "220%"] } : { y: "-100%", opacity: 0.25 }}
          transition={{ duration: 1.05, repeat: active ? Infinity : 0, ease: "linear" }}
        />
      </div>
    </div>
  );
}

function SystemNode({
  title,
  subtitle,
  text,
  active,
  reached,
}: {
  title: string;
  subtitle?: string;
  text: string;
  active: boolean;
  reached: boolean;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      animate={{
        opacity: reached ? 1 : 0.9,
        scale: active ? 1.025 : 1,
        boxShadow: active
          ? "0 0 14px rgba(99,102,241,0.22)"
          : "0 0 0 rgba(99,102,241,0)",
      }}
      transition={{ duration: 0.28 }}
      className="card-hover-blue group rounded-lg border border-[color:var(--border)]/70 bg-black/[0.02] px-2.5 py-2 transition-colors dark:bg-white/[0.02]"
    >
      <p className="font-mono text-[10px] font-semibold tracking-[0.12em] text-indigo-600 transition-colors dark:text-indigo-300">
        {title}
      </p>
      {subtitle ? (
        <p className="mt-0.5 text-[11px] text-[color:var(--muted)] transition-colors group-hover:text-slate-600 dark:group-hover:text-slate-300">
          {subtitle}
        </p>
      ) : null}
      <p className="mt-1 whitespace-pre-line text-[14px] leading-relaxed text-[color:var(--foreground)] transition-colors group-hover:text-slate-900 dark:group-hover:text-slate-100">
        {text}
      </p>
    </motion.div>
  );
}

function TraceLine({ line }: { line: string }) {
  const keyMatch = line.match(/^(\s*)"([^"]+)":/);
  if (!keyMatch) return <span className="block">{line}</span>;

  const indent = keyMatch[1];
  const key = keyMatch[2];
  const rest = line.slice(keyMatch[0].length);
  return (
    <span className="block">
      {indent}
      <motion.span
        className="text-sky-300"
        animate={{ opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 1.3, repeat: Infinity }}
      >
        &quot;{key}&quot;
      </motion.span>
      <span>: {rest}</span>
    </span>
  );
}

function StreamBudgetPanel() {
  const START = 0.00006;
  const LIMIT = 0.0003;
  const [idx, setIdx] = useState(0);
  const [cost, setCost] = useState(START);
  const [stopped, setStopped] = useState(false);

  const streamText =
    "Each token streamed through Crosslinq accrues against your agent budget. When projected output cost reaches the stream cutoff, execution stops mid-stream if needed so spend never silently ex";

  useEffect(() => {
    const id = window.setInterval(() => {
      setIdx((n) => {
        if (stopped) return n;
        const next = Math.min(streamText.length, n + 1);
        const ratio = next / streamText.length;
        const nextCost = START + (LIMIT * 0.86 - START) * ratio;
        setCost(Number(nextCost.toFixed(7)));
        if (next >= streamText.length) setStopped(true);
        return next;
      });
    }, 30);

    return () => window.clearInterval(id);
  }, [stopped, streamText.length]);

  useEffect(() => {
    if (!stopped) return;
    const t = window.setTimeout(() => {
      setIdx(0);
      setCost(START);
      setStopped(false);
    }, 2600);
    return () => window.clearTimeout(t);
  }, [stopped]);

  const remaining = Math.max(0, Number((LIMIT - cost).toFixed(7)));
  const ratio = Math.max(0, Math.min(1, cost / LIMIT));
  const danger = ratio > 0.76;
  const shown = streamText.slice(0, idx);

  return (
    <div className="card-hover-blue overflow-hidden rounded-2xl border border-indigo-400/25 bg-[#050b16]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 font-mono text-[11px]">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
          <span className="text-emerald-300">stream</span>
          <span className="text-slate-400">agent_id: support-bot</span>
        </div>
        <span className="text-slate-300">
          {stopped ? "stopped" : "running"} cost{" "}
          <span className={danger ? "text-amber-300" : "text-[#ffe99a]"}>${cost.toFixed(7)}</span> / ${LIMIT.toFixed(4)}
        </span>
      </div>

      <div className="px-4 py-4">
        <p className="min-h-[74px] font-mono text-[11px] leading-relaxed text-slate-200">
          {shown}
          {!stopped ? (
            <motion.span
              className="ml-px inline-block h-3 w-[5px] bg-cyan-300 align-middle"
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 0.72, repeat: Infinity }}
            />
          ) : null}
        </p>

        <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400">
          <span className="font-mono">budget</span>
          <span className="font-mono">
            remaining <span className={danger ? "text-amber-300" : "text-slate-200"}>${remaining.toFixed(7)}</span>
          </span>
        </div>

        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#1a2437]">
          <motion.div
            className={`h-full ${danger ? "bg-amber-400" : "bg-cyan-400"}`}
            animate={{ width: `${Math.max(2, ratio * 100)}%` }}
            transition={{ duration: 0.2 }}
          />
        </div>

        <div
          className={`card-hover-blue mt-3 rounded-xl border px-3 py-2 font-mono text-[11px] ${
            stopped
              ? "border-amber-300/40 bg-amber-500/10 text-amber-100"
              : "border-indigo-400/25 bg-indigo-500/5 text-slate-300"
          }`}
        >
          {stopped ? "Cutoff triggered — stream terminated at budget" : "Budget guard active — stream monitored in real time"}
        </div>
      </div>
    </div>
  );
}

