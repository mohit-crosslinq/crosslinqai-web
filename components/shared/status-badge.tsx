"use client";

import { cn } from "@/lib/utils";

const variants: Record<string, string> = {
  active: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  paused: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  suspended: "bg-red-500/10 text-red-400 border-red-500/20",
  blacklisted: "bg-red-500/10 text-red-400 border-red-500/20",
  available: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  blocked: "bg-red-500/10 text-red-400 border-red-500/20",
  allowed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  invited: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  completed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  failed: "bg-red-500/10 text-red-400 border-red-500/20",
  expired: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
  declined: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
  accepted: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const lower = status.toLowerCase();

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize",
        variants[lower] || "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
        className
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          lower === "active" || lower === "completed" || lower === "accepted"
            ? "bg-emerald-400"
            : lower === "paused" || lower === "pending"
              ? "bg-amber-400"
              : lower === "suspended" || lower === "failed" || lower === "blacklisted" || lower === "blocked"
                ? "bg-red-400"
          : lower === "invited"
            ? "bg-blue-400"
            : lower === "available" || lower === "allowed"
              ? "bg-emerald-400"
              : "bg-zinc-400"
        )}
      />
      {status}
    </span>
  );
}
