"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Code2, Command, Laptop, TerminalSquare } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";

const PHASES = ["baseline", "control", "provider"] as const;
type Phase = (typeof PHASES)[number];

const SNIPPETS: Record<Phase, { title: string; lines: string[] }> = {
  baseline: {
    title: "today.py",
    lines: [
      "client = OpenAI()",
      "",
      "response = client.chat.completions.create(",
      '  model=\"gpt-4o\",',
      '  messages=[{\"role\": \"user\", \"content\": \"Fix this bug\"}]',
      ")",
    ],
  },
  control: {
    title: "control_layer.py",
    lines: [
      "client = OpenAI(",
      '  api_key=\"crosslinq_key\",',
      '  default_headers={\"X-Agent-Id\": \"code-agent\"}',
      ")",
      "",
      "response = client.chat.completions.create(",
      '  model=\"auto\",',
      '  messages=[{\"role\": \"user\", \"content\": \"Fix this bug\"}],',
      "  extra_body={",
      '    \"budget\": {\"max_usd\": 0.02},',
      '    \"router\": {\"strategy\": \"cost-first\"},',
      '    \"compress\": True',
      "  }",
      ")",
    ],
  },
  provider: {
    title: "model_provider.py",
    lines: [
      "client = OpenAI(",
      '  base_url=\"https://api.crosslinq.ai/v1\",',
      '  api_key=\"crosslinq_key\"',
      ")",
      "",
      "response = client.chat.completions.create(",
      '  model=\"auto-coder\",',
      '  messages=[{\"role\": \"user\", \"content\": \"Fix this bug\"}]',
      ")",
    ],
  },
};

const SDK_ITEMS = [
  { id: "crewai", name: "CrewAI", desc: "Crosslinq wrapper with model, agent_id, budget." },
  { id: "langgraph", name: "LangGraph", desc: "Crosslinq with routing=\"cost\"." },
  { id: "pydantic", name: "PydanticAI", desc: "Agent using Crosslinq model." },
  { id: "api", name: "Direct API", desc: "POST /v1/chat/completions + agent_id + budget." },
] as const;

export function FoldIntegration() {
  const [phase, setPhase] = useState<Phase>("baseline");
  const [sdk, setSdk] = useState<(typeof SDK_ITEMS)[number]["id"]>("crewai");

  useEffect(() => {
    const id = window.setInterval(() => {
      setPhase((p) => (p === "baseline" ? "control" : p === "control" ? "provider" : "baseline"));
    }, 2600);
    return () => window.clearInterval(id);
  }, []);

  const activeSnippet = useMemo(() => SNIPPETS[phase], [phase]);

  return (
    <section className="mt-24 border-t border-[color:var(--border)]/60 pt-16">
      <div className="mx-auto max-w-5xl text-center">
        <h2 className="text-[clamp(1.3rem,2.8vw,2rem)] font-semibold tracking-tight text-[color:var(--foreground)]">
          Same API. Now with control.
        </h2>
        <p className="mt-3 text-[15px] text-[color:var(--foreground)]/88 sm:text-[16px]">
          Start with one call. Scale to full control.
        </p>
      </div>

      <div className="mx-auto mt-8 max-w-6xl rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] px-4 py-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {PHASES.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPhase(p)}
              className={`rounded-full px-3 py-1 font-mono text-[10px] tracking-[0.14em] ${
                p === phase
                  ? "bg-indigo-500/18 text-indigo-700 dark:bg-indigo-400/20 dark:text-indigo-200"
                  : "text-[color:var(--foreground)]/72 hover:text-[color:var(--foreground)]"
              }`}
            >
              {p.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          <CodePanel title={SNIPPETS.baseline.title} lines={SNIPPETS.baseline.lines} />
          <AnimatePresence mode="wait">
            <motion.div
              key={phase}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <CodePanel title={activeSnippet.title} lines={activeSnippet.lines} highlight />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-4 text-center text-[15px] text-[color:var(--foreground)]">
          Two ways to start:
          <br />
          Add control to your existing stack
          <br />
          Or switch to a model that does it for you
        </div>
        <p className="mt-2 text-center font-mono text-[12px]">
          <span className="bg-gradient-to-r from-[#4f6cf7] to-[#7c82ff] bg-clip-text text-transparent">
          Start as a wrapper. Scale into the system.
          </span>
        </p>
      </div>

      <div className="mx-auto mt-6 max-w-5xl">
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {[
            "Model automatically selected (cost / quality)",
            "Context compressed before execution",
            "Budget enforced per request",
            "Execution traced and attributed",
            "Context stored and reused",
          ].map((x) => (
            <li key={x} className="card-hover-blue rounded-lg border border-[color:var(--border)] bg-[color:var(--panel)] px-3 py-2 text-[13px] text-[color:var(--foreground)]">
              {x}
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto mt-8 max-w-5xl rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] px-4 py-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--muted)]">
          Where this lives
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[13px] text-[color:var(--foreground)]">
          <ChipWithIcon icon={<Command className="h-3.5 w-3.5" />} label="Cursor" />
          <ChipWithIcon icon={<TerminalSquare className="h-3.5 w-3.5" />} label="Claude Code" />
          <ChipWithIcon icon={<Code2 className="h-3.5 w-3.5" />} label="OpenCode" />
          <ChipWithIcon icon={<Laptop className="h-3.5 w-3.5" />} label="Visual Studio Code" />
        </div>
      </div>

      {/* SDKs panel */}
      <h3 className="mt-10 text-center text-[clamp(1.25rem,2.5vw,2rem)] font-semibold text-[color:var(--foreground)]">
        Start in minutes. Not weeks.
      </h3>
      <div className="mx-auto mt-10 max-w-6xl rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel)] p-4 dark:bg-[#050b16]">
        <div className="grid gap-3 md:grid-cols-[240px_1fr]">
          <div className="space-y-2">
            {SDK_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSdk(item.id)}
                className={`card-hover-blue w-full rounded-xl border px-3 py-2 text-left ${
                  sdk === item.id
                    ? "border-indigo-400/55 bg-indigo-500/18"
                    : "border-[color:var(--border)] bg-black/[0.02] dark:border-white/12 dark:bg-white/[0.03]"
                }`}
              >
                <p className="font-semibold text-[color:var(--foreground)] dark:text-slate-100">{item.name}</p>
                <p className="mt-0.5 text-[12px] text-[color:var(--foreground)]/75 dark:text-slate-300">{item.desc}</p>
              </button>
            ))}
          </div>
          <div className="rounded-xl border border-[color:var(--border)] bg-[#f8fbff] dark:border-white/12 dark:bg-[#081122]">
            <CodePanel
              title="snippet.py"
              lines={[
                "from crosslinq import CrosslinqChatOpenAI",
                "",
                "llm = CrosslinqChatOpenAI(",
                '    model=\"gpt-4o-mini\",',
                '    agent_id=\"support-bot\",',
                "    stream_cutoff_budget_usd=0.0003,",
                "    enforce_budget=True,",
                ")",
              ]}
              language="python"
            />
          </div>
        </div>
      </div>

      <p className="mt-8 text-center text-[16px] font-semibold text-[color:var(--foreground)]">
        Try it with one request.
        <br />
        Expand when it matters.
      </p>
    </section>
  );
}

function CodePanel({
  title,
  lines,
  highlight,
  language = "python",
}: {
  title: string;
  lines: string[];
  highlight?: boolean;
  language?: "python" | "json" | "js" | "java";
}) {
  return (
    <div className="h-[264px] rounded-xl border border-[color:var(--border)] bg-[#f8fbff] dark:border-white/12 dark:bg-[#07101f]">
      <div className="flex items-center gap-2 border-b border-[color:var(--border)] px-3 py-2 font-mono text-[11px] text-slate-500 dark:border-white/10 dark:text-slate-400">
        <TrafficLights />
        <span>{title}</span>
      </div>
      <pre className="h-[calc(264px-37px)] overflow-auto px-3 py-3 font-mono text-[13px] leading-relaxed text-slate-800 dark:text-slate-200">
        {lines.map((line, idx) => {
          const isHot =
            highlight &&
            (line.includes('model="auto"') ||
              line.includes('model="auto-coder"') ||
              line.includes("base_url=") ||
              line.includes("default_headers") ||
              line.includes("extra_body"));
          const tokens = colorizeCode(line, language);
          return (
            <div key={`${idx}-${line}`} className={isHot ? "text-cyan-300" : ""}>
              {line ? tokens : " "}
            </div>
          );
        })}
      </pre>
    </div>
  );
}

function TrafficLights() {
  return (
    <span className="inline-flex items-center gap-1" aria-hidden>
      <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
    </span>
  );
}

function colorizeCode(line: string, language: "python" | "json" | "js" | "java") {
  if (!line.trim()) return line;

  const keywordRegex =
    language === "python"
      ? /\b(from|import|True|False|None)\b/g
      : language === "json"
        ? /\b(true|false|null)\b/g
        : /\b(const|let|var|function|new|return|public|class|static|final)\b/g;

  const parts: ReactNode[] = [];
  let idx = 0;
  const stringRegex = /"[^"]*"/g;
  const matches = [...line.matchAll(stringRegex)];
  if (matches.length === 0) {
    return line.replace(keywordRegex, (m) => `@@KW@@${m}@@END@@`).split(/(@@KW@@|@@END@@)/).map((seg, i, arr) => {
      if (seg === "@@KW@@" || seg === "@@END@@") return null;
      const isKw = i > 0 && arr[i - 1] === "@@KW@@";
      return isKw ? (
        <span key={`k-${i}`} className="text-[#c792ea]">
          {seg}
        </span>
      ) : (
        <span key={`t-${i}`}>{seg}</span>
      );
    });
  }

  for (const m of matches) {
    const start = m.index ?? 0;
    const before = line.slice(idx, start);
    if (before) {
      parts.push(
        <span key={`t-${idx}`}>
          {before.replace(keywordRegex, (x) => `\u0000${x}\u0000`).split("\u0000").map((seg, i) =>
            i % 2 === 1 ? (
              <span key={`kw-${idx}-${i}`} className="text-[#c792ea]">
                {seg}
              </span>
            ) : (
              seg
            ),
          )}
        </span>,
      );
    }
    parts.push(
      <span key={`s-${idx}`} className="text-[#ecc48d]">
        {m[0]}
      </span>,
    );
    idx = start + m[0].length;
  }
  const tail = line.slice(idx);
  if (tail) {
    parts.push(
      <span key={`tail-${idx}`}>
        {tail.replace(keywordRegex, (x) => `\u0000${x}\u0000`).split("\u0000").map((seg, i) =>
          i % 2 === 1 ? (
            <span key={`kw-tail-${idx}-${i}`} className="text-[#c792ea]">
              {seg}
            </span>
          ) : (
            seg
          ),
        )}
      </span>,
    );
  }
  return parts;
}

function ChipWithIcon({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <span className="card-hover-blue inline-flex items-center gap-1 rounded-full border border-[color:var(--border)] px-3 py-1 text-[13px] text-[color:var(--foreground)]">
      {icon}
      {label}
    </span>
  );
}
