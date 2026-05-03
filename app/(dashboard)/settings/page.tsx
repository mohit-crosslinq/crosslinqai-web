"use client";

import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useUIStore } from "@/stores/ui-store";
import { apiGetSettings, apiUpdateSettings, apiGetFirm, apiUpdateFirm } from "@/lib/api-client";
import { cn, formatCurrency } from "@/lib/utils";
import type { FirmSettings } from "@/lib/types";

type SettingsTab = "general" | "blacklist" | "sso" | "billing";

const tabs: { key: SettingsTab; label: string }[] = [
  { key: "general", label: "General" },
  { key: "blacklist", label: "Blacklist" },
  { key: "sso", label: "SSO" },
  { key: "billing", label: "Billing" },
];

export default function SettingsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useUIStore();
  const { firm: authFirm, setAuth, token, refreshToken, user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");

  const { data: settings, isLoading: settingsLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: apiGetSettings,
  });

  const { data: firm, isLoading: firmLoading } = useQuery({
    queryKey: ["firm", authFirm?.id],
    queryFn: () => apiGetFirm(authFirm?.id ?? ""),
    enabled: !!authFirm?.id,
  });

  const [edits, setEdits] = useState<Record<string, unknown>>({});
  const [ssoProviders, setSsoProviders] = useState<string[] | null>(null);

  const activeSsoProviders =
    ssoProviders ?? settings?.sso_providers ?? [];

  const firmNameVal =
    typeof edits["firmName"] === "string"
      ? edits["firmName"] as string
      : firm?.name ?? "";

  const currencyVal =
    typeof edits["currency"] === "string"
      ? edits["currency"] as "USD" | "INR"
      : settings?.default_budget_currency ?? "USD";

  const periodVal =
    typeof edits["period"] === "string"
      ? edits["period"] as "monthly" | "yearly"
      : settings?.default_budget_period ?? "monthly";

  const rateLimitVal =
    typeof edits["rateLimit"] === "number"
      ? edits["rateLimit"] as number
      : settings?.rate_limit_per_agent ?? 100;

  const maxAgentsVal =
    typeof edits["maxAgents"] === "number"
      ? edits["maxAgents"] as number
      : settings?.max_agents_per_user ?? 50;

  const setEdit = useCallback((key: string, value: unknown) => {
    setEdits((prev) => ({ ...prev, [key]: value }));
  }, []);

  const updateSettingsMutation = useMutation({
    mutationFn: apiUpdateSettings,
    onSuccess: (data) => {
      queryClient.setQueryData(["settings"], data);
      addToast("success", "Settings saved successfully");
      setEdits({});
      setSsoProviders(null);
    },
    onError: () => {
      addToast("error", "Failed to save settings");
    },
  });

  const updateFirmMutation = useMutation({
    mutationFn: () => apiUpdateFirm(authFirm?.id ?? "", { name: firmNameVal }),
    onSuccess: (data) => {
      queryClient.setQueryData(["firm", authFirm?.id], data);
      if (user && token && refreshToken) {
        setAuth(token, refreshToken, user, data);
      }
    },
  });

  const handleSaveGeneral = () => {
    const settingsPayload: Partial<FirmSettings> = {
      default_budget_currency: currencyVal,
      default_budget_period: periodVal,
      rate_limit_per_agent: rateLimitVal,
      max_agents_per_user: maxAgentsVal,
    };

    Promise.all([
      updateSettingsMutation.mutateAsync(settingsPayload),
      updateFirmMutation.mutateAsync(),
    ]).catch(() => {});
  };

  const handleSaveSSO = () => {
    updateSettingsMutation.mutate({
      sso_providers: activeSsoProviders as ("google" | "microsoft" | "github")[],
    });
  };

  const toggleSSO = useCallback((provider: string) => {
    setSsoProviders((prev) => {
      const current = prev ?? settings?.sso_providers ?? [];
      return current.includes(provider)
        ? current.filter((p) => p !== provider)
        : [...current, provider];
    });
  }, [settings]);

  const isLoading = settingsLoading || firmLoading;

  return (
    <div className="px-6 py-6">
      <h1 className="text-xl font-semibold text-[var(--foreground)] mb-6">
        Settings
      </h1>

      <div className="flex items-center gap-1 border-b border-[var(--border)] mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              if (tab.key === "blacklist") {
                router.push("/settings/blacklist");
                return;
              }
              setActiveTab(tab.key);
            }}
            className={cn(
              "px-4 py-2.5 text-[13px] font-medium transition-colors",
              activeTab === tab.key
                ? "text-[var(--foreground)] border-b-2 border-[var(--accent)]"
                : "text-[var(--muted)] hover:text-[var(--foreground)]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "general" && (
        <div className="max-w-lg space-y-5">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] backdrop-blur-xl p-5 space-y-4">
            <h3 className="text-[15px] font-medium text-[var(--foreground)]">
              Firm Details
            </h3>

            <div>
              <label className="block text-[12px] text-[var(--muted)] mb-1.5">
                Firm Name
              </label>
              <input
                type="text"
                value={firmNameVal}
                onChange={(e) => setEdit("firmName", e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] text-[var(--muted)] mb-1.5">
                  Default Budget Currency
                </label>
                <select
                  value={currencyVal}
                  onChange={(e) => setEdit("currency", e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-[13px] text-[var(--foreground)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none appearance-none"
                >
                  <option value="USD">USD</option>
                  <option value="INR">INR</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] text-[var(--muted)] mb-1.5">
                  Default Budget Period
                </label>
                <select
                  value={periodVal}
                  onChange={(e) => setEdit("period", e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-[13px] text-[var(--foreground)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none appearance-none"
                >
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] text-[var(--muted)] mb-1.5">
                  Rate Limit per Agent
                </label>
                <input
                  type="number"
                  min={1}
                  value={rateLimitVal}
                  onChange={(e) => setEdit("rateLimit", parseInt(e.target.value) || 0)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-[13px] text-[var(--foreground)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] text-[var(--muted)] mb-1.5">
                  Max Agents per User
                </label>
                <input
                  type="number"
                  min={1}
                  value={maxAgentsVal}
                  onChange={(e) => setEdit("maxAgents", parseInt(e.target.value) || 0)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-[13px] text-[var(--foreground)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleSaveGeneral}
            disabled={updateSettingsMutation.isPending}
            className="rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2 text-[13px] font-medium text-white shadow hover:brightness-105 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {updateSettingsMutation.isPending ? "Saving..." : "Save Changes"}
          </button>
        </div>
      )}

      {activeTab === "sso" && (
        <div className="max-w-lg space-y-5">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] backdrop-blur-xl p-5 space-y-4">
            <h3 className="text-[15px] font-medium text-[var(--foreground)]">
              SSO Providers
            </h3>

            <div className="space-y-3">
              {[
                { key: "google", label: "Google", enabled: true },
                { key: "microsoft", label: "Microsoft", enabled: false },
                { key: "github", label: "GitHub", enabled: false },
              ].map((provider) => {
                const isActive = activeSsoProviders.includes(provider.key);
                return (
                  <div
                    key={provider.key}
                    className="flex items-center justify-between py-2.5 px-4 rounded-xl border border-[var(--border)] bg-[var(--background)]"
                  >
                    <span className="text-[13px] text-[var(--foreground)]">
                      {provider.label}
                    </span>
                    <button
                      onClick={() => provider.enabled && toggleSSO(provider.key)}
                      disabled={!provider.enabled}
                      className={cn(
                        "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                        isActive ? "bg-[var(--accent)]" : "bg-[var(--border)]",
                        !provider.enabled && "opacity-40 cursor-not-allowed"
                      )}
                    >
                      <span
                        className={cn(
                          "inline-block h-4 w-4 rounded-full bg-white transition-transform",
                          isActive ? "translate-x-6" : "translate-x-1"
                        )}
                      />
                    </button>
                  </div>
                );
              })}
            </div>

            {activeSsoProviders.length > 0 && (
              <div className="mt-3 p-3 rounded-xl border border-[var(--border)] bg-[var(--background)]">
                <p className="text-[11px] text-[var(--muted)] uppercase tracking-wider mb-1">
                  Active Providers
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeSsoProviders.map((p) => (
                    <span
                      key={p}
                      className="inline-flex rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-2.5 py-0.5 text-[11px] text-[var(--accent)] font-medium capitalize"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleSaveSSO}
            disabled={updateSettingsMutation.isPending}
            className="rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2 text-[13px] font-medium text-white shadow hover:brightness-105 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {updateSettingsMutation.isPending ? "Saving..." : "Save SSO Settings"}
          </button>
        </div>
      )}

      {activeTab === "billing" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] backdrop-blur-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-medium text-[var(--foreground)]">
                Current Plan
              </h3>
              <span className="inline-flex rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3 py-1 text-[11px] font-medium text-[var(--accent)]">
                Enterprise
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                <p className="text-[11px] text-[var(--muted)] mb-1">
                  Monthly Spend
                </p>
                <p className="text-lg font-bold text-[var(--foreground)] tabular-nums">
                  {formatCurrency(850000)}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                <p className="text-[11px] text-[var(--muted)] mb-1">
                  Wallet Balance
                </p>
                <p className="text-lg font-bold text-[var(--foreground)] tabular-nums">
                  {formatCurrency(2500000)}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                <p className="text-[11px] text-[var(--muted)] mb-1">
                  Active Agents
                </p>
                <p className="text-lg font-bold text-[var(--foreground)]">
                  8
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => addToast("info", "Billing management coming soon")}
            className="rounded-xl border border-[var(--border)] px-4 py-2 text-[13px] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition"
          >
            Manage Billing
          </button>
        </div>
      )}
    </div>
  );
}
