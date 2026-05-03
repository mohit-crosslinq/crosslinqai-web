"use client";

import { useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useScopeStore } from "@/stores/scope-store";
import { OUDashboard } from "@/components/dashboard/ou-dashboard";
import { TeamDashboard } from "@/components/dashboard/team-dashboard";
import { IndividualDashboard } from "@/components/dashboard/individual-dashboard";
import { TimeFilter } from "@/components/dashboard/time-filter";
import { TimeRange } from "@/lib/types";
import { useCallback } from "react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { activeScope } = useScopeStore();
  const { user } = useAuthStore();

  const period = (searchParams.get("period") as TimeRange) || "last_30d";
  const scopeParam = searchParams.get("scope");
  const scopeId = searchParams.get("id");

  const resolveScope = useCallback(() => {
    if (scopeParam === "ou" && scopeId) {
      return { type: "org_unit" as const, id: scopeId };
    }
    if (scopeParam === "team" && scopeId) {
      return { type: "team" as const, id: scopeId };
    }
    if (scopeParam === "individual") {
      return { type: "individual" as const, id: user?.id || "" };
    }
    if (activeScope) {
      return { type: activeScope.type, id: activeScope.id };
    }
    return null;
  }, [scopeParam, scopeId, activeScope, user]);

  const handleTimeChange = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("period", value);
      router.push(`/dashboard?${params.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  const resolvedScope = resolveScope();

  return (
    <div className="px-6 py-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[18px] font-semibold text-[var(--foreground)] tracking-tight">
            Dashboard
          </h1>
          <p className="text-[13px] text-[var(--muted)] mt-0.5">
            {resolvedScope
              ? `${resolvedScope.type === "org_unit" ? "Org Unit" : resolvedScope.type === "team" ? "Team" : "Personal"} overview`
              : "Firm overview"}
          </p>
        </div>
        <TimeFilter value={period} onChange={handleTimeChange} />
      </div>

      {/* Dashboard Content */}
      {!resolvedScope ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <p className="text-[14px] text-[var(--muted)]">
            Select a scope to view dashboard metrics
          </p>
        </div>
      ) : resolvedScope.type === "org_unit" ? (
        <OUDashboard ouId={resolvedScope.id} period={period} />
      ) : resolvedScope.type === "team" ? (
        <TeamDashboard teamId={resolvedScope.id} period={period} />
      ) : (
        <IndividualDashboard userId={resolvedScope.id} period={period} />
      )}
    </div>
  );
}
