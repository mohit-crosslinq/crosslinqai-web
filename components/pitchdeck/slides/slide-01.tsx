"use client";

import { motion } from "framer-motion";
import { CrosslinqMark } from "@/components/crosslinq-logo";
import { Sparkles, Wallet, Shield, Cpu } from "lucide-react";

export default function Slide01() {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center gap-5"
      >
        <CrosslinqMark size={80} />
        <h1 className="text-4xl font-bold tracking-tight text-[color:var(--foreground)] sm:text-5xl lg:text-6xl">
          Crosslinq
        </h1>
        <p className="flex items-center justify-center gap-2 text-lg text-[color:var(--accent)] sm:text-xl lg:text-2xl">
          <Sparkles className="h-5 w-5 text-[color:var(--accent)]" />
          Economic Control Plane for Enterprises
        </p>
        <p className="max-w-xl text-base text-[color:var(--muted)] sm:text-lg">
          The control plane and system of record for AI execution
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--panel)] px-4 py-2 text-sm font-medium text-[color:var(--foreground)]">
            <Wallet className="h-4 w-4 text-[color:var(--accent)]" />
            Budgets
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--panel)] px-4 py-2 text-sm font-medium text-[color:var(--foreground)]">
            <Shield className="h-4 w-4 text-[color:var(--accent)]" />
            Policies
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--panel)] px-4 py-2 text-sm font-medium text-[color:var(--foreground)]">
            <Cpu className="h-4 w-4 text-[color:var(--accent)]" />
            Execution Control
          </span>
        </div>
      </motion.div>
    </div>
  );
}
