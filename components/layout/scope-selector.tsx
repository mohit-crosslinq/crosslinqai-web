"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useScopeStore } from "@/stores/scope-store";
import { useAuthStore } from "@/stores/auth-store";
import { ActiveScope } from "@/lib/types";
import { mockOrgUnits, mockTeams } from "@/lib/mock-data";
import { ChevronDown, Building2, Users, User, Search } from "lucide-react";

export function ScopeSelector() {
  const { activeScope, setScope } = useScopeStore();
  const { user, firm } = useAuthStore();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (scope: ActiveScope | null) => {
    setScope(scope);
    setOpen(false);
    if (!scope) {
      router.push("/dashboard");
    } else if (scope.type === "org_unit") {
      router.push(`/dashboard?scope=ou&id=${scope.id}`);
    } else if (scope.type === "team") {
      router.push(`/dashboard?scope=team&id=${scope.id}`);
    } else if (scope.type === "individual") {
      router.push("/dashboard?scope=individual");
    }
  };

  const label = activeScope
    ? activeScope.name
    : firm?.name || "Select Scope";

  const ScopeIcon = activeScope
    ? activeScope.type === "org_unit"
      ? Building2
      : activeScope.type === "team"
      ? Users
      : User
    : Building2;

  const filteredOUs = mockOrgUnits.filter((ou) =>
    ou.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] transition-colors",
          "hover:bg-white/5 text-[var(--muted)]"
        )}
      >
        <ScopeIcon size={14} />
        <span className="flex-1 text-left truncate font-medium text-[var(--foreground)]">
          {label}
        </span>
        <ChevronDown
          size={14}
          className={cn("transition-transform", open && "rotate-180")}
        />
      </button>

      {open && (
        <div className="absolute bottom-full left-2 right-2 mb-1 z-50 rounded-xl border border-[var(--border)] bg-[var(--background)] shadow-2xl shadow-black/20 overflow-hidden">
          {/* Search */}
          <div className="flex items-center gap-2 border-b border-[var(--border)] px-3 py-2">
            <Search size={13} className="text-[var(--muted)] shrink-0" />
            <input
              type="text"
              placeholder="Filter..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent text-[12px] text-[var(--foreground)] placeholder:text-[var(--muted)] outline-none"
            />
          </div>

          <div className="max-h-64 overflow-y-auto py-1">
            {/* Firm level */}
            <button
              onClick={() => handleSelect(null)}
              className={cn(
                "flex w-full items-center gap-3 px-3 py-2 text-[13px] transition-colors text-left",
                !activeScope
                  ? "bg-[var(--accent)]/10 text-[var(--accent)]"
                  : "text-[var(--muted)] hover:bg-white/5"
              )}
            >
              <Building2 size={14} />
              <span className="font-medium">{firm?.name} (Firm)</span>
            </button>

            {/* Individual */}
            <button
              onClick={() =>
                handleSelect({
                  type: "individual",
                  id: user?.id || "",
                  name: user?.name || "Personal",
                })
              }
              className={cn(
                "flex w-full items-center gap-3 px-3 py-2 text-[13px] transition-colors text-left",
                activeScope?.type === "individual"
                  ? "bg-[var(--accent)]/10 text-[var(--accent)]"
                  : "text-[var(--muted)] hover:bg-white/5"
              )}
            >
              <User size={14} />
              <span className="font-medium">{user?.name} (Personal)</span>
            </button>

            {/* Divider */}
            <div className="mx-3 my-1 border-t border-[var(--border)]" />

            {/* Org Units and Teams */}
            {filteredOUs.map((ou) => (
              <div key={ou.id}>
                <button
                  onClick={() =>
                    handleSelect({ type: "org_unit", id: ou.id, name: ou.name })
                  }
                  className={cn(
                    "flex w-full items-center gap-3 px-3 py-2 text-[13px] transition-colors text-left",
                    activeScope?.type === "org_unit" && activeScope.id === ou.id
                      ? "bg-[var(--accent)]/10 text-[var(--accent)]"
                      : "text-[var(--muted)] hover:bg-white/5"
                  )}
                >
                  <Building2 size={14} />
                  <span className="font-medium">{ou.name}</span>
                </button>
                {mockTeams
                  .filter((t) => t.org_unit_id === ou.id)
                  .map((team) => (
                    <button
                      key={team.id}
                      onClick={() =>
                        handleSelect({ type: "team", id: team.id, name: team.name })
                      }
                      className={cn(
                        "flex w-full items-center gap-3 pl-8 pr-3 py-2 text-[12px] transition-colors text-left",
                        activeScope?.type === "team" && activeScope.id === team.id
                          ? "bg-[var(--accent)]/10 text-[var(--accent)]"
                          : "text-[var(--muted)] hover:bg-white/5"
                      )}
                    >
                      <Users size={13} />
                      <span>{team.name}</span>
                    </button>
                  ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
