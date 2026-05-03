"use client";

import { motion } from "framer-motion";
import { useId } from "react";

/** Graphic inset vs canonical paths (center scale). Was 0.88; ~33% more edge clearance → ~0.70 */
const MARK_SCALE = 0.7;
/** Render ~8 / ~5 stroke weight after MARK_SCALE */
const STROKE_ARC = 8 / MARK_SCALE;
const STROKE_LINE = 5 / MARK_SCALE;

/** Matches Tailwind shadow-lg shadow-blue-500/30 */
const GLOW =
  "drop-shadow(0 10px 15px rgba(37, 99, 235, 0.12)) drop-shadow(0 4px 6px rgba(37, 99, 235, 0.12)) drop-shadow(0 0 18px rgba(59, 130, 246, 0.35))";

type CrosslinqMarkProps = {
  className?: string;
  size?: number;
  withWordmark?: boolean;
};

/** Mark: gradient tile + arc C + twin stems (canonical SVG geometry, viewBox 0 0 100 100). */
export function CrosslinqMark({
  className = "",
  size = 40,
  withWordmark = false,
}: CrosslinqMarkProps) {
  const gid = useId().replace(/:/g, "");
  const gradId = `clq-bg-${gid}`;

  return (
    <motion.div
      className={`inline-flex items-center gap-3 ${className}`}
      initial={{ opacity: 0.92 }}
      style={{ filter: GLOW }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible rounded-lg"
        aria-hidden
      >
        <title>Crosslinq</title>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#2563eb" />
            <stop offset="1" stopColor="#4f46e5" />
          </linearGradient>
        </defs>
        {/* rounded-lg proportion (~8px on 32px tile → rx ~25 at 100 units) */}
        <rect width="100" height="100" rx="25" fill={`url(#${gradId})`} />
        {/* Inset MARK_SCALE (~33% more padding vs prior 0.88); strokes pre-compensated */}
        <g transform={`translate(50 50) scale(${MARK_SCALE}) translate(-50 -50)`}>
          <path
            d="M 80.3 32.5 A 35 35 0 1 0 80.3 67.5"
            stroke="white"
            strokeWidth={STROKE_ARC}
            strokeLinecap="round"
          />
          <line
            x1="44.4"
            y1="15"
            x2="44.4"
            y2="85"
            stroke="white"
            strokeWidth={STROKE_LINE}
            strokeLinecap="round"
          />
          <line
            x1="55.6"
            y1="15"
            x2="55.6"
            y2="85"
            stroke="white"
            strokeWidth={STROKE_LINE}
            strokeLinecap="round"
          />
        </g>
      </svg>
      {withWordmark && (
        <span
          className="font-semibold tracking-tight text-[color:var(--foreground)]"
          style={{
            fontSize: Math.max(14, size * 0.42),
            fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
          }}
        >
          Crosslinq
        </span>
      )}
      <span className="sr-only">Crosslinq</span>
    </motion.div>
  );
}
