"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  apiGetAgent,
  apiUpdateAgent,
  apiGetModels,
  apiGetBlacklist,
} from "@/lib/api-client";
import { useUIStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";
import {
  Bot,
  ChevronRight,
  Check,
  X,
} from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--panel)] px-4 py-2.5 text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none";
const labelClass = "block text-[12px] font-medium text-[var(--muted)] mb-1.5";

export default function EditAgentPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const addToast = useUIStore((s) => s.addToast);
  const agentId = params.agentId as string;

  const { data: agent, isLoading } = useQuery({
    queryKey: ["agent", agentId],
    queryFn: () => apiGetAgent(agentId),
    enabled: !!agentId,
  });

  const { data: models } = useQuery({
    queryKey: ["models"],
    queryFn: () => apiGetModels(),
  });

  const { data: blacklist } = useQuery({
    queryKey: ["blacklist"],
    queryFn: () => apiGetBlacklist(),
  });

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [modelMode, setModelMode] = useState<"allow_all" | "whitelist">("allow_all");
  const [whitelist, setWhitelist] = useState<string[]>([]);
  const [agentBlacklist, setAgentBlacklist] = useState<string[]>([]);
  const [budgetAmount, setBudgetAmount] = useState(0);
  const [alertThreshold, setAlertThreshold] = useState(80);
  const [initialized, setInitialized] = useState(false);

  if (agent && !initialized) {
    setName(agent.name);
    setDescription(agent.description);
    setModelMode(agent.model_mode);
    setWhitelist(agent.model_whitelist ?? []);
    setAgentBlacklist(agent.model_blacklist ?? []);
    setBudgetAmount(agent.budget_limit_cents);
    setAlertThreshold(agent.budget_alert_pct);
    setInitialized(true);
  }

  const updateMutation = useMutation({
    mutationFn: (data: {
      name: string;
      description: string;
      model_mode: string;
      model_whitelist: string[];
      model_blacklist: string[];
      budget_limit_cents: number;
      budget_alert_pct: number;
    }) => apiUpdateAgent(agentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agent", agentId] });
      addToast("success", "Agent updated");
      router.push(`/agents/${agentId}`);
    },
    onError: () => addToast("error", "Failed to update agent"),
  });

  const handleSave = () => {
    updateMutation.mutate({
      name,
      description,
      model_mode: modelMode,
      model_whitelist: modelMode === "whitelist" ? whitelist : [],
      model_blacklist: agentBlacklist,
      budget_limit_cents: budgetAmount,
      budget_alert_pct: alertThreshold,
    });
  };

  const inheritedBlacklist =
    blacklist?.map((b) => {
      const model = models?.find((m) => m.id === b.model_id);
      return { id: b.model_id, name: model?.name ?? b.model_id, reason: b.reason };
    }) ?? [];

  if (isLoading || !agent) {
    return (
      <div className="px-6 py-6">
        <div className="h-8 w-40 rounded-lg bg-white/[0.04] animate-pulse mb-6" />
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-white/[0.04] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-6 max-w-2xl">
      <div className="flex items-center gap-1.5 text-[12px] text-[var(--muted)] mb-6">
        <Link href="/agents" className="hover:text-[var(--foreground)] transition-colors">
          Agents
        </Link>
        <ChevronRight size={12} />
        <Link
          href={`/agents/${agentId}`}
          className="hover:text-[var(--foreground)] transition-colors"
        >
          {agent.name}
        </Link>
        <ChevronRight size={12} />
        <span className="text-[var(--foreground)] font-medium">Edit</span>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--panel)]">
          <Bot size={18} className="text-[var(--muted)]" />
        </div>
        <h1 className="text-xl font-semibold text-[var(--foreground)]">
          Edit Agent
        </h1>
      </div>

      <div className="space-y-6">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-xl space-y-4">
          <h3 className="text-[15px] font-semibold text-[var(--foreground)]">
            Basics
          </h3>

          <div>
            <label className={labelClass}>Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className={cn(inputClass, "resize-none")}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-xl space-y-4">
          <h3 className="text-[15px] font-semibold text-[var(--foreground)]">
            Model Permissions
          </h3>

          <div>
            <label className={labelClass}>Model Access Mode</label>
            <div className="space-y-2">
              <label
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition-colors",
                  modelMode === "allow_all"
                    ? "border-[var(--accent)] bg-[var(--accent)]/5"
                    : "border-[var(--border)] hover:bg-white/[0.02]"
                )}
              >
                <input
                  type="radio"
                  checked={modelMode === "allow_all"}
                  onChange={() => setModelMode("allow_all")}
                  className="sr-only"
                />
                <div
                  className={cn(
                    "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                    modelMode === "allow_all"
                      ? "border-[var(--accent)]"
                      : "border-[var(--border)]"
                  )}
                >
                  {modelMode === "allow_all" && (
                    <div className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                  )}
                </div>
                <p className="text-[13px] font-medium text-[var(--foreground)]">
                  Allow All (except blacklisted)
                </p>
              </label>

              <label
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition-colors",
                  modelMode === "whitelist"
                    ? "border-[var(--accent)] bg-[var(--accent)]/5"
                    : "border-[var(--border)] hover:bg-white/[0.02]"
                )}
              >
                <input
                  type="radio"
                  checked={modelMode === "whitelist"}
                  onChange={() => setModelMode("whitelist")}
                  className="sr-only"
                />
                <div
                  className={cn(
                    "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                    modelMode === "whitelist"
                      ? "border-[var(--accent)]"
                      : "border-[var(--border)]"
                  )}
                >
                  {modelMode === "whitelist" && (
                    <div className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                  )}
                </div>
                <p className="text-[13px] font-medium text-[var(--foreground)]">
                  Whitelist Specific Models
                </p>
              </label>
            </div>
          </div>

          {modelMode === "whitelist" && (
            <div>
              <label className={labelClass}>Select Models</label>
              <div className="space-y-1.5">
                {(models ?? []).map((model) => {
                  const isChecked = whitelist.includes(model.id);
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
                        onChange={() =>
                          setWhitelist(
                            isChecked
                              ? whitelist.filter((id) => id !== model.id)
                              : [...whitelist, model.id]
                          )
                        }
                        className="sr-only"
                      />
                      <div
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                          isChecked
                            ? "bg-[var(--accent)] border-[var(--accent)]"
                            : "border-[var(--border)]"
                        )}
                      >
                        {isChecked && <Check size={10} className="text-white" />}
                      </div>
                      <p className="text-[13px] text-[var(--foreground)]">
                        {model.name}
                      </p>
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
                  Inherited blacklist
                </p>
                <div className="space-y-1">
                  {inheritedBlacklist.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-lg border border-red-500/20 bg-red-500/[0.04] px-3 py-2"
                    >
                      <p className="text-[12px] font-medium text-red-400">{b.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="space-y-1.5">
              {(models ?? []).map((model) => {
                const isBlacklisted = agentBlacklist.includes(model.id);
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
                        setAgentBlacklist(
                          isBlacklisted
                            ? agentBlacklist.filter((id) => id !== model.id)
                            : [...agentBlacklist, model.id]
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
                    <p className="text-[13px] text-[var(--foreground)]">
                      {model.name}
                    </p>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-xl space-y-4">
          <h3 className="text-[15px] font-semibold text-[var(--foreground)]">
            Budget
          </h3>

          <div>
            <label className={labelClass}>Monthly Budget (USD)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[13px] text-[var(--muted)]">
                $
              </span>
              <input
                type="number"
                value={budgetAmount / 100}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setBudgetAmount(isNaN(v) ? 0 : Math.round(v * 100));
                }}
                className={cn(inputClass, "pl-8")}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Alert Threshold ({alertThreshold}%)
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={alertThreshold}
              onChange={(e) => setAlertThreshold(parseInt(e.target.value))}
              className="w-full accent-[var(--accent)]"
            />
            <div className="flex justify-between text-[11px] text-[var(--muted)]">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link
            href={`/agents/${agentId}`}
            className="rounded-xl border border-[var(--border)] px-4 py-2 text-[13px] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition"
          >
            Cancel
          </Link>
          <button
            onClick={handleSave}
            disabled={updateMutation.isPending}
            className="rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2 text-[13px] font-medium text-white shadow hover:brightness-105 transition disabled:opacity-50"
          >
            {updateMutation.isPending ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
