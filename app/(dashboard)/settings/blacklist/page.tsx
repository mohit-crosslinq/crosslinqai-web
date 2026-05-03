"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/auth-store";
import { useScopeStore } from "@/stores/scope-store";
import { useUIStore } from "@/stores/ui-store";
import {
  apiGetModels,
  apiGetBlacklist,
  apiAddToBlacklist,
  apiRemoveFromBlacklist,
} from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { InheritanceTree } from "@/components/governance/inheritance-tree";
import { Shield, ExternalLink } from "lucide-react";
import type { Model, ModelBlacklistEntry } from "@/lib/types";
import { mockOrgUnits, mockTeams } from "@/lib/mock-data";

type GovTab = "firm" | "ou" | "team";

const tabs: { key: GovTab; label: string }[] = [
  { key: "firm", label: "Firm Level" },
  { key: "ou", label: "OU Level" },
  { key: "team", label: "Team Level" },
];

interface ConfirmState {
  open: boolean;
  modelId: string;
  modelName: string;
  action: "block" | "unblock";
  affectedAgents: number;
  entityType: string;
  entityId: string;
}

function getInheritedBlacklist(
  entries: ModelBlacklistEntry[],
  entityType: string,
  entityId: string,
  orgUnits: typeof mockOrgUnits,
  teams: typeof mockTeams
): ModelBlacklistEntry[] {
  const inherited: ModelBlacklistEntry[] = [];
  const seen = new Set<string>();

  for (const entry of entries) {
    if (entry.entity_type === entityType && entry.entity_id === entityId) {
      inherited.push(entry);
      seen.add(entry.model_id);
    }
  }

  if (entityType === "team") {
    const team = teams.find((t) => t.id === entityId);
    if (team) {
      const ouEntries = entries.filter(
        (e) => e.entity_type === "org_unit" && e.entity_id === team.org_unit_id
      );
      for (const e of ouEntries) {
        if (!seen.has(e.model_id)) {
          inherited.push(e);
          seen.add(e.model_id);
        }
      }
    }
  }

  if (entityType === "org_unit") {
    const ou = orgUnits.find((o) => o.id === entityId);
    if (ou) {
      const firmId = ou.firm_id;
      const firmEntries = entries.filter(
        (e) => e.entity_type === "firm" && e.entity_id === firmId
      );
      for (const e of firmEntries) {
        if (!seen.has(e.model_id)) {
          inherited.push(e);
          seen.add(e.model_id);
        }
      }
    }
  }

  if (entityType === "team") {
    const team = teams.find((t) => t.id === entityId);
    if (team) {
      const ou = orgUnits.find((o) => o.id === team.org_unit_id);
      if (ou) {
        const firmEntries = entries.filter(
          (e) => e.entity_type === "firm" && e.entity_id === ou.firm_id
        );
        for (const e of firmEntries) {
          if (!seen.has(e.model_id)) {
            inherited.push(e);
            seen.add(e.model_id);
          }
        }
      }
    }
  }

  return inherited;
}

export default function BlacklistPage() {
  const queryClient = useQueryClient();
  const { firm } = useAuthStore();
  const { activeScope } = useScopeStore();
  const { addToast } = useUIStore();
  const [activeTab, setActiveTab] = useState<GovTab>("firm");
  const [confirm, setConfirm] = useState<ConfirmState>({
    open: false,
    modelId: "",
    modelName: "",
    action: "block",
    affectedAgents: 0,
    entityType: "",
    entityId: "",
  });

  const { data: models = [] } = useQuery({
    queryKey: ["models"],
    queryFn: apiGetModels,
  });

  const { data: blacklistEntries = [], isLoading } = useQuery({
    queryKey: ["blacklist"],
    queryFn: () => apiGetBlacklist(),
  });

  const blockMutation = useMutation({
    mutationFn: apiAddToBlacklist,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blacklist"] });
      addToast("success", "Model blocked successfully");
    },
    onError: () => addToast("error", "Failed to block model"),
  });

  const unblockMutation = useMutation({
    mutationFn: apiRemoveFromBlacklist,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blacklist"] });
      addToast("success", "Model unblocked successfully");
    },
    onError: () => addToast("error", "Failed to unblock model"),
  });

  const entityId = activeTab === "firm"
    ? firm?.id ?? "firm_01"
    : activeTab === "ou"
      ? activeScope?.id ?? (mockOrgUnits.length > 0 ? mockOrgUnits[0].id : "")
      : activeScope?.id ?? (mockTeams.length > 0 ? mockTeams[0].id : "");

  const entityType = activeTab === "firm" ? "firm" : activeTab === "ou" ? "org_unit" : "team";

  const entityName =
    activeTab === "firm"
      ? firm?.name ?? "Acme Corp"
      : activeTab === "ou"
        ? mockOrgUnits.find((o) => o.id === entityId)?.name ?? "Engineering"
        : mockTeams.find((t) => t.id === entityId)?.name ?? "Platform";

  const directBlacklist = blacklistEntries.filter(
    (e) => e.entity_type === entityType && e.entity_id === entityId
  );

  const inheritedBlacklist = getInheritedBlacklist(
    blacklistEntries,
    entityType,
    entityId,
    mockOrgUnits,
    mockTeams
  );

  const directBlockedIds = new Set(directBlacklist.map((e) => e.model_id));
  const inheritedBlockedIds = new Set(inheritedBlacklist.map((e) => e.model_id));

  const handleBlockClick = (model: Model) => {
    const affectedAgents = activeTab === "firm" ? 8 : activeTab === "ou" ? 8 : 4;
    setConfirm({
      open: true,
      modelId: model.id,
      modelName: model.name,
      action: "block",
      affectedAgents,
      entityType,
      entityId,
    });
  };

  const handleUnblockClick = (entry: ModelBlacklistEntry) => {
    const model = models.find((m) => m.id === entry.model_id);
    const affectedAgents = activeTab === "firm" ? 8 : activeTab === "ou" ? 8 : 4;
    setConfirm({
      open: true,
      modelId: entry.id,
      modelName: model?.name ?? entry.model_id,
      action: "unblock",
      affectedAgents,
      entityType: entry.entity_type,
      entityId: entry.entity_id,
    });
  };

  const handleConfirmAction = () => {
    if (confirm.action === "block") {
      blockMutation.mutate({
        entity_type: confirm.entityType,
        entity_id: confirm.entityId,
        model_id: confirm.modelId,
      });
    } else {
      unblockMutation.mutate(confirm.modelId);
    }
    setConfirm((p) => ({ ...p, open: false }));
  };

  const getBlockedByText = (modelId: string): { name: string; type: string } | null => {
    const direct = directBlacklist.find((e) => e.model_id === modelId);
    if (direct) {
      return { name: entityName, type: entityType === "firm" ? "Firm" : entityType === "org_unit" ? "OU" : "Team" };
    }

    for (const e of inheritedBlacklist) {
      if (e.model_id === modelId) {
        if (e.entity_type === "firm") return { name: firm?.name ?? "Acme Corp", type: "Firm" };
        if (e.entity_type === "org_unit") {
          const ou = mockOrgUnits.find((o) => o.id === e.entity_id);
          return { name: ou?.name ?? e.entity_id, type: "OU" };
        }
        if (e.entity_type === "team") {
          const t = mockTeams.find((tm) => tm.id === e.entity_id);
          return { name: t?.name ?? e.entity_id, type: "Team" };
        }
      }
    }

    return null;
  };

  return (
    <div className="px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-[var(--foreground)]">
            Model Governance
          </h1>
          <p className="text-[12px] text-[var(--muted)] mt-0.5">
            Manage model access policies across your hierarchy
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 border-b border-[var(--border)] mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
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

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-6">
        <div className="lg:col-span-2">
          <InheritanceTree
            entries={blacklistEntries}
            firm={firm}
            orgUnits={mockOrgUnits}
            teams={mockTeams}
            activeEntityType={entityType}
            activeEntityId={entityId}
          />
        </div>

        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] backdrop-blur-xl overflow-hidden">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  <th className="py-3 px-4 text-left text-[var(--muted)] font-medium">Model</th>
                  <th className="py-3 px-4 text-left text-[var(--muted)] font-medium">Status</th>
                  <th className="py-3 px-4 text-left text-[var(--muted)] font-medium">Blocked By</th>
                  <th className="py-3 px-4 text-right text-[var(--muted)] font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i} className="border-b border-[var(--border)]/50 last:border-b-0">
                      <td className="py-3 px-4"><div className="h-4 w-24 bg-white/[0.04] rounded animate-pulse" /></td>
                      <td className="py-3 px-4"><div className="h-4 w-16 bg-white/[0.04] rounded animate-pulse" /></td>
                      <td className="py-3 px-4"><div className="h-4 w-20 bg-white/[0.04] rounded animate-pulse" /></td>
                      <td className="py-3 px-4"><div className="h-4 w-16 bg-white/[0.04] rounded animate-pulse ml-auto" /></td>
                    </tr>
                  ))
                ) : models.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-[var(--muted)]">
                      <Shield size={20} className="mx-auto mb-2 opacity-40" />
                      No models configured
                    </td>
                  </tr>
                ) : (
                  models.map((model) => {
                    const isBlocked = inheritedBlockedIds.has(model.id);
                    const isDirect = directBlockedIds.has(model.id);
                    const blockedBy = getBlockedByText(model.id);
                    const directEntry = directBlacklist.find((e) => e.model_id === model.id);

                    return (
                      <tr
                        key={model.id}
                        className={cn(
                          "border-b border-[var(--border)]/50 last:border-b-0",
                          isBlocked && "bg-red-500/[0.03]"
                        )}
                      >
                        <td className="py-3 px-4">
                          <span className="font-medium text-[var(--foreground)]">
                            {model.name}
                          </span>
                          <span className="ml-2 text-[11px] text-[var(--muted)] capitalize">
                            {model.provider}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge
                            status={isBlocked ? "Blocked" : "Allowed"}
                          />
                        </td>
                        <td className="py-3 px-4">
                          {isBlocked && blockedBy ? (
                            <div className="flex items-center gap-1.5">
                              <span className="text-[12px] text-[var(--muted)]">
                                {blockedBy.name}
                              </span>
                              <span className="text-[10px] text-[var(--muted)]">
                                ({blockedBy.type})
                              </span>
                              {!isDirect && (
                                <span className="text-[10px] text-amber-400">
                                  inherited
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-[12px] text-[var(--muted)]">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {isDirect ? (
                            <button
                              onClick={() => directEntry && handleUnblockClick(directEntry)}
                              className="rounded-xl border border-[var(--border)] px-3 py-1.5 text-[12px] text-[var(--muted)] hover:text-emerald-400 hover:border-emerald-500/30 hover:bg-emerald-500/5 transition"
                            >
                              Unblock
                            </button>
                          ) : (
                            <button
                              onClick={() => handleBlockClick(model)}
                              className={cn(
                                "rounded-xl px-3 py-1.5 text-[12px] font-medium transition",
                                isBlocked
                                  ? "border border-amber-500/20 text-amber-400 hover:bg-amber-500/5"
                                  : "border border-[var(--border)] text-[var(--muted)] hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/5"
                              )}
                            >
                              {isBlocked ? "Override" : "Block"}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ConfirmationDialog
        open={confirm.open}
        onClose={() => setConfirm((p) => ({ ...p, open: false }))}
        onConfirm={handleConfirmAction}
        title={confirm.action === "block" ? `Block ${confirm.modelName}` : `Unblock ${confirm.modelName}`}
        description={
          confirm.action === "block"
            ? `This will block ${confirm.modelName} at the ${entityName} level and all levels below. This affects ${confirm.affectedAgents} agents. Continue?`
            : `This will allow ${confirm.modelName} for ${confirm.affectedAgents} agents at this level and below. Continue?`
        }
        confirmLabel={confirm.action === "block" ? "Block Model" : "Unblock Model"}
        destructive={confirm.action === "block"}
      />
    </div>
  );
}
