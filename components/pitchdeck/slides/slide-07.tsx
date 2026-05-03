"use client";

import { motion } from "framer-motion";
import { ArrowDown, Activity, Network, DollarSign, Zap, AlertTriangle } from "lucide-react";
import { FoldExecutionFlow } from "@/components/landing/fold-execution-flow";

interface TrendCardProps {
  title: string;
  bullets: string[];
  footer: string;
  icon: React.ReactNode;
  delay?: number;
}

function TrendCard({ title, bullets, footer, icon, delay = 0 }: TrendCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="flex flex-col rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] p-5 shadow-sm transition-all duration-150 ease-out hover:scale-[1.02] hover:-translate-y-0.5 hover:shadow-lg hover:border-[color:var(--accent)]/30 sm:p-6"
    >
      {/* Header: icon + title + border */}
      <div className="flex items-center justify-center gap-2 border-b border-[color:var(--border)] pb-3">
        <span className="text-[color:var(--accent)]">{icon}</span>
        <h3 className="text-sm font-bold text-[color:var(--foreground)] sm:text-base">
          {title}
        </h3>
      </div>

      <ul className="mt-4 flex flex-1 flex-col justify-center gap-3">
        {bullets.map((bullet, i) => (
          <li
            key={i}
            className="flex items-start gap-2 text-xs leading-relaxed text-[color:var(--foreground)]/85 sm:text-sm"
          >
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--accent)]/60" />
            {bullet}
          </li>
        ))}
      </ul>

      <p className="mt-4 text-center text-[10px] font-medium text-[color:var(--muted)] sm:text-xs">
        {footer}
      </p>
    </motion.div>
  );
}

export default function Slide07() {
  const cards = [
    {
      title: "Execution is becoming continuous",
      bullets: [
        "Agents run persistent workflows.",
        "Multi-step tool use and retries.",
      ],
      footer: "Execution is no longer discrete",
      icon: <Activity className="h-4 w-4 sm:h-5 sm:w-5" />,
    },
    {
      title: "Infrastructure has caught up",
      bullets: [
        "APIs and routing enable cross-system execution.",
        "Agent frameworks operationalize workflows.",
      ],
      footer: "Access + orchestration = commoditized",
      icon: <Network className="h-4 w-4 sm:h-5 sm:w-5" />,
    },
    {
      title: "Cost is becoming a constraint",
      bullets: [
        "Spend scales exponentially with execution depth.",
        "Approaching human-equivalent cost in workflows.",
      ],
      footer: "Cost is now economically material",
      icon: <DollarSign className="h-4 w-4 sm:h-5 sm:w-5" />,
    },
  ];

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
          <span className="text-[color:var(--accent)]">Why Now?</span> The shift is already happening. The control layer is not.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mt-1 text-sm text-[color:var(--muted)] sm:text-base"
        >
          Why legacy observability and API gateways fail to capture autonomous execution.
        </motion.p>
      </div>

      {/* Top cards */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5 lg:gap-6">
        {cards.map((card, i) => (
          <TrendCard key={card.title} {...card} delay={0.2 + i * 0.12} />
        ))}
      </div>

      {/* Arrows flowing down */}
      <div className="mt-1 flex items-start justify-center gap-0">
        {cards.map((_, i) => (
          <div key={i} className="flex flex-1 flex-col items-center">
            <ArrowDown className="h-5 w-5 text-[color:var(--accent)]/50 sm:h-6 sm:w-6" />
          </div>
        ))}
      </div>

      {/* Bottom convergence bar */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.7 }}
        className="mt-1 rounded-xl border-2 border-[color:var(--accent)]/40 bg-[color:var(--accent)]/[0.08] px-6 py-4 text-center shadow-lg transition-all duration-150 ease-out hover:scale-[1.01] hover:shadow-xl hover:shadow-[color:var(--accent-glow)]"
      >
        <div className="flex items-center justify-center gap-2">
          <Zap className="h-4 w-4 text-[color:var(--accent)] sm:h-5 sm:w-5" />
          <p className="text-sm font-semibold text-[color:var(--foreground)] sm:text-base">
            <span className="text-[color:var(--accent)]">Continuous execution</span>
            {" "}+{" "}
            <span className="text-[color:var(--accent)]">Compounding cost</span>
            {" "}+{" "}
            <span className="text-[color:var(--accent)]">Accumulating context</span>
          </p>
        </div>
      </motion.div>

      {/* Bottom statement */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.9 }}
        className="shrink-0 mt-4 text-center text-xs font-bold text-[color:var(--foreground)] sm:text-sm"
      >
        <AlertTriangle className="mr-1 inline-block h-3.5 w-3.5 text-[color:var(--accent)] sm:h-4 sm:w-4" />
        The systems to govern and persist this do not yet exist.
      </motion.p>

      {/* Animated execution flow from landing page */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 1.0 }}
        className="mt-4 flex-1 min-h-0 overflow-hidden rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)]/50"
      >
        <div className="h-full overflow-auto px-2 py-2 sm:px-4 sm:py-4">
          <p className="mb-2 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-[color:var(--accent)]">
            Live Execution Simulation
          </p>
          <FoldExecutionFlow />
        </div>
      </motion.div>
    </div>
  );
}
