"use client";

import { motion } from "framer-motion";

const FAILURES = [
  "No visibility into what happened",
  "No control while it's running",
  "No way to stop runaway cost",
];

export function FoldValueProp() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55 }}
      className="mt-20 border-t border-white/[0.08] pt-16"
    >
      <div className="grid gap-10 lg:grid-cols-3 lg:gap-12">
        <div className="max-w-md lg:max-w-none">
          <p className="text-[17px] font-semibold leading-snug tracking-tight text-[color:var(--foreground)] sm:text-xl">
            It&apos;s not one expensive call.{" "}
            <span className="bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] bg-clip-text text-transparent">
              It&apos;s thousands of cheap ones you can&apos;t control.
            </span>
          </p>
        </div>
        <div>
          <p className="text-[14px] leading-relaxed text-[color:var(--muted)]">
            By the time you see the bill, the work is already done. Too many
            tokens consumed, too many loops executed, too many decisions untracked.
          </p>
        </div>
        <ul className="space-y-4">
          {FAILURES.map((line) => (
            <li key={line} className="flex gap-3 text-[14px] text-[color:var(--muted)]">
              <span
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-red-400/35 bg-red-500/10 text-[11px] font-bold text-red-400/95"
                aria-hidden
              >
                ✕
              </span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-14 flex flex-col items-center gap-2 text-center">
        <p className="max-w-xl text-[15px] font-medium text-[color:var(--foreground)]">
          This is why you need a control plane built for AI execution
        </p>
        <span className="text-[color:var(--muted)]" aria-hidden>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            className="mx-auto animate-bounce opacity-70"
          >
            <path
              d="M6 9l6 6 6-6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    </motion.div>
  );
}
