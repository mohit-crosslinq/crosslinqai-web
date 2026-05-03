"use client";

import { cn } from "@/lib/utils";
import { Building2, Layers, Users, User } from "lucide-react";
import type { ScopeType } from "@/lib/types";

const scopeStyles: Record<ScopeType, { icon: React.ElementType; bg: string; text: string }> = {
  firm: { icon: Building2, bg: "bg-violet-500/10", text: "text-violet-400" },
  org_unit: { icon: Layers, bg: "bg-blue-500/10", text: "text-blue-400" },
  team: { icon: Users, bg: "bg-emerald-500/10", text: "text-emerald-400" },
  individual: { icon: User, bg: "bg-amber-500/10", text: "text-amber-400" },
};

const scopeLabels: Record<ScopeType, string> = {
  firm: "Firm",
  org_unit: "Org Unit",
  team: "Team",
  individual: "Individual",
};

interface ScopeBadgeProps {
  type: ScopeType;
  name: string;
  className?: string;
}

export function ScopeBadge({ type, name, className }: ScopeBadgeProps) {
  const style = scopeStyles[type] || scopeStyles.individual;
  const Icon = style.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-2.5 py-0.5 text-[11px] font-medium",
        style.bg,
        style.text,
        className
      )}
    >
      <Icon size={10} />
      <span className="text-[var(--muted)]">{scopeLabels[type]}</span>
      <span className={style.text}>{name}</span>
    </span>
  );
}
