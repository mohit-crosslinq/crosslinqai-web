"use client";

import { cn } from "@/lib/utils";
import { Calendar } from "lucide-react";

const FILTERS = [
  { label: "24h", value: "last_24h" },
  { label: "7d", value: "last_7d" },
  { label: "30d", value: "last_30d" },
  { label: "90d", value: "last_90d" },
  { label: "This Month", value: "this_month" },
  { label: "Custom", value: "custom" },
] as const;

interface TimeFilterProps {
  value: string;
  onChange: (value: string) => void;
}

export function TimeFilter({ value, onChange }: TimeFilterProps) {
  return (
    <div className="flex items-center gap-1.5">
      {FILTERS.map(({ label, value: filterValue }) => (
        <button
          key={filterValue}
          onClick={() => onChange(filterValue)}
          className={cn(
            "rounded-lg px-3 py-1.5 text-[12px] font-medium transition-all duration-150",
            value === filterValue
              ? "bg-[var(--accent)]/15 text-[var(--accent)]"
              : "text-[var(--muted)] hover:bg-white/5 hover:text-[var(--foreground)]"
          )}
        >
          {filterValue === "custom" ? (
            <span className="flex items-center gap-1">
              <Calendar size={11} />
              {label}
            </span>
          ) : (
            label
          )}
        </button>
      ))}
    </div>
  );
}
