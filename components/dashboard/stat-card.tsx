"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  change?: number;
  icon?: LucideIcon;
  variant?: "default" | "warning" | "danger";
}

function useCountUp(targetValue: string) {
  const [display, setDisplay] = useState(targetValue);
  const frameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const numericStr = targetValue.replace(/[^0-9.]/g, "");
    const target = parseFloat(numericStr);
    if (isNaN(target)) return;

    const prefix = targetValue.match(/^[^\d]*/)?.[0] || "";
    const suffix = targetValue.match(/[^\d]*$/)?.[0] || "";
    const duration = 600;

    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);

      const formatted = current.toLocaleString("en-US", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      });
      setDisplay(`${prefix}${formatted}${suffix}`);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };

    startTimeRef.current = null;
    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [targetValue]);

  return display;
}

export function StatCard({
  label,
  value,
  change,
  icon: Icon,
  variant = "default",
}: StatCardProps) {
  const displayValue = useCountUp(value);

  const variantStyles = {
    default: "text-[var(--accent)]",
    warning: "text-amber-500",
    danger: "text-red-500",
  };

  const variantBg = {
    default: "bg-[var(--accent)]/10",
    warning: "bg-amber-500/10",
    danger: "bg-red-500/10",
  };

  const changeIsPositive = change !== undefined && change >= 0;
  const changeColor = changeIsPositive
    ? "text-emerald-500"
    : "text-red-500";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={cn(
        "rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl",
        "flex flex-col gap-1.5"
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-medium text-[var(--muted)] uppercase tracking-wide">
          {label}
        </span>
        {Icon && (
          <div className={cn("flex h-7 w-7 items-center justify-center rounded-lg", variantBg[variant])}>
            <Icon size={15} className={variantStyles[variant]} />
          </div>
        )}
      </div>

      <span className="text-[24px] font-bold tracking-tight text-[var(--foreground)] font-mono">
        {displayValue}
      </span>

      {change !== undefined && (
        <div className="flex items-center gap-1">
          {changeIsPositive ? (
            <TrendingUp size={13} className={changeColor} />
          ) : (
            <TrendingDown size={13} className={changeColor} />
          )}
          <span className={cn("text-[12px] font-medium", changeColor)}>
            {changeIsPositive ? "+" : ""}{change}%
          </span>
          <span className="text-[11px] text-[var(--muted)]">vs last period</span>
        </div>
      )}
    </motion.div>
  );
}
