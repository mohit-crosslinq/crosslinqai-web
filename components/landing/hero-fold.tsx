"use client";

import { FoldExecutionFlow } from "@/components/landing/fold-execution-flow";
import { FoldControlPlane } from "@/components/landing/fold-control-plane";
import { FoldIntegration } from "@/components/landing/fold-integration";
import { FoldMemory } from "@/components/landing/fold-memory";
import { FoldLifecycle } from "@/components/landing/fold-lifecycle";
import { FoldSystemAction } from "@/components/landing/fold-system-action";
import { FoldValueProp } from "@/components/landing/fold-value-prop";
import { motion } from "framer-motion";

export function HeroFold() {
  return (
    <section className="relative mx-auto max-w-[1280px] px-4 pb-28 pt-8 sm:px-6 lg:pb-32">
      {/* Hero copy */}
      <motion.div
        className="mx-auto max-w-4xl text-center"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-[color:var(--muted)]">
          Economic control plane
        </p>
        <h1 className="mt-5 font-sans text-[clamp(1.75rem,4vw,2.75rem)] font-semibold leading-[1.15] tracking-tight text-[color:var(--foreground)]">
          AI systems don&apos;t make one call.
        </h1>
        <p className="mt-3 bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] bg-clip-text text-[clamp(1.5rem,3.5vw,2.35rem)] font-semibold leading-tight text-transparent">
          They run thousands.
        </p>
        <p className="mx-auto mt-6 max-w-2xl text-[15px] leading-relaxed text-[color:var(--muted)] sm:text-[16px]">
          Agents plan, code, search, review, and retry. Each step consumes tokens,
          and cost compounds as loops deepen.
        </p>
      </motion.div>

      {/* Execution diagram + trace */}
      <FoldExecutionFlow />

      <FoldValueProp />
      <FoldControlPlane />
      <FoldMemory />
      <FoldLifecycle />
      <FoldSystemAction />
      <FoldIntegration />
    </section>
  );
}
