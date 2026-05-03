"use client";

import { motion } from "framer-motion";

type AgentGraphProps = {
  elapsedMs: number;
};

const edge = "rgba(148,163,184,0.35)";
const edgeActive = "rgba(59,130,246,0.65)";

export function AgentGraph({ elapsedMs }: AgentGraphProps) {
  const t = elapsedMs;
  const u = Math.min(1, t / 1200);
  const showPlanner = t > 400;
  const showCoder = t > 900;
  const showTestBranch = t > 3800 && Math.floor(t / 5200) % 2 === 0;
  const showReview = t > 1600;
  const loopIntensity = Math.min(1, (t - 2000) / 3500);

  const tok = (base: number) =>
    Math.floor(base + loopIntensity * 120 + (t / 400) % 40);

  return (
    <div className="relative flex h-[min(52vh,420px)] w-full min-h-[280px] items-stretch justify-center font-mono text-[11px]">
      <svg
        className="h-full w-full max-w-[520px]"
        viewBox="0 0 420 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        <defs>
          <marker
            id="arrowhead"
            markerWidth="6"
            markerHeight="6"
            refX="5"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L6,3 L0,6 Z" fill={edgeActive} opacity={0.85} />
          </marker>
          <marker
            id="arrowhead-soft"
            markerWidth="5"
            markerHeight="5"
            refX="4"
            refY="2.5"
            orient="auto"
          >
            <path d="M0,0 L5,2.5 L0,5 Z" fill={edge} opacity={0.7} />
          </marker>
        </defs>

        {/* edges */}
        <motion.line
          x1="210"
          y1="42"
          x2="210"
          y2="78"
          stroke={edgeActive}
          strokeWidth="2"
          markerEnd="url(#arrowhead)"
          initial={{ opacity: 0 }}
          animate={{ opacity: u }}
          transition={{ duration: 0.8 }}
        />

        {showPlanner ? (
          <>
            <motion.line
              x1="210"
              y1="104"
              x2="148"
              y2="158"
              stroke={loopIntensity > 0.4 ? edgeActive : edge}
              strokeWidth="2"
              markerEnd="url(#arrowhead-soft)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            />
            {showTestBranch ? (
              <motion.line
                x1="210"
                y1="104"
                x2="278"
                y2="158"
                stroke={edgeActive}
                strokeWidth="1.5"
                strokeDasharray="4 4"
                markerEnd="url(#arrowhead-soft)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              />
            ) : null}
          </>
        ) : null}

        {showCoder && showReview ? (
          <motion.line
            x1="148"
            y1="184"
            x2="200"
            y2="232"
            stroke={edgeActive}
            strokeWidth="2"
            markerEnd="url(#arrowhead-soft)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />
        ) : null}

        {showTestBranch && showReview ? (
          <motion.line
            x1="278"
            y1="184"
            x2="220"
            y2="232"
            stroke={edge}
            strokeWidth="1.5"
            markerEnd="url(#arrowhead-soft)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />
        ) : null}

        {/* loop: reviewer -> coder (left arc) */}
        {showReview && showCoder ? (
          <motion.path
            d="M 190 238 C 110 238, 88 175, 130 158"
            stroke={edgeActive}
            strokeWidth="2"
            fill="none"
            strokeDasharray="6 10"
            markerEnd="url(#arrowhead)"
            animate={{
              strokeDashoffset: [0, -32],
              opacity: 0.55 + loopIntensity * 0.4,
            }}
            transition={{
              strokeDashoffset: {
                repeat: Infinity,
                duration: 1.8,
                ease: "linear",
              },
              opacity: { duration: 0.4 },
            }}
          />
        ) : null}

        {/* nodes */}
        <Node
          cx={210}
          cy={28}
          label="user_prompt"
          show
          accent={false}
          delay={0}
        />
        <Node
          cx={210}
          cy={92}
          label="planner_agent"
          show={showPlanner}
          accent
          delay={0.05}
        />
        <Node
          cx={148}
          cy={172}
          label="coder_agent"
          show={showCoder}
          accent
          delay={0.08}
          glow={loopIntensity > 0.35}
        />
        <Node
          cx={278}
          cy={172}
          label="test_agent"
          show={showTestBranch}
          accent={false}
          delay={0}
          muted
        />
        <Node
          cx={210}
          cy={246}
          label="review_agent"
          show={showReview}
          accent
          delay={0.1}
          glow={loopIntensity > 0.5}
        />
      </svg>

      {/* floating tool hints */}
      {showCoder ? (
        <motion.div
          className="pointer-events-none absolute left-[8%] top-[56%] rounded border border-[color:var(--border)] bg-[color:var(--panel)] px-1.5 py-0.5 font-mono text-[10px] text-[color:var(--muted)] shadow-sm"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 0.85, y: 0 }}
        >
          repo.search() · test.run()
        </motion.div>
      ) : null}

      {showReview ? (
        <motion.div
          className="pointer-events-none absolute right-[6%] bottom-[28%] font-mono text-[9px] text-[color:var(--muted)]/80"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
        >
          in {tok(900)} tok · ${(0.002 + loopIntensity * 0.006).toFixed(4)}
        </motion.div>
      ) : null}
    </div>
  );
}

function Node({
  cx,
  cy,
  label,
  show,
  accent,
  delay,
  muted,
  glow,
}: {
  cx: number;
  cy: number;
  label: string;
  show: boolean;
  accent?: boolean;
  delay: number;
  muted?: boolean;
  glow?: boolean;
}) {
  if (!show) return null;
  return (
    <g>
      <motion.rect
        x={cx - 68}
        y={cy - 16}
        width="136"
        height="32"
        rx="8"
        style={{ fill: "var(--panel)" }}
        stroke={
          glow
            ? "rgba(59,130,246,0.85)"
            : accent
              ? "rgba(59,130,246,0.45)"
              : "var(--border)"
        }
        strokeWidth={glow ? 1.5 : 1}
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{
          opacity: muted ? 0.55 : 1,
          scale: 1,
          filter: glow
            ? "drop-shadow(0 0 10px rgba(59,130,246,0.45))"
            : "none",
        }}
        transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.text
        x={cx}
        y={cy + 5}
        textAnchor="middle"
        style={{
          fill: "var(--foreground)",
          fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
        }}
        fontSize="11"
        initial={{ opacity: 0 }}
        animate={{ opacity: muted ? 0.6 : 0.95 }}
        transition={{ duration: 0.35, delay: delay + 0.08 }}
      >
        {label}
      </motion.text>
    </g>
  );
}
