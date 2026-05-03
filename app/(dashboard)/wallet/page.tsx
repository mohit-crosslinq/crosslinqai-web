"use client";

import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { CreditCard, TrendingUp, TrendingDown, ArrowRight } from "lucide-react";
import {
  apiGetWallet,
  apiPurchaseCredits,
  apiVerifyPayment,
  apiGetTransactions,
} from "@/lib/api-client";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { useUIStore } from "@/stores/ui-store";
import { DataTable, Column } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import type { Transaction } from "@/lib/types";

const CREDIT_PACKS = [
  { amount_cents: 10_000_00, label: "$100", tokens: "100K" },
  { amount_cents: 50_000_00, label: "$500", tokens: "550K" },
  { amount_cents: 100_000_00, label: "$1,000", tokens: "1.2M" },
  { amount_cents: 500_000_00, label: "$5,000", tokens: "6.5M" },
];

export default function WalletPage() {
  const queryClient = useQueryClient();
  const addToast = useUIStore((s) => s.addToast);
  const [selectedPack, setSelectedPack] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState("");

  const { data: wallet, isLoading: walletLoading } = useQuery({
    queryKey: ["wallet"],
    queryFn: apiGetWallet,
    refetchInterval: 15000,
  });

  const { data: txnData, isLoading: txnLoading } = useQuery({
    queryKey: ["transactions", "recent"],
    queryFn: () => apiGetTransactions({ page: 1, per_page: 5 }),
  });
  const recentTransactions = txnData?.data ?? [];

  const purchaseMutation = useMutation({
    mutationFn: apiPurchaseCredits,
    onSuccess: async (order) => {
      const mockPaymentId = `pay_mock_${Date.now()}`;
      const mockSignature = "mock_signature_hash";
      const result = await apiVerifyPayment({
        pg_payment_id: mockPaymentId,
        pg_order_id: order.order_id,
        pg_signature: mockSignature,
      });
      if (result.success) {
        addToast(
          "success",
          `Payment successful! ${formatCurrency(result.transaction.amount_cents)} added.`
        );
        queryClient.invalidateQueries({ queryKey: ["wallet"] });
        queryClient.invalidateQueries({ queryKey: ["transactions"] });
        setSelectedPack(null);
        setCustomAmount("");
      }
    },
    onError: () => {
      addToast("error", "Payment failed. Please try again.");
    },
  });

  const handlePurchase = useCallback(() => {
    const amount = selectedPack ?? Number(customAmount) * 100;
    if (!amount || amount <= 0) return;
    purchaseMutation.mutate({
      amount_cents: amount,
      currency: "USD",
    });
  }, [selectedPack, customAmount, purchaseMutation]);

  const packAmount = selectedPack ?? (customAmount ? Number(customAmount) * 100 : 0);
  const canPurchase = packAmount > 0;

  const consumedPct =
    wallet && wallet.lifetime_purchased_cents > 0
      ? (wallet.lifetime_consumed_cents / wallet.lifetime_purchased_cents) * 100
      : 0;

  const txnColumns: Column<Transaction>[] = [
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
        return (
          <StatusBadge
            status={t.type.replace(/_/g, " ")}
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
      key: "balance_after_cents",
      label: "Balance After",
      render: (t) => (
        <span className="font-mono text-[var(--muted)]">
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
  ];

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[18px] font-semibold text-[var(--foreground)] tracking-tight">
            Wallet & Billing
          </h1>
          <p className="text-[13px] text-[var(--muted)] mt-0.5">
            Manage credits and view transactions
          </p>
        </div>
        <Link
          href="/wallet/transactions"
          className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--panel)] px-4 py-2 text-[13px] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
        >
          All Transactions
          <ArrowRight size={14} />
        </Link>
      </div>

      {/* Balance Card */}
      {walletLoading ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 animate-pulse h-48" />
      ) : wallet ? (
        <div className="rounded-2xl border border-[var(--border)] bg-gradient-to-br from-[var(--accent)]/10 to-transparent p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[13px] text-[var(--muted)]">Current Balance</p>
              <p className="text-[36px] font-bold text-[var(--foreground)] tracking-tight font-mono mt-1">
                {formatCurrency(wallet.balance_cents)}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--accent)]/20 bg-[var(--accent)]/10">
              <CreditCard size={22} className="text-[var(--accent)]" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-5 text-[13px]">
            <div>
              <p className="text-[var(--muted)]">
                <TrendingUp size={12} className="inline mr-1 text-emerald-400" />
                Lifetime Purchased
              </p>
              <p className="font-mono text-[var(--foreground)] font-medium mt-0.5">
                {formatCurrency(wallet.lifetime_purchased_cents)}
              </p>
            </div>
            <div>
              <p className="text-[var(--muted)]">
                <TrendingDown size={12} className="inline mr-1 text-amber-400" />
                Lifetime Consumed
              </p>
              <p className="font-mono text-[var(--foreground)] font-medium mt-0.5">
                {formatCurrency(wallet.lifetime_consumed_cents)}
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-[11px] mb-1.5">
              <span className="text-[var(--muted)]">Consumed</span>
              <span className="font-mono text-[var(--muted)]">
                {consumedPct.toFixed(1)}%
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-[var(--border)]/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[#6366f1]"
                style={{ width: `${Math.min(consumedPct, 100)}%` }}
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* Credit Purchase Section */}
      <div>
        <h2 className="text-[15px] font-medium text-[var(--foreground)] mb-3">
          Purchase Credits
        </h2>

        {/* Pack Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {CREDIT_PACKS.map((pack) => (
            <button
              key={pack.amount_cents}
              onClick={() => {
                setSelectedPack(pack.amount_cents);
                setCustomAmount("");
              }}
              className={cn(
                "rounded-xl border bg-[var(--panel)] p-4 text-center cursor-pointer transition hover:border-[var(--accent)]",
                selectedPack === pack.amount_cents
                  ? "border-[var(--accent)] ring-1 ring-[var(--accent)]/30"
                  : "border-[var(--border)]"
              )}
            >
              <p className="text-[18px] font-bold text-[var(--foreground)] font-mono">
                {pack.label}
              </p>
              <p className="text-[12px] text-[var(--muted)] mt-1">
                ~{pack.tokens} tokens
              </p>
            </button>
          ))}
        </div>

        {/* Custom Amount */}
        <div className="mt-3 flex items-center gap-3">
          <div className="relative flex-1 max-w-[200px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-[var(--muted)]">
              $
            </span>
            <input
              type="number"
              placeholder="Custom..."
              value={customAmount}
              onChange={(e) => {
                setCustomAmount(e.target.value);
                setSelectedPack(null);
              }}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--panel)] pl-8 pr-3 py-2 text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted)] outline-none focus:border-[var(--accent)]"
            />
          </div>
          <button
            onClick={handlePurchase}
            disabled={!canPurchase || purchaseMutation.isPending}
            className={cn(
              "rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-5 py-2 text-[13px] font-medium text-white shadow transition",
              (!canPurchase || purchaseMutation.isPending)
                ? "opacity-50 cursor-not-allowed"
                : "hover:brightness-105"
            )}
          >
            {purchaseMutation.isPending
              ? "Processing..."
              : canPurchase
                ? `Pay ${formatCurrency(packAmount)}`
                : "Proceed to Pay"}
          </button>
        </div>
      </div>

      {/* Recent Transactions */}
      <div>
        <h2 className="text-[15px] font-medium text-[var(--foreground)] mb-3">
          Recent Transactions
        </h2>
        <DataTable
          columns={txnColumns}
          data={recentTransactions}
          loading={txnLoading}
          emptyMessage="No transactions yet"
          idKey="id"
        />
      </div>
    </div>
  );
}
