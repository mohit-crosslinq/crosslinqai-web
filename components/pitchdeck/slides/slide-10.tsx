"use client";

import { motion } from "framer-motion";
import {
  ArrowDown,
  AppWindow,
  GitBranch,
  Eye,
  Search,
  ShieldCheck,
  Fingerprint,
  Database,
  Lock,
  Boxes,
} from "lucide-react";
import { CrosslinqMark } from "@/components/crosslinq-logo";

/* ─── Shared card style — theme-aware ─── */
const cardBase =
  "flex w-full flex-col rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] text-center shadow-sm transition-all duration-200 hover:bg-[color:var(--accent)]/[0.06] hover:border-[color:var(--accent)]/30 hover:shadow-md hover:-translate-y-0.5";

const cardHeader =
  "flex items-center justify-center gap-2 border-b border-[color:var(--border)] px-2 py-1.5 sm:px-3 sm:py-2";

const cardTitle = "text-xs font-bold text-[color:var(--foreground)] sm:text-sm";

const cardBody =
  "px-2 py-1 text-[11px] leading-relaxed text-[color:var(--muted)] sm:px-3 sm:py-2 sm:text-xs";

/* ─── LEFT cards ─── */
interface DetailCardProps {
  icon?: React.ReactNode;
  title: string;
  subtitle: string;
  delay?: number;
}

function DetailCard({ icon, title, subtitle, delay = 0 }: DetailCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={cardBase}
    >
      <div className={cardHeader}>
        {icon && <span className="text-[color:var(--accent)]">{icon}</span>}
        <p className={cardTitle}>{title}</p>
      </div>
      <p className={cardBody}>{subtitle}</p>
    </motion.div>
  );
}

/* ─── RIGHT cards ─── */
interface MoatCardProps {
  icon: React.ReactNode;
  title: string;
  body: string;
  delay?: number;
}

function MoatCard({ icon, title, body, delay = 0 }: MoatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={cardBase}
    >
      <div className={cardHeader}>
        <span className="text-[color:var(--accent)]">{icon}</span>
        <p className={cardTitle}>{title}</p>
      </div>
      <p className={cardBody}>{body}</p>
    </motion.div>
  );
}

/* ─── Bottom competitor cards ─── */
interface BottomCardProps {
  title: string;
  lines: string[];
  delay?: number;
}

function BottomCard({ title, lines, delay = 0 }: BottomCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={cardBase}
    >
      <div className={cardHeader}>
        <div className="h-3 w-3 rounded-sm bg-[color:var(--accent)]" />
        <p className={cardTitle}>{title}</p>
      </div>
      <div className={`${cardBody} space-y-1 text-left`}>
        {lines.map((line, i) => (
          <p key={i} className={line.startsWith("⇒") ? "font-semibold text-[color:var(--accent)]" : ""}>
            {line}
          </p>
        ))}
      </div>
    </motion.div>
  );
}

const othersStack = [
  {
    title: "Applications (Cursor, Copilots)",
    subtitle: "Too high-level, no execution control.",
    icon: <AppWindow className="h-4 w-4 sm:h-5 sm:w-5" />,
  },
  {
    title: "Middleware (LiteLLM, OpenRouter)",
    subtitle: "Stateless routing, no memory or enforcement.",
    icon: <GitBranch className="h-4 w-4 sm:h-5 sm:w-5" />,
  },
  {
    title: "Observability (Datadog, Langfuse)",
    subtitle: "After-the-fact visibility, no control.",
    icon: <Eye className="h-4 w-4 sm:h-5 sm:w-5" />,
  },
];

const crosslinqStack = [
  { text: "Evaluates every request", icon: <Search className="h-4 w-4 sm:h-5 sm:w-5" /> },
  { text: "Enforces budgets", icon: <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5" /> },
  { text: "Assigns identity", icon: <Fingerprint className="h-4 w-4 sm:h-5 sm:w-5" /> },
  { text: "Records memory", icon: <Database className="h-4 w-4 sm:h-5 sm:w-5" /> },
];

const moatItems = [
  {
    title: "Execution lock-in",
    body: "All requests flow through this layer.",
    icon: <Lock className="h-4 w-4 sm:h-5 sm:w-5" />,
  },
  {
    title: "Memory lock-in",
    body: "Context compounds across runs.",
    icon: <Database className="h-4 w-4 sm:h-5 sm:w-5" />,
  },
  {
    title: "Org / Process lock-in",
    body: "Maps teams to agents to spend.",
    icon: <Boxes className="h-4 w-4 sm:h-5 sm:w-5" />,
  },
  {
    title: "Control Standardization",
    body: "Becomes enforcement layer across org. Not optional once adopted.",
    icon: <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5" />,
  },
];

const bottomCards = [
  {
    title: "Model providers (OpenAI, etc.)",
    lines: [
      "Focused on models",
      "Incentivized to increase usage, not control it",
      "⇒ Conflict of interest",
      "Enterprises run multi-model",
      "⇒ Lack neutrality",
    ],
  },
  {
    title: "Cloud providers (AWS, GCP)",
    lines: [
      "Tied to their ecosystem / Infra play",
      "Enterprises run multi-model + multi-cloud",
      "⇒ Lack neutrality",
    ],
  },
  {
    title: "Existing infra (Datadog, etc.)",
    lines: [
      "Built for observability",
      "Not designed for enforcement",
      "⇒ Wrong abstraction layer",
    ],
  },
];

export default function Slide10() {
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
          The control plane is not a feature — it&apos;s a position in the stack.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-1 text-sm font-medium text-[color:var(--accent)] sm:text-base"
        >
          And once it sits in execution, it compounds into a system of record.
        </motion.p>
      </div>

      {/* Three columns */}
      <div className="mt-3 flex flex-1 items-stretch gap-2 min-h-0 sm:gap-3 lg:gap-4">
        {/* LEFT — Where others sit */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-1 flex-col rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] shadow-sm"
        >
          <div className="shrink-0 border-b border-[color:var(--border)] px-4 py-2 text-center sm:px-5 sm:py-3">
            <p className="text-base font-bold text-[color:var(--foreground)] sm:text-lg">
              Where others sit
            </p>
          </div>
          <div className="flex flex-1 flex-col justify-center gap-2 px-2 py-2 sm:px-3 sm:py-3">
            {othersStack.map((item, i) => (
              <div key={item.title} className="flex flex-col items-center w-full">
                <DetailCard
                  icon={item.icon}
                  title={item.title}
                  subtitle={item.subtitle}
                  delay={0.3 + i * 0.1}
                />
                {i < othersStack.length - 1 && (
                  <ArrowDown className="mt-1 h-4 w-4 text-[color:var(--accent)]/40 sm:h-5 sm:w-5" />
                )}
              </div>
            ))}
          </div>
        </motion.div>

        {/* MIDDLE — Crosslinq */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="flex flex-1 flex-col rounded-xl border-2 border-[color:var(--accent)]/40 bg-[color:var(--accent)]/[0.06] shadow-lg"
        >
          <div className="shrink-0 flex items-center justify-center gap-2 border-b border-[color:var(--accent)]/30 px-4 py-2 sm:px-5 sm:py-3">
            <CrosslinqMark size={24} />
            <p className="text-base font-bold text-[color:var(--accent)] sm:text-lg">
              Crosslinq — Inside Execution
            </p>
          </div>
          <div className="flex flex-1 flex-col justify-center gap-2 px-2 py-2 sm:px-3 sm:py-3">
            {crosslinqStack.map((item, i) => (
              <div key={item.text} className="flex flex-col items-center w-full">
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.4 + i * 0.08 }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[color:var(--accent)]/25 bg-[color:var(--panel)] px-4 py-2.5 text-center shadow-sm sm:px-5 sm:py-3"
                >
                  <span className="text-[color:var(--accent)]">{item.icon}</span>
                  <p className="text-sm font-semibold text-[color:var(--foreground)] sm:text-base">
                    {item.text}
                  </p>
                </motion.div>
                {i < crosslinqStack.length - 1 && (
                  <ArrowDown className="mt-1 h-4 w-4 text-[color:var(--accent)]/50 sm:h-5 sm:w-5" />
                )}
              </div>
            ))}

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.75 }}
              className="mt-1 rounded-lg border border-[color:var(--accent)]/30 bg-[color:var(--accent)]/10 px-2 py-1.5 text-center sm:px-3 sm:py-2"
            >
              <p className="text-[11px] font-semibold text-[color:var(--accent)] sm:text-xs">
                The only layer that sees and controls every decision.
              </p>
            </motion.div>
          </div>
        </motion.div>

        {/* RIGHT — The Moat */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="flex flex-1 flex-col rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] shadow-sm"
        >
          <div className="shrink-0 border-b border-[color:var(--border)] px-4 py-2 text-center sm:px-5 sm:py-3">
            <p className="text-base font-bold text-[color:var(--foreground)] sm:text-lg">
              What this creates
            </p>
          </div>
          <div className="flex flex-1 flex-col justify-start gap-1.5 px-2 py-2 sm:px-3 sm:py-3">
            {moatItems.map((item, i) => (
              <MoatCard
                key={item.title}
                icon={item.icon}
                title={item.title}
                body={item.body}
                delay={0.55 + i * 0.1}
              />
            ))}
          </div>
        </motion.div>
      </div>

      {/* Horizontal divider */}
      <div className="my-2 flex items-center gap-3 sm:my-3">
        <div className="h-px flex-1 bg-[color:var(--border)]" />
        <span className="shrink-0 text-[10px] font-medium uppercase tracking-wider text-[color:var(--muted)] sm:text-xs">
          Why they can&apos;t fill this role
        </span>
        <div className="h-px flex-1 bg-[color:var(--border)]" />
      </div>

      {/* Bottom competitor cards */}
      <div className="flex items-stretch gap-2 sm:gap-3 lg:gap-4">
        {bottomCards.map((card, i) => (
          <BottomCard
            key={card.title}
            title={card.title}
            lines={card.lines}
            delay={0.9 + i * 0.1}
          />
        ))}
      </div>

      {/* Bottom statement */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 1.2 }}
        className="shrink-0 mt-2 text-center"
      >
        <p className="text-sm font-bold text-[color:var(--foreground)] sm:text-base">
        This layer must sit inside execution — not above or below it.
        </p>
        <p className="text-sm font-bold text-[color:var(--accent)] sm:text-base">
          The control plane must be neutral, embedded, and authoritative. No existing player satisfies all three.
        </p>
      </motion.div>
    </div>
  );
}
