"use client";

import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { Inbox } from "lucide-react";

export interface Column<T> {
  key: string;
  label: string;
  render?: (item: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyMessage?: string;
  emptyIcon?: React.ReactNode;
  onRowClick?: (item: T) => void;
  rowHref?: (item: T) => string;
  idKey?: string;
}

function SkeletonRow({ cols }: { cols: number }) {
  return (
    <tr className="border-b border-[var(--border)]/50">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="py-3 px-4">
          <div className="h-4 rounded-md bg-white/[0.04] animate-pulse" />
        </td>
      ))}
    </tr>
  );
}

export function DataTable<T>({
  columns,
  data,
  loading = false,
  emptyMessage = "No data found",
  emptyIcon,
  onRowClick,
  rowHref,
  idKey = "id",
}: DataTableProps<T>) {
  const router = useRouter();

  if (loading) {
    return (
      <div className="w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel)] backdrop-blur-xl">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-[var(--border)]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    "py-3 px-4 text-left text-[var(--muted)] font-medium",
                    col.className
                  )}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <SkeletonRow key={i} cols={columns.length} />
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-6 rounded-2xl border border-[var(--border)] bg-[var(--panel)] backdrop-blur-xl">
        {emptyIcon || (
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--background)]">
            <Inbox size={24} className="text-[var(--muted)]" />
          </div>
        )}
        <h3 className="text-[15px] font-medium text-[var(--foreground)]">
          {emptyMessage}
        </h3>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel)] backdrop-blur-xl">
      <table className="w-full text-[13px]">
        <thead>
          <tr className="border-b border-[var(--border)]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  "py-3 px-4 text-left text-[var(--muted)] font-medium",
                  col.className
                )}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item) => {
            const href = rowHref?.(item);
            const clickable = !!onRowClick || !!href;

            return (
              <tr
                key={String((item as Record<string, unknown>)[idKey])}
                onClick={() => {
                  if (href) {
                    router.push(href);
                  } else if (onRowClick) {
                    onRowClick(item);
                  }
                }}
                className={cn(
                  "border-b border-[var(--border)]/50 last:border-b-0",
                  clickable && "cursor-pointer hover:bg-white/[0.02]"
                )}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn("py-3 px-4", col.className)}
                  >
                    {col.render
                      ? col.render(item)
                      : String((item as Record<string, unknown>)[col.key] ?? "")}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
