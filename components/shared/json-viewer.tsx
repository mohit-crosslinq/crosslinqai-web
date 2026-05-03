"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface JsonViewerProps {
  data: Record<string, unknown>;
  maxHeight?: string;
}

function syntaxHighlight(value: unknown, indent = 0): React.ReactNode {
  const pad = "  ".repeat(indent);

  if (value === null) {
    return <span className="text-purple-400">null</span>;
  }
  if (typeof value === "boolean") {
    return <span className="text-purple-400">{String(value)}</span>;
  }
  if (typeof value === "number") {
    return <span className="text-amber-400">{value}</span>;
  }
  if (typeof value === "string") {
    return <span className="text-emerald-400">&quot;{value}&quot;</span>;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-zinc-400">[]</span>;
    return (
      <>
        <span className="text-zinc-400">[</span>
        {"\n"}
        {value.map((item, i) => (
          <span key={i}>
            {pad}  {syntaxHighlight(item, indent + 1)}
            {i < value.length - 1 ? <span className="text-zinc-500">,</span> : null}
            {"\n"}
          </span>
        ))}
        {pad}
        <span className="text-zinc-400">]</span>
      </>
    );
  }
  if (typeof value === "object") {
    const keys = Object.keys(value as Record<string, unknown>);
    if (keys.length === 0) return <span className="text-zinc-400">{"{}"}</span>;
    return (
      <>
        <span className="text-zinc-400">{"{"}</span>
        {"\n"}
        {keys.map((key, i) => (
          <span key={key}>
            {pad}  <span className="text-blue-400">&quot;{key}&quot;</span>
            <span className="text-zinc-500">: </span>
            {syntaxHighlight((value as Record<string, unknown>)[key], indent + 1)}
            {i < keys.length - 1 ? <span className="text-zinc-500">,</span> : null}
            {"\n"}
          </span>
        ))}
        {pad}
        <span className="text-zinc-400">{"}"}</span>
      </>
    );
  }
  return <span>{String(value)}</span>;
}

export function JsonViewer({ data, maxHeight = "400px" }: JsonViewerProps) {
  const [expanded, setExpanded] = useState(false);
  const jsonString = JSON.stringify(data, null, 2);
  const isLong = jsonString.length > 1000;

  return (
    <div className="relative">
      <pre
        className={cn(
          "rounded-xl border border-[var(--border)] bg-[#0a0d14] p-4 text-[12px] font-mono text-zinc-300 leading-relaxed overflow-auto",
          !expanded && isLong && `max-h-[${maxHeight}]`
        )}
        style={!expanded && isLong ? { maxHeight } : undefined}
      >
        <code>{syntaxHighlight(data)}</code>
      </pre>
      {isLong && !expanded && (
        <div className="absolute bottom-0 left-0 right-0 flex justify-center pb-4 pt-8 bg-gradient-to-t from-[#0a0d14] to-transparent">
          <button
            onClick={() => setExpanded(true)}
            className="rounded-lg border border-[var(--border)] bg-[var(--panel)] px-3 py-1.5 text-[11px] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
          >
            Show more
          </button>
        </div>
      )}
      {expanded && isLong && (
        <div className="mt-2 flex justify-center">
          <button
            onClick={() => setExpanded(false)}
            className="rounded-lg border border-[var(--border)] bg-[var(--panel)] px-3 py-1.5 text-[11px] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
          >
            Collapse
          </button>
        </div>
      )}
    </div>
  );
}
