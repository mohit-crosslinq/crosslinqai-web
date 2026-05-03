import type { ReactNode } from "react";

/**
 * Monokai-ish JSON highlighting — keys, strings, numbers, booleans, punctuation.
 */
export function JsonSyntaxHighlight({
  value,
  className = "",
}: {
  value: unknown;
  className?: string;
}) {
  return (
    <pre
      className={`overflow-x-auto font-mono text-[11px] leading-relaxed text-[#f8f8f2] sm:text-[12px] ${className}`}
    >
      <code>{serialize(value, 0)}</code>
    </pre>
  );
}

function pad(depth: number) {
  return "  ".repeat(depth);
}

function serialize(value: unknown, depth: number): ReactNode {
  if (value === null) {
    return <span className="text-[#ae81ff]">null</span>;
  }

  const t = typeof value;

  if (t === "boolean") {
    return (
      <span className="text-[#ae81ff]">{value ? "true" : "false"}</span>
    );
  }

  if (t === "number") {
    return (
      <span className="text-[#ae81ff]">{String(value as number)}</span>
    );
  }

  if (t === "string") {
    return (
      <span className="text-[#e6db74]">&quot;{escapeHtml(String(value))}&quot;</span>
    );
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return <span className="text-[#888]">[]</span>;
    }
    return (
      <>
        {"[\n"}
        {value.map((item, i) => (
          <span key={i}>
            {pad(depth + 1)}
            {serialize(item, depth + 1)}
            {i < value.length - 1 ? <span className="text-[#888]">,</span> : null}
            {"\n"}
          </span>
        ))}
        {pad(depth)}
        <span className="text-[#888]">]</span>
      </>
    );
  }

  if (t === "object" && value !== null) {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) {
      return <span className="text-[#888]">{"{}"}</span>;
    }
    return (
      <>
        {"{\n"}
        {entries.map(([k, v], i) => (
          <span key={k}>
            {pad(depth + 1)}
            <span className="text-[#66d9ef]">&quot;{escapeHtml(String(k))}&quot;</span>
            <span className="text-[#888]">: </span>
            {serialize(v, depth + 1)}
            {i < entries.length - 1 ? <span className="text-[#888]">,</span> : null}
            {"\n"}
          </span>
        ))}
        {pad(depth)}
        <span className="text-[#888]">{"}"}</span>
      </>
    );
  }

  return null;
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
