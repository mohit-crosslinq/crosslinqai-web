"use client";

import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle, X } from "lucide-react";

interface ConfirmationDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  destructive?: boolean;
  requireTyping?: string;
}

export function ConfirmationDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  destructive = false,
  requireTyping,
}: ConfirmationDialogProps) {
  const [typed, setTyped] = useState("");

  const handleClose = useCallback(() => {
    setTyped("");
    onClose();
  }, [onClose]);

  if (!open) return null;

  const confirmDisabled = requireTyping ? typed !== requireTyping : false;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />
      <div className="relative w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-2xl backdrop-blur-xl mx-4">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 flex h-7 w-7 items-center justify-center rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition-colors"
        >
          <X size={16} />
        </button>

        <div className="flex items-start gap-3">
          {destructive && (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-500/10">
              <AlertTriangle size={20} className="text-red-400" />
            </div>
          )}
          <div>
            <h3 className="text-[15px] font-semibold text-[var(--foreground)]">
              {title}
            </h3>
            {description && (
              <p className="mt-1 text-[13px] text-[var(--muted)]">
                {description}
              </p>
            )}
          </div>
        </div>

        {requireTyping && (
          <div className="mt-4">
            <p className="text-[12px] text-[var(--muted)] mb-2">
              Type <span className="font-medium text-[var(--foreground)]">{requireTyping}</span> to confirm:
            </p>
            <input
              type="text"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder={requireTyping}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--panel)] px-4 py-2.5 text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none"
            />
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            onClick={handleClose}
            className="rounded-xl border border-[var(--border)] px-4 py-2 text-[13px] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              setTyped("");
              onClose();
            }}
            disabled={confirmDisabled}
            className={cn(
              "rounded-xl px-4 py-2 text-[13px] font-medium transition shadow",
              confirmDisabled
                ? "bg-[var(--border)]/10 text-[var(--muted)] cursor-not-allowed"
                : destructive
                  ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                  : "bg-gradient-to-r from-[#3b82f6] to-[#6366f1] text-white hover:brightness-105"
            )}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
