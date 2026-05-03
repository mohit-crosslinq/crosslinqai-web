"use client";

import { useState, useCallback } from "react";
import { Eye, EyeOff, Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface KeyRevealerProps {
  value: string;
  prefix?: string;
  className?: string;
}

export function KeyRevealer({ value, prefix, className }: KeyRevealerProps) {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [value]);

  return (
    <div className={cn("space-y-1.5", className)}>
      <div
        onClick={() => setRevealed(!revealed)}
        className={cn(
          "rounded-xl border border-[var(--border)] bg-black/20 px-4 py-2.5 font-mono text-[12px] cursor-pointer transition-colors hover:border-[var(--accent)]/50 select-all",
          "flex items-center justify-between gap-2"
        )}
      >
        <span className="text-[var(--foreground)] truncate">
          {revealed ? value : `${prefix ? prefix + "•" : ""}${"••••••••••••••••••••••••••••"}`}
        </span>
        <span className="shrink-0 text-[var(--muted)]">
          {revealed ? <EyeOff size={14} /> : <Eye size={14} />}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleCopy();
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1 text-[11px] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition"
        >
          {copied ? <Check size={11} /> : <Copy size={11} />}
          {copied ? "Copied!" : "Copy"}
        </button>
        {!revealed && (
          <span className="text-[11px] text-[var(--muted)]">Click to reveal</span>
        )}
      </div>
    </div>
  );
}
