"use client";

import { cn } from "@/lib/utils";
import { Building2, Layers, Users } from "lucide-react";
import type { Firm, OrgUnit, Team, ModelBlacklistEntry } from "@/lib/types";

interface InheritanceTreeProps {
  entries: ModelBlacklistEntry[];
  firm: Firm | null;
  orgUnits: OrgUnit[];
  teams: Team[];
  activeEntityType?: "firm" | "org_unit" | "team";
  activeEntityId?: string;
}

interface TreeNode {
  id: string;
  name: string;
  type: "firm" | "org_unit" | "team";
  blacklistedModels: string[];
  children: TreeNode[];
}

function buildTree(
  entries: ModelBlacklistEntry[],
  firm: Firm | null,
  orgUnits: OrgUnit[],
  teams: Team[]
): TreeNode | null {
  if (!firm) return null;

  const firmBlacklist = entries
    .filter((e) => e.entity_type === "firm" && e.entity_id === firm.id)
    .map((e) => e.model_id);

  const root: TreeNode = {
    id: firm.id,
    name: firm.name,
    type: "firm",
    blacklistedModels: firmBlacklist,
    children: [],
  };

  for (const ou of orgUnits) {
    const ouBlacklist = entries
      .filter((e) => e.entity_type === "org_unit" && e.entity_id === ou.id)
      .map((e) => e.model_id);

    const ouNode: TreeNode = {
      id: ou.id,
      name: ou.name,
      type: "org_unit",
      blacklistedModels: ouBlacklist,
      children: [],
    };

    for (const team of teams.filter((t) => t.org_unit_id === ou.id)) {
      const teamBlacklist = entries
        .filter((e) => e.entity_type === "team" && e.entity_id === team.id)
        .map((e) => e.model_id);

      ouNode.children.push({
        id: team.id,
        name: team.name,
        type: "team",
        blacklistedModels: teamBlacklist,
        children: [],
      });
    }

    root.children.push(ouNode);
  }

  return root;
}

function formatModelId(id: string): string {
  const parts = id.split("-");
  if (parts.length >= 2 && parts[0] === "gpt") {
    return "GPT-4" + (parts.slice(2).length ? " " + parts.slice(2).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") : "");
  }
  if (parts[0] === "claude") return "Claude 3 " + parts.slice(2).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  if (parts[0] === "gemini") return "Gemini 2.0 Flash";
  if (parts[0] === "llama") return "Llama 3 70B";
  return id;
}

const levelBadge: Record<string, { icon: React.ElementType; bg: string; text: string; label: string }> = {
  firm: { icon: Building2, bg: "bg-violet-500/10", text: "text-violet-400", label: "Firm" },
  org_unit: { icon: Layers, bg: "bg-blue-500/10", text: "text-blue-400", label: "OU" },
  team: { icon: Users, bg: "bg-emerald-500/10", text: "text-emerald-400", label: "Team" },
};

function TreeNodeDisplay({
  node,
  depth,
  isLast,
  isActive,
  activeEntityType,
  activeEntityId,
}: {
  node: TreeNode;
  depth: number;
  isLast: boolean;
  isActive: boolean;
  activeEntityType?: string;
  activeEntityId?: string;
}) {
  const badge = levelBadge[node.type];
  const BadgeIcon = badge.icon;

  return (
    <div className="relative">
      <div className="flex items-stretch">
        {depth > 0 && (
          <div className="flex shrink-0 items-stretch">
            <div className="w-6 flex items-stretch">
              <div className="w-full flex items-center justify-center relative">
                <div className={cn(
                  "absolute top-0 bottom-0 left-1/2 w-px",
                  isLast ? "bg-transparent" : "bg-[var(--border)]"
                )} />
              </div>
            </div>
            <div className="w-4 flex items-center">
              <div className="w-4 h-px bg-[var(--border)]" />
            </div>
          </div>
        )}
        <div
          className={cn(
            "flex-1 rounded-lg border px-3 py-2.5 min-w-0",
            isActive
              ? "border-[var(--accent)] bg-[var(--accent)]/5"
              : "border-[var(--border)] bg-[var(--panel)]"
          )}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[13px] font-medium text-[var(--foreground)] truncate">
              {node.name}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium shrink-0",
                badge.bg,
                badge.text
              )}
            >
              <BadgeIcon size={9} />
              {badge.label}
            </span>
          </div>
          {node.blacklistedModels.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {node.blacklistedModels.map((m) => (
                <span
                  key={m}
                  className="inline-flex items-center rounded-full bg-red-500/10 border border-red-500/20 px-2 py-0.5 text-[10px] text-red-400 font-medium"
                >
                  {formatModelId(m)}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-[11px] text-[var(--muted)]">No overrides</span>
          )}
        </div>
      </div>
      {node.children.length > 0 && (
        <div className="ml-6">
          {node.children.map((child, i) => (
            <TreeNodeDisplay
              key={child.id}
              node={child}
              depth={depth + 1}
              isLast={i === node.children.length - 1}
              isActive={
                activeEntityType === child.type && activeEntityId === child.id
              }
              activeEntityType={activeEntityType}
              activeEntityId={activeEntityId}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function InheritanceTree({
  entries,
  firm,
  orgUnits,
  teams,
  activeEntityType,
  activeEntityId,
}: InheritanceTreeProps) {
  const tree = buildTree(entries, firm, orgUnits, teams);

  if (!tree) {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-6 text-center text-[13px] text-[var(--muted)]">
        No hierarchy data available
      </div>
    );
  }

  const isActive =
    activeEntityType === tree.type && activeEntityId === tree.id;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4">
      <TreeNodeDisplay
        node={tree}
        depth={0}
        isLast={true}
        isActive={isActive}
        activeEntityType={activeEntityType}
        activeEntityId={activeEntityId}
      />
    </div>
  );
}
