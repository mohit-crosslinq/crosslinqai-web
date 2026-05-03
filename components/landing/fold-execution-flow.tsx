"use client";

import { JsonSyntaxHighlight } from "@/components/landing/json-syntax-highlight";
import { AnimatePresence, motion } from "framer-motion";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

const TICK = 2000;

type Stage = "planner" | "coder" | "search" | "review" | "test" | "retry";
type NState = "idle" | "active" | "retrying" | "completed";
type CId = "coder" | "search" | "review";

// ─── Orchestrator ─────────────────────────────────────────────────────────────

export function FoldExecutionFlow() {
  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<Stage>("coder");
  const [loop, setLoop] = useState(1);
  const [cost, setCost] = useState(0.009);
  const [toks, setToks] = useState(60000);
  const [steps, setSteps] = useState(1);
  const [traceKey, setTraceKey] = useState(0);

  useEffect(() => {
    const t = window.setTimeout(() => setMounted(true), 400);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const id = window.setInterval(() => {
      setTraceKey((k) => k + 1);
      setCost((c) => +(Math.min(15, c + 0.08 + Math.random() * 0.16).toFixed(3)));
      setToks((t) => Math.min(2000000, t + 22000 + Math.floor(Math.random() * 60000)));
      setSteps((st) => Math.min(27, st + (Math.random() < 0.72 ? 1 : 0)));
      setStage((s) => {
        if (s === "test") {
          if (Math.random() < 0.38) return "retry";
          setLoop((l) => Math.min(9, l + 1));
          return "planner";
        }
        if (s === "retry") {
          setLoop((l) => Math.min(9, l + 1));
          return "coder";
        }
        const map: Partial<Record<Stage, Stage>> = {
          planner: "coder",
          coder: "search",
          search: "review",
          review: "test",
        };
        return map[s] ?? "planner";
      });
    }, TICK);
    return () => window.clearInterval(id);
  }, [mounted]);

  const cs = useMemo((): Record<CId, NState> => {
    if (stage === "retry") return { coder: "retrying", search: "retrying", review: "retrying" };
    return {
      coder:
        stage === "coder"
          ? "active"
          : ["search", "review", "test"].includes(stage)
            ? "completed"
            : "idle",
      search:
        stage === "search"
          ? "active"
          : ["review", "test"].includes(stage)
            ? "completed"
            : "idle",
      review: stage === "review" ? "active" : stage === "test" ? "completed" : "idle",
    };
  }, [stage]);

  const plannerState: NState = stage === "planner" ? "active" : "completed";
  const testState: NState = stage === "test" ? "active" : "idle";
  const inCluster = ["coder", "search", "review", "retry"].includes(stage);
  const isRetry = stage === "retry";

  const trace = useMemo(
    () => buildTrace(stage, loop, cost, toks),
    [stage, loop, cost, toks],
  );

  return (
    <div className="mt-8 w-full select-none">
      {/* ── DESKTOP: strict L→R pipeline ─────────────────────── */}
      <div className="hidden md:flex md:items-center md:justify-center md:overflow-visible md:pb-2">
        <div className="shrink-0">
          <UserInputCard mounted={mounted} />
        </div>
        <HEdge active={stage !== "planner"} />

        <div className="shrink-0">
          <PipelineNode
            icon={<IcoSpark />}
            title="Planner Agent"
            subtitle="Plans the approach"
            meta={`${Math.round(toks * 0.08).toLocaleString()} tok · $${(cost * 0.08).toFixed(3)}`}
            state={plannerState}
          />
        </div>
        <HEdge active={inCluster} />

        <div className="shrink-0">
          <ExecutionCluster2D
            states={cs}
            stage={stage}
            loop={loop}
            cost={cost}
            toks={toks}
          />
        </div>
        <HEdge active={stage === "test" || isRetry} />

        <div className="relative shrink-0">
          <PipelineNode
            icon={<IcoFlask />}
            title="Test Agent"
            subtitle="Runs tests"
            meta={`${Math.round(toks * 0.06).toLocaleString()} in · ${Math.round(toks * 0.03).toLocaleString()} out · $${(cost * 0.06).toFixed(3)}`}
            loopLabel={`loop: ${Math.max(1, loop - 1)} · 1 tool call`}
            state={testState}
          />
          <AnimatePresence>
            {isRetry && (
              <motion.span
                key="retries-badge"
                initial={{ opacity: 0, scale: 0.85, y: -4 }}
                animate={{ opacity: [0.8, 1, 0.8], scale: [1, 1.04, 1], y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.8, repeat: Infinity }}
                className="absolute -right-2 -top-2 z-10 rounded-full border border-amber-300/70 bg-amber-50 px-2 py-0.5 font-mono text-[8px] font-medium text-amber-700 shadow-sm dark:bg-amber-950/80 dark:text-amber-300"
              >
                retrying
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <HEdge active />

        <div className="w-[194px] shrink-0">
          <JsonPanel key={traceKey} payload={trace} />
        </div>
      </div>

      {/* ── MOBILE: vertical stack ────────────────────────────── */}
      <div className="space-y-0 md:hidden">
        <UserInputCard mounted={mounted} />
        <VEdge active={stage !== "planner"} />
        <PipelineNode
          icon={<IcoSpark />}
          title="Planner Agent"
          subtitle="Plans the approach"
          meta={`${Math.round(toks * 0.08).toLocaleString()} tok · $${(cost * 0.08).toFixed(3)}`}
          state={plannerState}
        />
        <VEdge active={inCluster} />
        <ExecutionCluster2D compact states={cs} stage={stage} loop={loop} cost={cost} toks={toks} />
        <VEdge active={stage === "test" || isRetry} />
        <div className="relative">
          <PipelineNode
            icon={<IcoFlask />}
            title="Test Agent"
            subtitle="Runs tests"
            meta={`${Math.round(toks * 0.06).toLocaleString()} in · ${Math.round(toks * 0.03).toLocaleString()} out`}
            loopLabel={`loop: ${Math.max(1, loop - 1)}`}
            state={testState}
          />
          <AnimatePresence>
            {isRetry && (
              <motion.span
                key="retries-badge-m"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: [0.8, 1, 0.8], scale: [1, 1.04, 1] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.8, repeat: Infinity }}
                className="absolute -right-2 -top-2 z-10 rounded-full border border-amber-300/70 bg-amber-50 px-2 py-0.5 font-mono text-[8px] font-medium text-amber-700 dark:bg-amber-950/80 dark:text-amber-300"
              >
                retrying
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <VEdge active />
        <JsonPanel key={traceKey} payload={trace} />
        <details className="card-hover-blue mt-4 rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] px-3 py-2 shadow-sm">
          <summary className="cursor-pointer font-mono text-[11px] text-[color:var(--muted)]">
            Live metrics
          </summary>
          <div className="mt-3">
            <MetricsRow tokens={toks} loops={loop} cost={cost} steps={steps} />
          </div>
        </details>
      </div>

      {/* Metrics – desktop */}
      <div className="mt-6 hidden md:block">
        <MetricsRow tokens={toks} loops={loop} cost={cost} steps={steps} />
      </div>
    </div>
  );
}

// ─── State helpers ────────────────────────────────────────────────────────────

function buildTrace(stage: Stage, loop: number, cost: number, toks: number) {
  if (stage === "retry") {
    return {
      agent: "review_agent",
      decision: "reject",
      reason: "test_failed",
      loop_back_to: "coder_agent",
      loop,
      cost_usd: +cost.toFixed(4),
    };
  }
  const aMap: Record<Exclude<Stage, "retry">, string> = {
    planner: "planner_agent",
    coder: "coder_agent",
    search: "search_agent",
    review: "review_agent",
    test: "test_agent",
  };
  const tMap: Record<Exclude<Stage, "retry">, string[]> = {
    planner: ["plan.create"],
    coder: ["repo.search"],
    search: ["repo.search", "context.merge"],
    review: ["diff.inspect"],
    test: ["test.run"],
  };
  return {
    agent: aMap[stage],
    parent: stage === "planner" ? "user_input" : "planner_agent",
    loop,
    tool_calls: tMap[stage],
    tokens: toks,
    input_tokens: Math.round(toks * 0.58),
    output_tokens: Math.round(toks * 0.36),
    cost_usd: +cost.toFixed(3),
    status: "running",
  };
}

// ─── Pipeline connectors ──────────────────────────────────────────────────────

function HEdge({ active }: { active: boolean }) {
  return (
    <div className="relative mx-0.5 flex h-[88px] w-5 shrink-0 items-center lg:w-6">
      {/* track line */}
      <div className="relative h-px w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
        <motion.div
          className="absolute top-0 h-full w-2/5 bg-gradient-to-r from-transparent via-indigo-500/85 to-transparent"
          animate={active ? { x: ["-100%", "280%"] } : { x: "-100%" }}
          transition={{ duration: 1.15, repeat: active ? Infinity : 0, ease: "linear" }}
        />
      </div>
      {/* arrow tip */}
      <svg
        className={`absolute right-0 ${active ? "text-indigo-500/75" : "text-slate-300/50 dark:text-white/15"}`}
        width="7"
        height="10"
        viewBox="0 0 7 10"
        fill="currentColor"
        aria-hidden
      >
        <path d="M0 0 L7 5 L0 10 Z" />
      </svg>
    </div>
  );
}

function VEdge({ active }: { active: boolean }) {
  return (
    <div className="flex h-7 justify-center">
      <div className="relative w-px overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
        <motion.div
          className="absolute left-0 h-1/2 w-full bg-gradient-to-b from-transparent via-indigo-500/80 to-transparent"
          animate={active ? { y: ["-100%", "200%"] } : { y: "-100%" }}
          transition={{ duration: 1.1, repeat: active ? Infinity : 0, ease: "linear" }}
        />
      </div>
    </div>
  );
}

// ─── User input ───────────────────────────────────────────────────────────────

function UserInputCard({ mounted }: { mounted: boolean }) {
  const full = "> Build auth flow with rate limiting, tests, and retries";
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!mounted) return;
    const id = window.setInterval(() => setN((x) => Math.min(full.length, x + 1)), 20);
    return () => window.clearInterval(id);
  }, [mounted]);

  return (
    <div className="card-hover-blue h-[124px] w-[156px] overflow-hidden rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] px-2.5 py-2 shadow-sm backdrop-blur-sm">
      <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.22em] text-[color:var(--muted)]">
        User Input
      </p>
      <div className="mt-2 flex items-start gap-2">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100/80 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
          <IcoUser />
        </span>
        <p className="h-[78px] overflow-hidden break-words font-mono text-[10px] leading-snug text-[color:var(--foreground)]">
          {full.slice(0, n)}
          <motion.span
            aria-hidden
            className="ml-0.5 inline-block h-3.5 w-[5px] bg-blue-500 align-middle dark:bg-sky-400"
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 0.88, repeat: Infinity }}
          />
        </p>
      </div>
    </div>
  );
}

// ─── Pipeline node (Planner / Test) ──────────────────────────────────────────

function PipelineNode({
  icon,
  title,
  subtitle,
  meta,
  loopLabel,
  state,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  meta: string;
  loopLabel?: string;
  state: NState;
}) {
  const ring =
    state === "active"
      ? "ring-2 ring-indigo-400/50 shadow-[0_0_14px_rgba(99,102,241,0.14)]"
      : state === "retrying"
        ? "ring-2 ring-amber-400/50"
        : state === "completed"
          ? "ring-1 ring-emerald-400/30"
          : "";
  const bg =
    state === "active"
      ? "bg-white dark:bg-[#0c101a]"
      : state === "retrying"
        ? "bg-amber-50/70 dark:bg-amber-950/30"
        : "bg-[color:var(--panel)]";
  const dot =
    state === "active"
      ? "bg-blue-500"
      : state === "retrying"
        ? "bg-amber-500"
        : state === "completed"
          ? "bg-emerald-500"
          : "bg-slate-300 dark:bg-slate-600";

  return (
    <motion.div
      animate={{ opacity: state === "idle" ? 0.52 : 1, scale: state === "active" ? 1.02 : 1 }}
      transition={{ duration: 0.3 }}
      className={`card-hover-blue flex h-[124px] w-[156px] items-start gap-2 overflow-hidden rounded-2xl border border-[color:var(--border)] px-2.5 py-2 shadow-sm ${bg} ${ring}`}
    >
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100/80 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-semibold leading-tight text-[color:var(--foreground)]">{title}</p>
        <p className="mt-0.5 text-[10px] text-[color:var(--muted)]">{subtitle}</p>
        {loopLabel && (
          <p className="mt-1 font-mono text-[9px] text-[color:var(--muted)]">{loopLabel}</p>
        )}
        <p className="mt-1 line-clamp-2 font-mono text-[9px] tabular-nums text-[color:var(--muted)]">{meta}</p>
        <div className="mt-2 flex items-center gap-1">
          <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
          <span
            className={`text-[9px] capitalize ${state === "retrying" ? "text-amber-600 dark:text-amber-400" : "text-[color:var(--muted)]"}`}
          >
            {state === "completed" ? "done" : state}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Execution Cluster 2D ────────────────────────────────────────────────────

/*
 * Fixed inner area: W × H pixels.
 * SVG viewBox matches exactly so edges connect to card positions.
 *
 * Node layout (SVG coords):
 *   Coder  center: (W/2,        CH/2)
 *   Search center: (CW/2,       H - CH/2)
 *   Review center: (W - CW/2,   H - CH/2)
 */
function ExecutionCluster2D({
  compact,
  states,
  stage,
  loop,
  cost,
  toks,
}: {
  compact?: boolean;
  states: Record<CId, NState>;
  stage: Stage;
  loop: number;
  cost: number;
  toks: number;
}) {
  const uid = useId().replace(/:/g, "");
  const isRetry = stage === "retry";

  const W = compact ? 250 : 266;
  const H = compact ? 210 : 216;
  const CW = compact ? 98 : 106;
  const CH = 84;

  // SVG anchor points (card edges, not centers)
  const cBot = { x: W / 2, y: CH + 2 };
  const sTop = { x: CW / 2, y: H - CH - 2 };
  const rTop = { x: W - CW / 2, y: H - CH - 2 };

  // Edge paths
  const dCS = `M${cBot.x - 3},${cBot.y} L${sTop.x + 5},${sTop.y}`;
  const dSC = `M${sTop.x + 7},${sTop.y} L${cBot.x + 3},${cBot.y}`;
  const dCR = `M${cBot.x + 3},${cBot.y} L${rTop.x - 5},${rTop.y}`;
  const dRC = `M${rTop.x},${rTop.y} Q${W + 22},${H / 2} ${cBot.x + 4},${cBot.y}`;

  // Midpoint of RC quadratic bezier (t=0.5) for "retries" label
  const rcLX = Math.round(0.25 * rTop.x + 0.5 * (W + 22) + 0.25 * (cBot.x + 4));
  const rcLY = Math.round(0.25 * rTop.y + 0.5 * (H / 2) + 0.25 * cBot.y) - 5;

  const eCS = stage === "search";
  const eSC = isRetry;
  const eCR = stage === "review";
  const eRC = stage === "review" || isRetry;

  return (
    <div
      className={`card-hover-blue rounded-2xl border border-dashed border-slate-300/80 pt-7 dark:border-white/12 ${compact ? "px-2 pb-2" : "px-3 pb-3"}`}
    >
      {/* Header */}
      <div className={`-mt-5 mb-2 flex items-center justify-between ${compact ? "px-0" : "px-0"}`}>
        <span className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.18em] text-[color:var(--muted)]">
          Execution Cluster
        </span>
        <span className="font-mono text-[8px] text-[color:var(--muted)]">multi-agent</span>
      </div>

      {/* Fixed-size inner area */}
      <div className="relative" style={{ width: W, height: H }}>
        {/* SVG edges overlay */}
        <svg
          className="pointer-events-none absolute inset-0 overflow-visible"
          viewBox={`0 0 ${W} ${H}`}
          width={W}
          height={H}
          aria-hidden
        >
          <defs>
            <marker
              id={`${uid}-ah`}
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <path d="M0,0.5 L0,6.5 L7,3.5 z" fill="#6366f1" fillOpacity="0.6" />
            </marker>
            <marker
              id={`${uid}-aha`}
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <path d="M0,0.5 L0,6.5 L7,3.5 z" fill="#6366f1" />
            </marker>
          </defs>

          {/* Coder → Search */}
          <ClusterEdge uid={uid} eid="cs" d={dCS} active={eCS} dur={1.3} markerActive />
          {/* Search → Coder */}
          <ClusterEdge uid={uid} eid="sc" d={dSC} active={eSC} dur={1.45} reverse />
          {/* Coder → Review */}
          <ClusterEdge uid={uid} eid="cr" d={dCR} active={eCR} dur={1.3} markerActive />
          {/* Review → Coder loop */}
          <ClusterEdge uid={uid} eid="rc" d={dRC} active={eRC} dur={2.5} reverse loop />
          {/* "retries" label on the RC loop */}
          {eRC && (
            <text
              x={rcLX}
              y={rcLY}
              fill="#f59e0b"
              fontSize="7.5"
              fontFamily="ui-monospace, monospace"
              fontWeight="500"
              textAnchor="middle"
            >
              retries
            </text>
          )}
        </svg>

        {/* Coder – top center */}
        <ClusterNode
          style={{ left: Math.floor(W / 2 - CW / 2), top: 0, width: CW }}
          icon={<IcoCode />}
          title="Coder Agent"
          subtitle="Writes code"
          detail={`loop: ${loop} · 2 calls · ${Math.round(toks * 0.68).toLocaleString()} in · ${Math.round(toks * 0.42).toLocaleString()} out · $${(cost * 0.34).toFixed(3)}`}
          state={states.coder}
        />
        {/* Search – bottom left */}
        <ClusterNode
          style={{ left: 0, bottom: 0, width: CW }}
          icon={<IcoSearch />}
          title="Search Agent"
          subtitle="Finds context"
          detail={`loop: ${Math.max(1, loop - 1)} · 1 call · ${Math.round(toks * 0.38).toLocaleString()} in · ${Math.round(toks * 0.22).toLocaleString()} out · $${(cost * 0.22).toFixed(3)}`}
          state={states.search}
        />
        {/* Review – bottom right */}
        <ClusterNode
          style={{ right: 0, bottom: 0, width: CW }}
          icon={<IcoShield />}
          title="Review Agent"
          subtitle="Reviews changes"
          detail={`loop: ${Math.max(1, loop - 1)} · 2 calls · ${Math.round(toks * 0.44).toLocaleString()} in · ${Math.round(toks * 0.28).toLocaleString()} out · $${(cost * 0.27).toFixed(3)}`}
          state={states.review}
        />
      </div>
    </div>
  );
}

// ─── Cluster edge (native SVG animate — TypeScript-safe) ─────────────────────

function ClusterEdge({
  uid,
  eid,
  d,
  active,
  dur,
  reverse,
  loop,
  markerActive,
}: {
  uid: string;
  eid: string;
  d: string;
  active: boolean;
  dur: number;
  reverse?: boolean;
  loop?: boolean;
  markerActive?: boolean;
}) {
  const gid = `${uid}-${eid}-g`;
  const markerId = active && markerActive ? `${uid}-aha` : `${uid}-ah`;
  const dashVals = reverse ? "0;-56;0" : "0;56;0";

  return (
    <g opacity={active ? 1 : 0.22}>
      {/* Invisible geometry path for animateMotion mpath */}
      <path id={gid} d={d} fill="none" stroke="none" />
      {/* Animated dashed stroke */}
      <path
        d={d}
        fill="none"
        stroke="#6366f1"
        strokeOpacity={active ? 0.72 : 0.25}
        strokeWidth={loop ? 1.3 : 1.05}
        strokeLinecap="round"
        strokeDasharray={loop ? "5 12" : "5 9"}
        markerEnd={`url(#${markerId})`}
      >
        <animate
          attributeName="stroke-dashoffset"
          values={dashVals}
          dur={`${dur}s`}
          repeatCount="indefinite"
        />
      </path>
      {/* Travelling particle */}
      <circle r="2.4" fill="#818cf8">
        <animateMotion
          dur={`${dur}s`}
          repeatCount="indefinite"
          keyPoints={reverse ? "1;0" : "0;1"}
          keyTimes="0;1"
          calcMode="linear"
        >
          <mpath href={`#${gid}`} />
        </animateMotion>
      </circle>
    </g>
  );
}

// ─── Cluster agent node ───────────────────────────────────────────────────────

function ClusterNode({
  style,
  icon,
  title,
  subtitle,
  detail,
  state,
}: {
  style: CSSProperties;
  icon: ReactNode;
  title: string;
  subtitle: string;
  detail: string;
  state: NState;
}) {
  const border =
    state === "active"
      ? "border-indigo-400/55 shadow-[0_0_12px_rgba(99,102,241,0.18)]"
      : state === "retrying"
        ? "border-amber-400/55 shadow-[0_0_10px_rgba(251,191,36,0.16)]"
        : state === "completed"
          ? "border-emerald-400/28"
          : "border-[color:var(--border)]";
  const bg =
    state === "active"
      ? "bg-white dark:bg-[#0c101a]"
      : state === "retrying"
        ? "bg-amber-50/60 dark:bg-amber-950/25"
        : "bg-[color:var(--panel)]";
  const dot =
    state === "active"
      ? "bg-blue-500"
      : state === "retrying"
        ? "bg-amber-500"
        : state === "completed"
          ? "bg-emerald-500"
          : "bg-slate-300 dark:bg-slate-600";

  return (
    <motion.div
      style={{ ...style, position: "absolute" }}
      animate={{
        opacity: state === "idle" ? 0.5 : 1,
        scale: state === "active" || state === "retrying" ? 1.04 : 1,
      }}
      transition={{ duration: 0.28 }}
      className={`card-hover-blue rounded-xl border px-2 py-2 backdrop-blur-sm ${border} ${bg}`}
    >
      <div className="flex items-center gap-1.5">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100/90 text-slate-600 dark:bg-white/10 dark:text-slate-300">
          {icon}
        </span>
        <p className="truncate text-[11px] font-semibold leading-tight text-[color:var(--foreground)]">
          {title}
        </p>
      </div>
      <p className="mt-0.5 text-[9.5px] text-[color:var(--muted)]">{subtitle}</p>
      <p className="mt-1 font-mono text-[8.5px] leading-snug tabular-nums text-[color:var(--muted)]">
        {detail}
      </p>
      <div className="mt-1.5 flex items-center gap-1">
        <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
        <span
          className={`text-[8.5px] capitalize ${state === "retrying" ? "text-amber-600 dark:text-amber-400" : "text-[color:var(--muted)]"}`}
        >
          {state === "completed" ? "done" : state}
        </span>
      </div>
    </motion.div>
  );
}

// ─── JSON execution stream ────────────────────────────────────────────────────

function JsonPanel({ payload }: { payload: Record<string, unknown> }) {
  const full = useMemo(() => JSON.stringify(payload, null, 2), [payload]);
  const [n, setN] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const len = full.length;
  const stepMs = Math.max(14, Math.floor(1800 / Math.max(1, len)));

  useEffect(() => {
    const step = Math.max(1, Math.ceil(len / 80));
    const id = window.setInterval(() => {
      setN((c) => {
        const next = Math.min(len, c + step);
        if (next >= len) window.clearInterval(id);
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(id);
  }, [full, len, stepMs]);

  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
  }, [n]);

  const done = n >= len;

  return (
    <div className="card-hover-blue flex h-[300px] flex-col overflow-hidden rounded-2xl border border-[color:var(--border)] bg-[#0d1117] dark:border-white/10">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2 font-mono text-[10px]">
        <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.7)]" />
        <span className="tracking-wide text-slate-200">EXECUTION STREAM (LIVE)</span>
      </div>

      <div ref={ref} className="flex-1 overflow-auto px-3 py-2.5">
        <AnimatePresence mode="wait">
          <motion.div
            key={full}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {done ? (
              <JsonSyntaxHighlight
                value={payload}
                className="!p-0 !text-[10px] !leading-relaxed"
              />
            ) : (
              <pre className="whitespace-pre-wrap break-all font-mono text-[10px] leading-relaxed text-[#f8f8f2]/95">
                <code>
                  {full.slice(0, n)}
                  <motion.span
                    aria-hidden
                    className="ml-px inline-block h-3 w-[5px] bg-emerald-400 align-middle"
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                  />
                </code>
              </pre>
            )}
          </motion.div>
        </AnimatePresence>
        <p className="mt-2 flex items-center gap-1 font-mono text-[9px] text-emerald-400/80">
          streaming…
          <motion.span
            className="ml-0.5 inline-block h-3 w-1.5 bg-emerald-400"
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          />
        </p>
      </div>
    </div>
  );
}

// ─── Metrics row ──────────────────────────────────────────────────────────────

function MetricsRow({
  tokens,
  loops,
  cost,
  steps,
}: {
  tokens: number;
  loops: number;
  cost: number;
  steps: number;
}) {
  const items = [
    { icon: <IcoStack />, value: tokens.toLocaleString(), label: "Tokens consumed", seed: 1 },
    { icon: <IcoLoop />, value: String(loops), label: "Loops & retries", seed: 2 },
    { icon: <IcoDollar />, value: `$${cost.toFixed(4)}`, label: "Total cost", seed: 3 },
    { icon: <IcoSteps />, value: String(steps), label: "Execution steps", seed: 4 },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="card-hover-blue flex items-center gap-3 rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] px-4 py-3 shadow-sm"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-500 dark:bg-blue-900/20 dark:text-blue-400">
            {item.icon}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[22px] font-semibold leading-none tabular-nums tracking-tight text-[color:var(--foreground)]">
              {item.value}
            </p>
            <p className="mt-1 text-[11px] text-[color:var(--muted)]">{item.label}</p>
          </div>
          <div className="ml-auto hidden lg:block">
            <Sparkline seed={item.seed} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Sparkline({ seed }: { seed: number }) {
  const bars = Array.from({ length: 8 }, (_, i) => 25 + ((seed * 17 + i * 13) % 52));
  return (
    <div className="flex h-7 items-end gap-px">
      {bars.map((h, i) => (
        <motion.div
          key={i}
          className="w-1 max-h-full rounded-[1px] bg-blue-400/40"
          animate={{ height: `${h}%` }}
          transition={{
            duration: 0.6,
            delay: i * 0.05,
            repeat: Infinity,
            repeatType: "reverse",
            repeatDelay: 1.5,
          }}
          style={{ height: `${h}%` }}
        />
      ))}
    </div>
  );
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function IcoUser() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 11a4 4 0 100-8 4 4 0 000 8zM4 20a8 8 0 0116 0"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IcoSpark() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IcoCode() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M8 9l-3 3 3 3M16 9l3 3-3 3M14 5l-4 14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IcoSearch() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="6" stroke="currentColor" strokeWidth="1.5" />
      <path d="M20 20l-4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function IcoShield() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IcoFlask() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M10 2h4M9 7l-4 12a2 2 0 002 2h10a2 2 0 002-2L15 7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IcoStack() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 4L4 8l8 4 8-4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IcoLoop() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M17 1l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3 11V9a4 4 0 014-4h14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 23l-4-4 4-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 13v2a4 4 0 01-4 4H3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IcoDollar() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 7v10M15 10H10.5a1.5 1.5 0 100 3H13a1.5 1.5 0 010 3h-5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IcoSteps() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 10l4 4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
