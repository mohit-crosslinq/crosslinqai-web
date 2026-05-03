"use client";

import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useUIStore } from "@/stores/ui-store";
import {
  ChevronRight,
  Home,
} from "lucide-react";

export function TopBar() {
  const pathname = usePathname();
  const { firm } = useAuthStore();
  const { setSidebarMobileOpen } = useUIStore();

  const segments = pathname.split("/").filter(Boolean);

  const breadcrumbs = segments.map((seg, i) => {
    const href = "/" + segments.slice(0, i + 1).join("/");
    const label = seg
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    return { label, href };
  });

  return (
    <header className="flex h-14 items-center gap-4 border-b border-[var(--border)] px-4 lg:px-6 bg-[var(--background)]/80 backdrop-blur-xl">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-[12px] text-[var(--muted)]">
        <Home size={13} className="shrink-0" />
        <span className="text-[var(--muted)]/40">/</span>
        <span className="font-medium text-[var(--foreground)]">
          {firm?.name}
        </span>
        {breadcrumbs.slice(1).map((crumb, i) => (
          <span key={crumb.href} className="flex items-center gap-1.5">
            <ChevronRight size={12} className="text-[var(--muted)]/40" />
            <span
              className={cn(
                i === breadcrumbs.length - 2
                  ? "font-medium text-[var(--foreground)]"
                  : "text-[var(--muted)]"
              )}
            >
              {crumb.label}
            </span>
          </span>
        ))}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right actions */}
      <div className="flex items-center gap-2" />
    </header>
  );
}
