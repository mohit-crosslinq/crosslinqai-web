"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/auth-store";
import { useScopeStore } from "@/stores/scope-store";
import { useUIStore } from "@/stores/ui-store";
import { apiGetBudgets, apiCreateBudget, apiUpdateBudget } from "@/lib/api-client";
import { cn, formatCurrency } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { PiggyBank } from "lucide-react";
import type { Budget } from "@/lib/types";

function BudgetCard({
  budget,
  label,
  entityName,
  entityType,
  onEdit,
  isEditing,
  editingAmount,
  editingThreshold,
  onEditAmountChange,
  onEditThresholdChange,
  onSaveEdit,
  onCancelEdit,
  isSaving,
}: {
  budget: Budget;
  label: string;
  entityName: string;
  entityType: string;
  onEdit: () => void;
  isEditing: boolean;
  editingAmount: number;
  editingThreshold: number;
  onEditAmountChange: (v: number) => void;
  onEditThresholdChange: (v: number) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  isSaving: boolean;
}) {
  const consumedPct = budget.consumed_pct;
  const barColor =
    consumedPct >= 80 ? "bg-red-500" : consumedPct >= 50 ? "bg-amber-500" : "bg-emerald-500";
  const textColor =
    consumedPct >= 80 ? "text-red-400" : consumedPct >= 50 ? "text-amber-400" : "text-emerald-400";

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] backdrop-blur-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <span className="text-[11px] text-[var(--muted)] uppercase tracking-wider">
            {label}
          </span>
          <h3 className="text-[15px] font-medium text-[var(--foreground)] mt-0.5">
            {entityName}
          </h3>
        </div>
        <span className="inline-flex rounded-full border border-[var(--border)] px-2.5 py-0.5 text-[10px] text-[var(--muted)] capitalize">
          {entityType.replace("_", " ")}
        </span>
      </div>

      {isEditing ? (
        <div className="space-y-3">
          <div>
            <label className="block text-[11px] text-[var(--muted)] mb-1">
              Allocated Amount (cents)
            </label>
            <input
              type="number"
              min={1}
              value={editingAmount}
              onChange={(e) => onEditAmountChange(parseInt(e.target.value) || 0)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-[13px] text-[var(--foreground)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[var(--muted)] mb-1">
              Alert Threshold (%)
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={editingThreshold}
              onChange={(e) => onEditThresholdChange(parseInt(e.target.value) || 0)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-[13px] text-[var(--foreground)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onSaveEdit}
              disabled={isSaving}
              className="rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2 text-[13px] font-medium text-white shadow hover:brightness-105 transition disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Save"}
            </button>
            <button
              onClick={onCancelEdit}
              className="rounded-xl border border-[var(--border)] px-4 py-2 text-[13px] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div>
              <p className="text-[10px] text-[var(--muted)] uppercase tracking-wider">
                Allocated
              </p>
              <p className="text-lg font-bold text-[var(--foreground)] tabular-nums">
                {formatCurrency(budget.allocated_cents)}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-[var(--muted)] uppercase tracking-wider">
                Consumed
              </p>
              <p className={cn("text-lg font-bold tabular-nums", textColor)}>
                {formatCurrency(budget.consumed_cents)}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-[var(--muted)] uppercase tracking-wider">
                Remaining
              </p>
              <p className="text-lg font-bold text-[var(--foreground)] tabular-nums">
                {formatCurrency(budget.remaining_cents)}
              </p>
            </div>
          </div>

          <div className="mb-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] text-[var(--muted)]">Usage</span>
              <span className={cn("text-[11px] font-medium tabular-nums", textColor)}>
                {budget.consumed_pct.toFixed(0)}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
              <div
                className={cn("h-full rounded-full transition-all", barColor)}
                style={{ width: `${Math.min(budget.consumed_pct, 100)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-[11px] text-[var(--muted)]">
              <span className="capitalize">{budget.period}</span>
              <span>Alert at {budget.alert_threshold_pct}%</span>
            </div>
            <button
              onClick={onEdit}
              className="rounded-xl border border-[var(--border)] px-3 py-1.5 text-[12px] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition"
            >
              Edit
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function NewBudgetForm({
  entityType,
  entityId,
  entityName,
  onCancel,
  onCreated,
}: {
  entityType: string;
  entityId: string;
  entityName: string;
  onCancel: () => void;
  onCreated: () => void;
}) {
  const queryClient = useQueryClient();
  const { addToast } = useUIStore();
  const [amount, setAmount] = useState(100000);
  const [period, setPeriod] = useState("monthly");
  const [threshold, setThreshold] = useState(80);

  const createMutation = useMutation({
    mutationFn: apiCreateBudget,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
      addToast("success", "Budget created successfully");
      onCreated();
    },
    onError: () => addToast("error", "Failed to create budget"),
  });

  return (
    <div className="rounded-2xl border border-dashed border-[var(--accent)]/30 bg-[var(--panel)] backdrop-blur-xl p-5 space-y-4">
      <h3 className="text-[15px] font-medium text-[var(--foreground)]">
        Create Budget for {entityName}
      </h3>

      <div>
        <label className="block text-[12px] text-[var(--muted)] mb-1.5">
          Allocated Amount
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={1}
            value={amount}
            onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
            className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-[13px] text-[var(--foreground)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none"
          />
          <span className="text-[12px] text-[var(--muted)] tabular-nums">
            {formatCurrency(amount)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-[12px] text-[var(--muted)] mb-1.5">
            Period
          </label>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-[13px] text-[var(--foreground)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none appearance-none"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>
        <div>
          <label className="block text-[12px] text-[var(--muted)] mb-1.5">
            Alert Threshold (%)
          </label>
          <input
            type="number"
            min={1}
            max={100}
            value={threshold}
            onChange={(e) => setThreshold(parseInt(e.target.value) || 0)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-[13px] text-[var(--foreground)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() =>
            createMutation.mutate({
              entity_type: entityType,
              entity_id: entityId,
              allocated_cents: amount,
              period,
              alert_threshold_pct: threshold,
            })
          }
          disabled={createMutation.isPending}
          className="rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2 text-[13px] font-medium text-white shadow hover:brightness-105 transition disabled:opacity-50"
        >
          {createMutation.isPending ? "Creating..." : "Create Budget"}
        </button>
        <button
          onClick={onCancel}
          className="rounded-xl border border-[var(--border)] px-4 py-2 text-[13px] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

export default function BudgetsPage() {
  const queryClient = useQueryClient();
  const { firm } = useAuthStore();
  const { activeScope } = useScopeStore();
  const { addToast } = useUIStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState(0);
  const [editThreshold, setEditThreshold] = useState(0);
  const [showNewBudgetForm, setShowNewBudgetForm] = useState(false);

  const { data: budgets = [], isLoading } = useQuery({
    queryKey: ["budgets"],
    queryFn: () => apiGetBudgets(),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { allocated_cents: number; alert_threshold_pct: number } }) =>
      apiUpdateBudget(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
      addToast("success", "Budget updated successfully");
      setEditingId(null);
    },
    onError: () => addToast("error", "Failed to update budget"),
  });

  const startEdit = (budget: Budget) => {
    setEditingId(budget.id);
    setEditAmount(budget.allocated_cents);
    setEditThreshold(budget.alert_threshold_pct);
  };

  const scopeName = activeScope?.name ?? firm?.name ?? "Acme Corp";

  return (
    <div className="px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-[var(--foreground)]">
            Budgets
          </h1>
          <p className="text-[12px] text-[var(--muted)] mt-0.5">
            Viewing budgets for: {scopeName}
          </p>
        </div>
        {!showNewBudgetForm && (
          <button
            onClick={() => setShowNewBudgetForm(true)}
            className="rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2 text-[13px] font-medium text-white shadow hover:brightness-105 transition"
          >
            New Budget
          </button>
        )}
      </div>

      {showNewBudgetForm && (
        <div className="mb-6">
          <NewBudgetForm
            entityType={activeScope?.type === "org_unit" ? "org_unit" : activeScope?.type === "team" ? "team" : "firm"}
            entityId={activeScope?.id ?? firm?.id ?? "firm_01"}
            entityName={scopeName}
            onCancel={() => setShowNewBudgetForm(false)}
            onCreated={() => setShowNewBudgetForm(false)}
          />
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5">
              <div className="h-3 w-20 bg-white/[0.04] rounded animate-pulse mb-2" />
              <div className="h-5 w-32 bg-white/[0.04] rounded animate-pulse mb-4" />
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div>
                  <div className="h-3 w-12 bg-white/[0.04] rounded animate-pulse mb-1" />
                  <div className="h-6 w-16 bg-white/[0.04] rounded animate-pulse" />
                </div>
                <div>
                  <div className="h-3 w-12 bg-white/[0.04] rounded animate-pulse mb-1" />
                  <div className="h-6 w-16 bg-white/[0.04] rounded animate-pulse" />
                </div>
                <div>
                  <div className="h-3 w-12 bg-white/[0.04] rounded animate-pulse mb-1" />
                  <div className="h-6 w-16 bg-white/[0.04] rounded animate-pulse" />
                </div>
              </div>
              <div className="h-2 w-full bg-white/[0.04] rounded animate-pulse" />
            </div>
          ))}
        </div>
      ) : budgets.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title="No budgets found"
          description="Create a budget to start tracking spend."
          action={{ label: "Create Budget", onClick: () => setShowNewBudgetForm(true) }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              label={
                budget.entity_type === "firm"
                  ? "Firm Budget"
                  : budget.entity_type === "org_unit"
                    ? "Org Unit Budget"
                    : budget.entity_type === "team"
                      ? "Team Budget"
                      : "Budget"
              }
              entityName={
                budget.entity_type === "firm"
                  ? firm?.name ?? "Acme Corp"
                  : budget.entity_id
              }
              entityType={budget.entity_type}
              onEdit={() => startEdit(budget)}
              isEditing={editingId === budget.id}
              editingAmount={editAmount}
              editingThreshold={editThreshold}
              onEditAmountChange={setEditAmount}
              onEditThresholdChange={setEditThreshold}
              onSaveEdit={() =>
                updateMutation.mutate({
                  id: budget.id,
                  data: {
                    allocated_cents: editAmount,
                    alert_threshold_pct: editThreshold,
                  },
                })
              }
              onCancelEdit={() => setEditingId(null)}
              isSaving={updateMutation.isPending}
            />
          ))}
        </div>
      )}
    </div>
  );
}
