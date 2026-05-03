"use client";

import { AnimatePresence, motion } from "framer-motion";

const WORDS = ["no control", "no attribution", "no memory"] as const;

type OverlayPhase = "hidden" | "fragmented" | "stable";

type SystemOverlayProps = {
  phase: OverlayPhase;
  fragmentIndex: number;
};

export function SystemOverlay({ phase, fragmentIndex }: SystemOverlayProps) {
  const show = phase !== "hidden";
  const word = WORDS[fragmentIndex % WORDS.length];

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="absolute inset-0 bg-[color:var(--background)]/55 backdrop-blur-[2px]" />
          <motion.div
            className="relative max-w-lg rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] px-8 py-10 text-center font-mono shadow-[0_0_80px_-20px_var(--accent-glow)] backdrop-blur-md"
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{
              scale: 1,
              opacity: 1,
            }}
            transition={{ duration: 0.45 }}
          >
            <div className="flex flex-col items-center gap-2 text-[13px] leading-relaxed text-[color:var(--foreground)]">
              <span className="tracking-[0.2em] text-[color:var(--muted)]">
                Agents
              </span>
              <span className="py-1 text-[color:var(--accent)]">↓</span>
              {phase === "fragmented" ? (
                <>
                  <motion.span
                    className="rounded-md px-3 py-2 text-[14px] font-semibold tracking-tight ring-1 ring-[color:var(--accent)]/35"
                    animate={{ opacity: [0.72, 1, 0.78] }}
                    transition={{ repeat: Infinity, duration: 1.6 }}
                  >
                    <span className="text-[color:var(--muted)]">[ </span>
                    fragmented
                    <span className="text-[color:var(--muted)]"> ]</span>
                  </motion.span>
                  <motion.span
                    key={word}
                    className="text-[11px] tracking-wide text-red-400/90"
                    initial={{ opacity: 0.2 }}
                    animate={{ opacity: [0.35, 1, 0.45] }}
                    transition={{ duration: 0.9, repeat: Infinity, repeatType: "reverse" }}
                  >
                    {word}
                  </motion.span>
                </>
              ) : (
                <motion.span
                  className="rounded-md px-3 py-2 text-[14px] font-semibold tracking-tight bg-[color:var(--accent)]/10 ring-1 ring-[color:var(--accent)]/45"
                  initial={{ opacity: 0.65 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6 }}
                >
                  <span className="text-[color:var(--muted)]">[ </span>
                  system layer
                  <span className="text-[color:var(--muted)]"> ]</span>
                </motion.span>
              )}
              <span className="py-1 text-[color:var(--accent)]">↓</span>
              <span className="tracking-[0.18em] text-[color:var(--muted)]">
                Models / Tools
              </span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
