"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { apiGetTransactions } from "@/lib/api-client";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { DataTable, Column } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import type { Transaction } from "@/lib/types";

export default function TransactionsPage() {
  const [typeFilter, setTypeFilter] = useState("");

  const { data: txnData, isLoading } = useQuery({
    queryKey: ["transactions", typeFilter],
    queryFn: () => apiGetTransactions({ page: 1, per_page: 50 }),
  });

  const transactions = txnData?.data ?? [];
  const filtered = typeFilter
    ? transactions.filter((t) => t.type === typeFilter)
    : transactions;

  const columns: Column<Transaction>[] = [
    {
      key: "created_at",
      label: "Date",
      render: (t) => (
        <span className="text-[var(--muted)] whitespace-nowrap">
          {formatDate(t.created_at)}
        </span>
      ),
    },
    {
      key: "type",
      label: "Type",
      render: (t) => {
        const labels: Record<string, string> = {
          purchase: "Purchase",
          refund: "Refund",
          usage_deduction: "Usage Deduction",
          credit: "Credit",
          adjustment: "Adjustment",
        };
        return (
          <StatusBadge
            status={labels[t.type] || t.type}
            className={cn(
              t.type === "purchase" && "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
              t.type === "usage_deduction" && "bg-amber-500/10 text-amber-400 border-amber-500/20",
              t.type === "refund" && "bg-blue-500/10 text-blue-400 border-blue-500/20"
            )}
          />
        );
      },
    },
    {
      key: "amount_cents",
      label: "Amount",
      render: (t) => (
        <span
          className={cn(
            "font-mono font-medium",
            t.amount_cents > 0 ? "text-emerald-400" : "text-red-400"
          )}
        >
          {t.amount_cents > 0 ? "+" : ""}
          {formatCurrency(t.amount_cents)}
        </span>
      ),
    },
    {
      key: "balance_before_cents",
      label: "Balance Before",
      render: (t) => (
        <span className="font-mono text-[var(--muted)]">
          {formatCurrency(t.balance_before_cents)}
        </span>
      ),
    },
    {
      key: "balance_after_cents",
      label: "Balance After",
      render: (t) => (
        <span className="font-mono text-[var(--foreground)]">
          {formatCurrency(t.balance_after_cents)}
        </span>
      ),
    },
    {
      key: "description",
      label: "Description",
      render: (t) => (
        <span className="text-[var(--foreground)]">{t.description}</span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (t) => <StatusBadge status={t.status} />,
    },
  ];

  return (
    <div className="px-6 py-6 space-y-5">
      <div className="flex items-center gap-3">
        <Link
          href="/wallet"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition-colors"
        >
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-[18px] font-semibold text-[var(--foreground)] tracking-tight">
            Transaction History
          </h1>
          <p className="text-[13px] text-[var(--muted)] mt-0.5">
            Full history of all credit and usage transactions
          </p>
        </div>
      </div>

      {/* Type Filter */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setTypeFilter("")}
          className={cn(
            "rounded-xl border px-3 py-1.5 text-[12px] transition-colors",
            !typeFilter
              ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
              : "border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--foreground)]"
          )}
        >
          All
        </button>
        {["purchase", "usage_deduction", "refund", "credit", "adjustment"].map(
          (type) => (
            <button
              key={type}
              onClick={() => setTypeFilter(type)}
              className={cn(
                "rounded-xl border px-3 py-1.5 text-[12px] capitalize transition-colors",
                typeFilter === type
                  ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--foreground)]"
              )}
            >
              {type.replace(/_/g, " ")}
            </button>
          )
        )}
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        loading={isLoading}
        emptyMessage="No transactions found"
        idKey="id"
      />
    </div>
  );
}
