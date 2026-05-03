"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  Brain,
  Database,
  Search,
  CheckCircle2,
  Mail,
  HardDrive,
  MessageSquare,
  Users,
  BookOpen,
  FileText,
  Cloud,
  Table,
  Braces,
  BarChart3,
  TrendingUp,
  Wrench,
  ArrowRight,
  Workflow,
} from "lucide-react";

/* ─── MemoryCard (existing) ─── */
interface MemoryCardProps {
  title: string;
  subtitle: string;
  bullets: string[];
  footer: string;
  icon: ReactNode;
  delay?: number;
}

function MemoryCard({ title, subtitle, bullets, footer, icon, delay = 0 }: MemoryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="flex flex-col rounded-xl border border-[color:var(--accent)]/15 bg-[color:var(--panel)]/75 p-5 shadow-sm transition-all duration-200 ease-out hover:scale-[1.02] hover:shadow-lg hover:shadow-[color:var(--accent-glow)]/40 hover:border-[color:var(--accent)]/25 sm:p-6 lg:p-8 opacity-75"
    >
      <div className="flex items-center justify-center gap-2.5 border-b border-[color:var(--border)] pb-3">
        {icon}
        <h3 className="text-sm font-bold tracking-wider text-[color:var(--foreground)] sm:text-base">
          {title}
        </h3>
      </div>
      <p className="mt-2 text-center text-[10px] text-[color:var(--muted)] sm:text-xs">
        {subtitle}
      </p>
      <ul className="mt-4 space-y-2">
        {bullets.map((bullet, i) => (
          <li
            key={i}
            className="flex items-start gap-2 text-xs text-[color:var(--foreground)]/80 sm:text-sm"
          >
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[color:var(--accent)]" />
            {bullet}
          </li>
        ))}
      </ul>
      <p className="mt-auto pt-4 text-center text-[10px] italic text-[color:var(--muted)] sm:text-xs">
        {footer}
      </p>
    </motion.div>
  );
}

/* ─── Tool pill data ─── */
const tools = [
  { label: "Gmail", icon: <Mail className="h-3 w-3" /> },
  { label: "Google Drive", icon: <HardDrive className="h-3 w-3" /> },
  { label: "Slack", icon: <MessageSquare className="h-3 w-3" /> },
  { label: "Microsoft Teams", icon: <Users className="h-3 w-3" /> },
  { label: "Confluence", icon: <BookOpen className="h-3 w-3" /> },
  { label: "Notion", icon: <FileText className="h-3 w-3" /> },
  { label: "Salesforce (CRM)", icon: <Cloud className="h-3 w-3" /> },
  { label: "Excel", icon: <Table className="h-3 w-3" /> },
  { label: "APIs", icon: <Braces className="h-3 w-3" /> },
];

/* ─── Use case data ─── */
const useCases = [
  {
    icon: <BarChart3 className="h-3.5 w-3.5 shrink-0 text-[color:var(--foreground)]/70" />,
    title: "Deal Intelligence",
    desc: "Combine Slack, CRM, and calls → generate deal insights + next steps",
  },
  {
    icon: <TrendingUp className="h-3.5 w-3.5 shrink-0 text-[color:var(--foreground)]/70" />,
    title: "Exec Reporting",
    desc: "Aggregate data across tools → produce board-ready summaries",
  },
  {
    icon: <Wrench className="h-3.5 w-3.5 shrink-0 text-[color:var(--foreground)]/70" />,
    title: "Ops Debugging",
    desc: "Merge logs, tickets, and docs → identify root cause + resolution",
  },
  {
    icon: <Workflow className="h-3.5 w-3.5 shrink-0 text-[color:var(--foreground)]/70" />,
    title: "Knowledge → Execution",
    desc: "Turn SOPs and past runs into executable, improving systems",
  },
];

export default function Slide05() {
  const cards = [
    {
      title: "INTUITION",
      subtitle: "(subtle, inferred layer)",
      bullets: [
        "which patterns work",
        "which paths to explore",
        "which signals matter",
        "how to reason through problems",
      ],
      footer: "Emerges from repeated execution. Not explicitly stored.",
      icon: <Brain className="h-4 w-4 text-[color:var(--accent)]" />,
    },
    {
      title: "PERSISTENT MEMORY",
      subtitle: "(explicit system memory)",
      bullets: [
        "codebases, repos",
        "SOPs, workflows",
        "APIs, internal systems",
        "project structures",
      ],
      footer: "Stored, but not connected to execution.",
      icon: <Database className="h-4 w-4 text-[color:var(--accent)]" />,
    },
    {
      title: "RAG MEMORY",
      subtitle: "(indexed + retrievable)",
      bullets: [
        "indexed documents",
        "embeddings",
        "search results",
        "enrichment context",
      ],
      footer: "Retrieved per call. Not accumulated across runs.",
      icon: <Search className="h-4 w-4 text-[color:var(--accent)]" />,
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
          <span className="text-[color:var(--accent)]">Problem 4:</span>{" "}
          Organizations generate{" "}
          <span className="text-[color:var(--accent)]">context, knowledge</span>{" "}
          and <span className="text-[color:var(--accent)]">memory</span>. AI
          systems don&apos;t use it.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mt-2 text-sm text-[color:var(--muted)] sm:text-base"
        >
          Context and Knowledge does not persist. Every execution starts from zero.
        </motion.p>
      </div>

      {/* Cards row */}
      <div className="mt-5 grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4 lg:gap-5 min-h-0">
        {cards.map((card, i) => (
          <MemoryCard key={card.title} {...card} delay={0.2 + i * 0.15} />
        ))}
      </div>

      {/* ─── 3-CARD HORIZONTAL FLOW ─── */}
      <div className="mx-auto mt-8 flex w-[85%] items-stretch justify-center gap-5">
        {/* CARD 1: WHAT EXISTS */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.7 }}
          className="flex w-[260px] shrink-0 flex-col rounded-xl border border-[color:var(--border)]/40 bg-[color:var(--panel)]/40 p-4"
        >
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[color:var(--muted)]">
            Fragmented Knowledge
          </p>
          <div className="flex flex-1 flex-col justify-center">
            <div className="flex flex-wrap gap-1.5">
              {tools.map((tool) => (
                <span
                  key={tool.label}
                  className="inline-flex items-center gap-1 rounded-full border border-[color:var(--border)]/40 bg-[color:var(--panel)]/60 px-2 py-[5px] text-[11px] text-[color:var(--foreground)]/70"
                >
                  {tool.icon}
                  {tool.label}
                </span>
              ))}
            </div>
            <p className="mt-2 text-[13px] text-[color:var(--foreground)]/60">
              Knowledge is scattered across systems — never used together.
            </p>
          </div>
        </motion.div>

        {/* Arrow 1 */}
        <div className="flex shrink-0 items-center">
          <ArrowRight className="h-5 w-5 text-[color:var(--foreground)]/40" />
        </div>

        {/* CARD 2: WHAT&apos;S MISSING (HERO) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.82 }}
          className="flex w-[380px] shrink-0 flex-col rounded-[14px] border border-[color:var(--accent)]/35 bg-[color:var(--accent)]/[0.06] p-5 shadow-[0_0_30px_rgba(99,102,241,0.12)]"
        >
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[color:var(--muted)]">
            No Execution Layer
          </p>
          <div className="flex flex-1 flex-col justify-center">
            <p className="text-base font-medium leading-snug text-[color:var(--foreground)] sm:text-lg">
              A system that connects knowledge into execution
            </p>
            <p className="mt-3 text-sm font-semibold text-[color:var(--muted)] sm:text-base">
              Today:
            </p>
            <p className="text-sm text-[color:var(--foreground)]/70 sm:text-base">
              Every run starts from zero
            </p>
            <p className="mt-2 text-sm font-semibold text-[color:var(--muted)] sm:text-base">
              So knowledge is:
            </p>
            <ul className="mt-1 space-y-0.5">
              <li className="text-sm text-[color:var(--foreground)]/60 sm:text-base">
                not used
              </li>
              <li className="text-sm text-[color:var(--foreground)]/60 sm:text-base">
                not recorded
              </li>
              <li className="text-sm text-[color:var(--foreground)]/60 sm:text-base">
                not improved
              </li>
            </ul>
            <p className="mt-3 text-sm font-semibold text-[color:var(--accent)] sm:text-base">
              With this:
            </p>
            <ul className="mt-1 space-y-0.5">
              <li className="text-sm text-[color:var(--accent)] sm:text-base">
                used in decisions
              </li>
              <li className="text-sm text-[color:var(--accent)] sm:text-base">
                recorded across runs
              </li>
              <li className="text-sm text-[color:var(--accent)] sm:text-base">
                improves over time
              </li>
            </ul>
          </div>
        </motion.div>

        {/* Arrow 2 */}
        <div className="flex shrink-0 items-center">
          <ArrowRight className="h-5 w-5 text-[color:var(--foreground)]/40" />
        </div>

        {/* CARD 3: WHAT THIS ENABLES */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.94 }}
          className="flex w-[260px] shrink-0 flex-col rounded-xl border border-[color:var(--border)]/40 bg-[color:var(--panel)]/40 p-4"
        >
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[color:var(--muted)]">
            If this existed
          </p>
          <div className="flex flex-1 flex-col justify-center gap-2">
            {useCases.map((uc, i) => (
              <motion.div
                key={uc.title}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 1.05 + i * 0.08 }}
                className="flex items-start gap-2 rounded-lg border border-[color:var(--border)]/40 bg-[color:var(--panel)]/40 px-2.5 py-2 transition-all duration-200 hover:border-[color:var(--accent)]/30 hover:shadow-sm"
              >
                {uc.icon}
                <div>
                  <p className="text-[13px] font-medium text-[color:var(--foreground)]">
                    {uc.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[color:var(--foreground)]/60">
                    {uc.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom statement */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1.3 }}
        className="shrink-0 mt-5 text-center"
      >
        <p className="text-base font-bold text-[color:var(--accent)] sm:text-lg lg:text-xl">
          With memory, every run should build on the last.
        </p>
      </motion.div>
    </div>
  );
}
