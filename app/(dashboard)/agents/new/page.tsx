"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiGetModels, apiGetBlacklist, apiCreateAgent } from "@/lib/api-client";
import { useScopeStore } from "@/stores/scope-store";
import { useUIStore } from "@/stores/ui-store";
import { formatCurrency, cn } from "@/lib/utils";
import { KeyRevealer } from "@/components/shared/key-revealer";
import {
  Bot,
  ChevronRight,
  Check,
  ArrowLeft,
  ArrowRight,
  X,
  Copy,
  Eye,
  EyeOff,
} from "lucide-react";
import type { AgentCreatePayload, Model, ScopeType } from "@/lib/types";

const STEPS = [
  { key: "basics", label: "Basics" },
  { key: "models", label: "Models" },
  { key: "budget", label: "Budget" },
  { key: "review", label: "Review" },
] as const;

type StepKey = (typeof STEPS)[number]["key"];

const scopeLabel: Record<ScopeType, string> = {
  firm: "Firm",
  org_unit: "Org Unit",
  team: "Team",
  individual: "Individual",
};

function StepIndicator({
  currentStep,
  completedSteps,
}: {
  currentStep: StepKey;
  completedSteps: StepKey[];
}) {
  const currentIndex = STEPS.findIndex((s) => s.key === currentStep);

  return (
    <div className="flex items-center gap-0">
      {STEPS.map((step, i) => {
        const isCompleted = completedSteps.includes(step.key);
        const isActive = step.key === currentStep;
        const isPast = STEPS.findIndex((s) => s.key === step.key) < currentIndex;

        return (
          <div key={step.key} className="flex items-center">
            {i > 0 && (
              <div
                className={cn(
                  "h-[2px] w-8 transition-colors",
                  isPast || isCompleted ? "bg-emerald-500" : "bg-[var(--border)]"
                )}
              />
            )}
            <div className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-semibold transition-all",
                  isCompleted
                    ? "bg-emerald-500 text-white"
                    : isActive
                      ? "bg-[var(--accent)] text-white"
                      : "border border-[var(--border)] text-[var(--muted)]"
                )}
              >
                {isCompleted ? <Check size={14} /> : i + 1}
              </div>
              <span
                className={cn(
                  "text-[10px] whitespace-nowrap transition-colors",
                  isActive
                    ? "text-[var(--foreground)] font-medium"
                    : "text-[var(--muted)]"
                )}
              >
                {step.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function NewAgentPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const addToast = useUIStore((s) => s.addToast);
  const activeScope = useScopeStore((s) => s.activeScope);

  const [currentStep, setCurrentStep] = useState<StepKey>("basics");
  const [completedSteps, setCompletedSteps] = useState<StepKey[]>([]);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    modelMode: "allow_all" as "allow_all" | "whitelist",
    whitelist: [] as string[],
    agentBlacklist: [] as string[],
    budgetSource: "inherit" as "inherit" | "specific",
    budgetAmount: 500000,
    alertThreshold: 80,
  });

  const [apiKeyInfo, setApiKeyInfo] = useState<{
    api_key: string;
    prefix: string;
  } | null>(null);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [keyRevealed, setKeyRevealed] = useState(false);
  const [keyCopied, setKeyCopied] = useState(false);

  const { data: models } = useQuery({
    queryKey: ["models"],
    queryFn: () => apiGetModels(),
  });

  const { data: blacklist } = useQuery({
    queryKey: ["blacklist", activeScope?.type, activeScope?.id],
    queryFn: () =>
      apiGetBlacklist({
        entity_type: activeScope?.type as string,
        entity_id: activeScope?.id,
      }),
  });

  const inheritedBlacklist =
    blacklist?.map((b) => {
      const model = models?.find((m) => m.id === b.model_id);
      return { id: b.model_id, name: model?.name ?? b.model_id, reason: b.reason };
    }) ?? [];

  const scopeType: ScopeType = activeScope?.type ?? "firm";
  const scopeId = activeScope?.id ?? "";

  const autoSlug = (name: string) =>
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const updateField = <K extends keyof typeof formData>(
    key: K,
    value: (typeof formData)[K]
  ) => {
    setFormData((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "name") {
        next.slug = autoSlug(value as string);
      }
      return next;
    });
  };

  const canNext = useMemo(() => {
    switch (currentStep) {
      case "basics":
        return formData.name.trim().length > 0;
      case "models":
        return true;
      case "budget":
        return formData.budgetSource === "inherit" || formData.budgetAmount > 0;
      case "review":
        return false;
      default:
        return false;
    }
  }, [currentStep, formData]);

  const goNext = () => {
    const idx = STEPS.findIndex((s) => s.key === currentStep);
    if (idx < STEPS.length - 1 && canNext) {
      setCompletedSteps((prev) =>
        prev.includes(currentStep) ? prev : [...prev, currentStep]
      );
      setCurrentStep(STEPS[idx + 1].key);
    }
  };

  const goBack = () => {
    const idx = STEPS.findIndex((s) => s.key === currentStep);
    if (idx > 0) {
      setCurrentStep(STEPS[idx - 1].key);
    }
  };

  const createMutation = useMutation({
    mutationFn: (data: AgentCreatePayload) => apiCreateAgent(data),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["agents"] });
      setApiKeyInfo({
        api_key: result.api_key,
        prefix: result.agent.api_key_prefix,
      });
      setShowApiKeyModal(true);
    },
    onError: () => {
      addToast("error", "Failed to create agent");
    },
  });

  const handleCreate = () => {
    const payload: AgentCreatePayload = {
      name: formData.name,
      slug: formData.slug,
      description: formData.description,
      scope_type: scopeType,
      scope_id: scopeId,
      model_mode: formData.modelMode,
      model_whitelist:
        formData.modelMode === "whitelist" ? formData.whitelist : undefined,
      model_blacklist: formData.agentBlacklist,
      budget_limit_cents:
        formData.budgetSource === "specific" ? formData.budgetAmount : 0,
      budget_period: "monthly",
      budget_alert_pct: formData.alertThreshold,
    };
    createMutation.mutate(payload);
  };

  const handleKeyCopy = async () => {
    if (!apiKeyInfo) return;
    try {
      await navigator.clipboard.writeText(apiKeyInfo.api_key);
      setKeyCopied(true);
      setTimeout(() => setKeyCopied(false), 2000);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = apiKeyInfo.api_key;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setKeyCopied(true);
      setTimeout(() => setKeyCopied(false), 2000);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--panel)] px-4 py-2.5 text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none";
  const labelClass = "block text-[12px] font-medium text-[var(--muted)] mb-1.5";

  const estimatedTokensPerCall = 1500;
  const avgModelCostPerMillion =
    models && models.length > 0
      ? models.reduce((sum, m) => sum + (m.input_cost_per_million + m.output_cost_per_million) / 2, 0) / models.length
      : 1000;
  const dailyCallEstimate = 100;
  const projectedDailyCost =
    (dailyCallEstimate * estimatedTokensPerCall * avgModelCostPerMillion) / 1_000_000;
  const projectedMonthlyCost = Math.round(projectedDailyCost * 30 * 100);

  return (
    <div className="px-6 py-6 max-w-2xl">
      <div className="flex items-center gap-1.5 text-[12px] text-[var(--muted)] mb-6">
        <Link
          href="/agents"
          className="hover:text-[var(--foreground)] transition-colors"
        >
          Agents
        </Link>
        <ChevronRight size={12} />
        <span className="text-[var(--foreground)] font-medium">New</span>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--panel)]">
          <Bot size={18} className="text-[var(--muted)]" />
        </div>
        <h1 className="text-xl font-semibold text-[var(--foreground)]">
          Create Agent
        </h1>
      </div>

      <div className="mb-8 flex justify-center">
        <StepIndicator
          currentStep={currentStep}
          completedSteps={completedSteps}
        />
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-xl space-y-5">
        {currentStep === "basics" && (
          <>
            <div>
              <label className={labelClass}>Scope</label>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-[13px] text-[var(--foreground)]">
                {scopeType !== "firm" ? `${scopeLabel[scopeType]}: ${activeScope?.name}` : "Firm-wide"}
              </div>
              <p className="text-[11px] text-[var(--muted)] mt-1">
                Agent will be scoped to the current active scope.
              </p>
            </div>

            <div>
              <label className={labelClass}>Agent Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="e.g. Code Review Assistant"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Slug</label>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => updateField("slug", e.target.value)}
                placeholder="auto-generated"
                className={cn(inputClass, "text-[var(--muted)]")}
              />
            </div>

            <div>
              <label className={labelClass}>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="What does this agent do?"
                rows={3}
                className={cn(inputClass, "resize-none")}
              />
            </div>
          </>
        )}

        {currentStep === "models" && (
          <>
            <div>
              <label className={labelClass}>Model Access Mode</label>
              <div className="space-y-2">
                <label
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition-colors",
                    formData.modelMode === "allow_all"
                      ? "border-[var(--accent)] bg-[var(--accent)]/5"
                      : "border-[var(--border)] hover:bg-white/[0.02]"
                  )}
                >
                  <input
                    type="radio"
                    name="modelMode"
                    checked={formData.modelMode === "allow_all"}
                    onChange={() => updateField("modelMode", "allow_all")}
                    className="sr-only"
                  />
                  <div
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                      formData.modelMode === "allow_all"
                        ? "border-[var(--accent)]"
                        : "border-[var(--border)]"
                    )}
                  >
                    {formData.modelMode === "allow_all" && (
                      <div className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                    )}
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-[var(--foreground)]">
                      Allow All (except blacklisted)
                    </p>
                    <p className="text-[11px] text-[var(--muted)]">
                      All models are available unless explicitly blacklisted.
                    </p>
                  </div>
                </label>

                <label
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition-colors",
                    formData.modelMode === "whitelist"
                      ? "border-[var(--accent)] bg-[var(--accent)]/5"
                      : "border-[var(--border)] hover:bg-white/[0.02]"
                  )}
                >
                  <input
                    type="radio"
                    name="modelMode"
                    checked={formData.modelMode === "whitelist"}
                    onChange={() => updateField("modelMode", "whitelist")}
                    className="sr-only"
                  />
                  <div
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                      formData.modelMode === "whitelist"
                        ? "border-[var(--accent)]"
                        : "border-[var(--border)]"
                    )}
                  >
                    {formData.modelMode === "whitelist" && (
                      <div className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                    )}
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-[var(--foreground)]">
                      Whitelist Specific Models
                    </p>
                    <p className="text-[11px] text-[var(--muted)]">
                      Only selected models will be available to this agent.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {formData.modelMode === "whitelist" && (
              <div>
                <label className={labelClass}>Select Models</label>
                <div className="space-y-1.5">
                  {(models ?? []).map((model) => {
                    const isChecked = formData.whitelist.includes(model.id);
                    return (
                      <label
                        key={model.id}
                        className={cn(
                          "flex items-center gap-3 rounded-lg border px-3 py-2.5 cursor-pointer transition-colors",
                          isChecked
                            ? "border-[var(--accent)]/40 bg-[var(--accent)]/5"
                            : "border-transparent hover:bg-white/[0.02]"
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            updateField(
                              "whitelist",
                              isChecked
                                ? formData.whitelist.filter((id) => id !== model.id)
                                : [...formData.whitelist, model.id]
                            );
                          }}
                          className="sr-only"
                        />
                        <div
                          className={cn(
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                            isChecked
                              ? "bg-[var(--accent)] border-[var(--accent)]"
                              : "border-[var(--border)]"
                          )}
                        >
                          {isChecked && <Check size={10} className="text-white" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-medium text-[var(--foreground)]">
                            {model.name}
                          </p>
                          <p className="text-[11px] text-[var(--muted)] capitalize">
                            {model.provider}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[12px] text-[var(--muted)] tabular-nums">
                            ${(model.input_cost_per_million / 100).toFixed(2)} / M in
                          </p>
                          <p className="text-[12px] text-[var(--muted)] tabular-nums">
                            ${(model.output_cost_per_million / 100).toFixed(2)} / M out
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <label className={labelClass}>Model Blacklist</label>
              {inheritedBlacklist.length > 0 && (
                <div className="mb-3">
                  <p className="text-[11px] text-[var(--muted)] mb-1.5">
                    Inherited blacklist (from {scopeLabel[scopeType]})
                  </p>
                  <div className="space-y-1">
                    {inheritedBlacklist.map((b) => (
                      <div
                        key={b.id}
                        className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
                      >
                        <div>
                          <p className="text-[12px] font-medium text-red-400">
                            {b.name}
                          </p>
                          {b.reason && (
                            <p className="text-[11px] text-[var(--muted)]">
                              {b.reason}
                            </p>
                          )}
                        </div>
                        <span className="text-[10px] text-[var(--muted)]">
                          Inherited
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-[11px] text-[var(--muted)] mb-1.5">
                Add models to block for this agent:
              </p>
              <div className="space-y-1.5">
                {(models ?? []).map((model) => {
                  const isBlacklisted = formData.agentBlacklist.includes(model.id);
                  const isInherited = inheritedBlacklist.some(
                    (b) => b.id === model.id
                  );
                  return (
                    <label
                      key={model.id}
                      className={cn(
                        "flex items-center gap-3 rounded-lg border px-3 py-2.5 cursor-pointer transition-colors",
                        isInherited
                          ? "border-red-500/20 bg-red-500/[0.04] cursor-not-allowed opacity-60"
                          : isBlacklisted
                            ? "border-red-500/40 bg-red-500/[0.06]"
                            : "border-transparent hover:bg-white/[0.02]"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={isBlacklisted || isInherited}
                        disabled={isInherited}
                        onChange={() => {
                          if (isInherited) return;
                          updateField(
                            "agentBlacklist",
                            isBlacklisted
                              ? formData.agentBlacklist.filter(
                                  (id) => id !== model.id
                                )
                              : [...formData.agentBlacklist, model.id]
                          );
                        }}
                        className="sr-only"
                      />
                      <div
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                          isBlacklisted || isInherited
                            ? "bg-red-500/20 border-red-500/30"
                            : "border-[var(--border)]"
                        )}
                      >
                        {(isBlacklisted || isInherited) && (
                          <X size={10} className="text-red-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p
                          className={cn(
                            "text-[13px] font-medium",
                            isInherited
                              ? "text-[var(--muted)]"
                              : "text-[var(--foreground)]"
                          )}
                        >
                          {model.name}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {currentStep === "budget" && (
          <>
            <div>
              <label className={labelClass}>Budget Source</label>
              <div className="space-y-2">
                <label
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition-colors",
                    formData.budgetSource === "inherit"
                      ? "border-[var(--accent)] bg-[var(--accent)]/5"
                      : "border-[var(--border)] hover:bg-white/[0.02]"
                  )}
                >
                  <input
                    type="radio"
                    name="budgetSource"
                    checked={formData.budgetSource === "inherit"}
                    onChange={() => updateField("budgetSource", "inherit")}
                    className="sr-only"
                  />
                  <div
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                      formData.budgetSource === "inherit"
                        ? "border-[var(--accent)]"
                        : "border-[var(--border)]"
                    )}
                  >
                    {formData.budgetSource === "inherit" && (
                      <div className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                    )}
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-[var(--foreground)]">
                      Inherit from {scopeLabel[scopeType]}
                    </p>
                    <p className="text-[11px] text-[var(--muted)]">
                      Use the {scopeType} level budget allocation.
                    </p>
                  </div>
                </label>

                <label
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition-colors",
                    formData.budgetSource === "specific"
                      ? "border-[var(--accent)] bg-[var(--accent)]/5"
                      : "border-[var(--border)] hover:bg-white/[0.02]"
                  )}
                >
                  <input
                    type="radio"
                    name="budgetSource"
                    checked={formData.budgetSource === "specific"}
                    onChange={() => updateField("budgetSource", "specific")}
                    className="sr-only"
                  />
                  <div
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                      formData.budgetSource === "specific"
                        ? "border-[var(--accent)]"
                        : "border-[var(--border)]"
                    )}
                  >
                    {formData.budgetSource === "specific" && (
                      <div className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                    )}
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-[var(--foreground)]">
                      Set Specific Budget
                    </p>
                    <p className="text-[11px] text-[var(--muted)]">
                      Define an agent-level budget limit.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {formData.budgetSource === "specific" && (
              <>
                <div>
                  <label className={labelClass}>Monthly Budget (USD)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[13px] text-[var(--muted)]">
                      $
                    </span>
                    <input
                      type="number"
                      value={formData.budgetAmount / 100}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        updateField(
                          "budgetAmount",
                          isNaN(v) ? 0 : Math.round(v * 100)
                        );
                      }}
                      placeholder="0.00"
                      className={cn(inputClass, "pl-8")}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>
                    Alert Threshold ({formData.alertThreshold}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={formData.alertThreshold}
                    onChange={(e) =>
                      updateField("alertThreshold", parseInt(e.target.value))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                  <div className="flex justify-between text-[11px] text-[var(--muted)]">
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                  <h4 className="text-[13px] font-medium text-[var(--foreground)] mb-2">
                    Cost Projection
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-[12px] text-[var(--muted)]">
                        Avg cost / 1K tokens
                      </span>
                      <span className="text-[12px] text-[var(--foreground)] tabular-nums">
                        ${(avgModelCostPerMillion / 1000).toFixed(4)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[12px] text-[var(--muted)]">
                        Est. tokens / call
                      </span>
                      <span className="text-[12px] text-[var(--foreground)] tabular-nums">
                        ~{estimatedTokensPerCall}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[12px] text-[var(--muted)]">
                        Est. call volume / day
                      </span>
                      <span className="text-[12px] text-[var(--foreground)] tabular-nums">
                        {dailyCallEstimate}
                      </span>
                    </div>
                    <div className="border-t border-[var(--border)] pt-2 mt-2">
                      <div className="flex justify-between">
                        <span className="text-[12px] font-medium text-[var(--foreground)]">
                          Projected Monthly Cost
                        </span>
                        <span className="text-[12px] font-semibold text-[var(--accent)] tabular-nums">
                          {formatCurrency(projectedMonthlyCost)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {currentStep === "review" && (
          <div className="space-y-5">
            <h3 className="text-[15px] font-semibold text-[var(--foreground)]">
              Review Configuration
            </h3>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] divide-y divide-[var(--border)]/40">
              <div className="flex justify-between px-4 py-3">
                <span className="text-[12px] text-[var(--muted)]">Name</span>
                <span className="text-[13px] font-medium text-[var(--foreground)]">
                  {formData.name}
                </span>
              </div>
              <div className="flex justify-between px-4 py-3">
                <span className="text-[12px] text-[var(--muted)]">Slug</span>
                <span className="text-[13px] font-mono text-[var(--foreground)]">
                  {formData.slug}
                </span>
              </div>
              <div className="flex justify-between px-4 py-3">
                <span className="text-[12px] text-[var(--muted)]">Scope</span>
                <span className="text-[13px] text-[var(--foreground)]">
                  {scopeLabel[scopeType]}
                  {activeScope && `: ${activeScope.name}`}
                </span>
              </div>
              {formData.description && (
                <div className="flex justify-between px-4 py-3">
                  <span className="text-[12px] text-[var(--muted)]">
                    Description
                  </span>
                  <span className="text-[13px] text-[var(--foreground)] max-w-[60%] text-right">
                    {formData.description}
                  </span>
                </div>
              )}
              <div className="flex justify-between px-4 py-3">
                <span className="text-[12px] text-[var(--muted)]">
                  Model Mode
                </span>
                <span className="text-[13px] text-[var(--foreground)]">
                  {formData.modelMode === "allow_all"
                    ? "Allow All"
                    : "Whitelist"}
                </span>
              </div>
              {formData.modelMode === "whitelist" &&
                formData.whitelist.length > 0 && (
                  <div className="flex justify-between px-4 py-3">
                    <span className="text-[12px] text-[var(--muted)]">
                      Whitelist
                    </span>
                    <span className="text-[13px] text-[var(--foreground)] max-w-[60%] text-right">
                      {formData.whitelist.join(", ")}
                    </span>
                  </div>
                )}
              {formData.agentBlacklist.length > 0 && (
                <div className="flex justify-between px-4 py-3">
                  <span className="text-[12px] text-[var(--muted)]">
                    Blacklisted
                  </span>
                  <span className="text-[13px] text-red-400 max-w-[60%] text-right">
                    {formData.agentBlacklist.join(", ")}
                  </span>
                </div>
              )}
              <div className="flex justify-between px-4 py-3">
                <span className="text-[12px] text-[var(--muted)]">Budget</span>
                <span className="text-[13px] text-[var(--foreground)]">
                  {formData.budgetSource === "inherit"
                    ? "Inherited"
                    : formatCurrency(formData.budgetAmount)}
                </span>
              </div>
              {formData.budgetSource === "specific" && (
                <div className="flex justify-between px-4 py-3">
                  <span className="text-[12px] text-[var(--muted)]">
                    Alert at
                  </span>
                  <span className="text-[13px] text-[var(--foreground)]">
                    {formData.alertThreshold}%
                  </span>
                </div>
              )}
            </div>

            {!createMutation.isSuccess && (
              <button
                onClick={handleCreate}
                disabled={createMutation.isPending}
                className="w-full rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-3 text-[14px] font-medium text-white shadow hover:brightness-105 transition disabled:opacity-50"
              >
                {createMutation.isPending ? "Creating..." : "Create Agent"}
              </button>
            )}
          </div>
        )}

        {currentStep !== "review" && (
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={goBack}
              disabled={
                currentStep === "basics" ||
                STEPS.findIndex((s) => s.key === currentStep) === 0
              }
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-4 py-2 text-[13px] transition",
                currentStep === "basics"
                  ? "text-[var(--muted)]/30 cursor-not-allowed"
                  : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5"
              )}
            >
              <ArrowLeft size={14} />
              Back
            </button>

            <button
              onClick={goNext}
              disabled={!canNext}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium transition shadow",
                canNext
                  ? "bg-gradient-to-r from-[#3b82f6] to-[#6366f1] text-white hover:brightness-105"
                  : "bg-[var(--border)]/10 text-[var(--muted)] cursor-not-allowed"
              )}
            >
              Next
              <ArrowRight size={14} />
            </button>
          </div>
        )}
      </div>

      {showApiKeyModal && apiKeyInfo && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => {
              setShowApiKeyModal(false);
              router.push("/agents");
            }}
          />
          <div className="relative w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-2xl backdrop-blur-xl mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[15px] font-semibold text-[var(--foreground)]">
                Agent Created
              </h3>
              <button
                onClick={() => {
                  setShowApiKeyModal(false);
                  router.push("/agents");
                }}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-4 mb-4">
              <p className="text-[12px] text-amber-400 font-medium mb-1">
                Save your API key now
              </p>
              <p className="text-[11px] text-[var(--muted)]">
                This key will not be shown again. Store it securely.
              </p>
            </div>

            <KeyRevealer
              value={apiKeyInfo.api_key}
              prefix={apiKeyInfo.prefix}
            />

            <button
              onClick={() => {
                setShowApiKeyModal(false);
                router.push("/agents");
              }}
              className="mt-5 w-full rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2.5 text-[13px] font-medium text-white shadow hover:brightness-105 transition"
            >
              Go to Agents
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
