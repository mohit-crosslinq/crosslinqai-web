"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

type JsonStreamPanelProps = {
  elapsedMs: number;
  active: boolean;
};

const BLOCKS = [
  `{
  "agent": "coder_agent",
  "parent": "planner_agent",
  "loop": 3,
  "tool_calls": ["repo.search", "test.run"],
  "input_tokens": 1482,
  "output_tokens": 912,
  "cost_usd": 0.0043,
  "status": "retrying"
}`,
  `{
  "agent": "review_agent",
  "decision": "reject",
  "reason": "test_failed",
  "loop_back_to": "coder_agent"
}`,
  `{
  "agent": "test_agent",
  "tool_calls": ["test.run"],
  "input_tokens": 620,
  "output_tokens": 210,
  "cost_usd": 0.0018,
  "status": "complete"
}`,
];

export function JsonStreamPanel({ elapsedMs, active }: JsonStreamPanelProps) {
  const [blockIndex, setBlockIndex] = useState(0);

  const traceText = BLOCKS[blockIndex % BLOCKS.length];

  return (
    <motion.div
      className="flex h-full min-h-[280px] flex-col overflow-hidden rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] shadow-[0_20px_80px_-40px_rgba(0,0,0,0.55)] backdrop-blur-md dark:shadow-[0_24px_100px_-48px_rgba(59,130,246,0.35)]"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: active ? 1 : 0.35, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center gap-2 border-b border-[color:var(--border)] px-3 py-2 font-mono text-[11px] text-[color:var(--muted)]">
        <span className="text-[color:var(--foreground)]">execution.trace.json</span>
        <span className="opacity-60">•</span>
        <span className={active ? "text-emerald-500/90" : ""}>streaming</span>
        <span className="ml-auto inline-flex gap-1">
          <span className="h-2 w-2 rounded-full bg-red-500/80" />
          <span className="h-2 w-2 rounded-full bg-amber-400/80" />
          <span className="h-2 w-2 rounded-full bg-emerald-500/70" />
        </span>
      </div>
      <TypingJsonBody
        key={blockIndex}
        traceText={traceText}
        active={active}
        elapsedMs={elapsedMs}
        onCycle={() => setBlockIndex((i) => i + 1)}
      />
    </motion.div>
  );
}

function TypingJsonBody({
  traceText,
  active,
  elapsedMs,
  onCycle,
}: {
  traceText: string;
  active: boolean;
  elapsedMs: number;
  onCycle: () => void;
}) {
  const [charCount, setCharCount] = useState(0);
  const elapsedRef = useRef(elapsedMs);

  useEffect(() => {
    elapsedRef.current = elapsedMs;
  }, [elapsedMs]);

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      const fast = elapsedRef.current > 4200;
      const step = fast ? 4 : 2;
      setCharCount((c) => Math.min(traceText.length, c + step));
    }, 38);
    return () => window.clearInterval(id);
  }, [active, traceText]);

  useEffect(() => {
    if (!active || charCount < traceText.length) return;
    const t = window.setTimeout(onCycle, 1100);
    return () => window.clearTimeout(t);
  }, [active, charCount, traceText.length, onCycle]);

  const display = traceText.slice(0, charCount);
  const highlightRetry =
    display.includes("retrying") && Math.floor(elapsedMs / 260) % 2 === 0;

  return (
    <pre className="relative flex-1 overflow-auto p-3 font-mono text-[11px] leading-relaxed text-[color:var(--foreground)]">
      <code>
        {display}
        <CursorBlink />
      </code>
      {highlightRetry ? (
        <span className="pointer-events-none absolute right-4 top-14 animate-pulse rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-600 dark:text-amber-400">
          retrying
        </span>
      ) : null}
    </pre>
  );
}

function CursorBlink() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const id = window.setInterval(() => setOn((v) => !v), 530);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span
      className={`inline-block w-[7px] translate-y-[1px] align-bottom ${on ? "opacity-100" : "opacity-0"} text-[color:var(--accent)]`}
      aria-hidden
    >
      ▍
    </span>
  );
}
