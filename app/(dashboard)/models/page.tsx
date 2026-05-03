"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiGetModels, apiGetBlacklist } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Shield } from "lucide-react";

type ProviderFilter = "all" | "openai" | "anthropic" | "google" | "meta";

const providers: { key: ProviderFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "openai", label: "OpenAI" },
  { key: "anthropic", label: "Anthropic" },
  { key: "google", label: "Google" },
  { key: "meta", label: "Meta" },
];

const providerDisplayNames: Record<string, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google",
  meta: "Meta",
};

function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl">
      <div className="h-5 w-28 bg-white/[0.04] rounded-md animate-pulse mb-2" />
      <div className="h-3 w-16 bg-white/[0.04] rounded-md animate-pulse mb-4" />
      <div className="flex flex-wrap gap-1.5 mb-4">
        <div className="h-4 w-20 bg-white/[0.04] rounded-full animate-pulse" />
        <div className="h-4 w-16 bg-white/[0.04] rounded-full animate-pulse" />
        <div className="h-4 w-24 bg-white/[0.04] rounded-full animate-pulse" />
      </div>
      <div className="h-3 w-40 bg-white/[0.04] rounded-md animate-pulse mb-3" />
      <div className="h-5 w-20 bg-white/[0.04] rounded-full animate-pulse" />
    </div>
  );
}

export default function ModelsPage() {
  const [filter, setFilter] = useState<ProviderFilter>("all");

  const { data: models, isLoading } = useQuery({
    queryKey: ["models"],
    queryFn: apiGetModels,
  });

  const { data: blacklistEntries } = useQuery({
    queryKey: ["blacklist"],
    queryFn: () => apiGetBlacklist(),
  });

  const blacklistedModelIds = new Set(
    (blacklistEntries ?? []).map((e) => e.model_id)
  );

  const filteredModels =
    models?.filter((m) => filter === "all" || m.provider === filter) ?? [];

  return (
    <div className="px-6 py-6">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-[var(--foreground)]">
          Model Catalog
        </h1>
        <p className="text-[12px] text-[var(--muted)] mt-0.5">
          Available AI models and their pricing
        </p>
      </div>

      <div className="flex items-center gap-2 mb-5">
        {providers.map((p) => (
          <button
            key={p.key}
            onClick={() => setFilter(p.key)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors",
              filter === p.key
                ? "bg-[var(--accent)]/15 text-[var(--accent)]"
                : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5"
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filteredModels.length === 0 ? (
        <EmptyState
          icon={Shield}
          title="No models found"
          description={
            filter !== "all"
              ? `No ${providerDisplayNames[filter]} models available.`
              : "No models configured."
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredModels.map((model) => {
            const isBlacklisted = blacklistedModelIds.has(model.id);

            return (
              <div
                key={model.id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 backdrop-blur-xl hover:border-[var(--accent)]/50 transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-bold text-[var(--foreground)]">
                      {model.name}
                    </h3>
                    <p className="text-xs text-[var(--muted)] uppercase tracking-wider mt-0.5">
                      {providerDisplayNames[model.provider] || model.provider}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-[var(--muted)] tabular-nums font-mono">
                    {model.context_window >= 1000
                      ? `${(model.context_window / 1000).toFixed(0)}K`
                      : model.context_window}{" "}
                    ctx
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {model.capabilities.map((cap) => (
                    <span
                      key={cap}
                      className="inline-flex rounded-full border border-[var(--border)] px-2 py-0.5 text-[11px] text-[var(--muted)]"
                    >
                      {cap}
                    </span>
                  ))}
                </div>

                <div className="mb-3">
                  <p className="text-[13px] text-[var(--foreground)] font-mono">
                    ${(model.input_cost_per_million / 100).toFixed(2)} / $
                    {(model.output_cost_per_million / 100).toFixed(2)}
                  </p>
                  <p className="text-[10px] text-[var(--muted)] mt-0.5">
                    per 1M tokens (input / output)
                  </p>
                </div>

                <StatusBadge
                  status={isBlacklisted ? "Blacklisted" : "Available"}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
