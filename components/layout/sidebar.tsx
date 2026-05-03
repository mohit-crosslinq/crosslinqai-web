"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/stores/ui-store";
import { useAuthStore } from "@/stores/auth-store";
import {
  LayoutDashboard,
  Building2,
  Users,
  User,
  Bot,
  Activity,
  Shield,
  Wallet,
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { CrosslinqMark } from "@/components/crosslinq-logo";
import { useTheme } from "@/components/theme-provider";
import { ScopeSelector } from "./scope-selector";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Org Units", href: "/org-units", icon: Building2 },
  { label: "Teams", href: "/teams", icon: Users },
  { label: "Individuals", href: "/individuals", icon: User },
  { label: "Agents", href: "/agents", icon: Bot },
  { label: "Telemetry", href: "/telemetry", icon: Activity },
  { label: "Models", href: "/models", icon: Shield },
  { label: "Wallet", href: "/wallet", icon: Wallet },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, sidebarMobileOpen, setSidebarCollapsed, setSidebarMobileOpen } =
    useUIStore();
  const { user, firm, clearAuth } = useAuthStore();
  const { theme, toggle } = useTheme();

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard" || pathname === "/dashboard/";
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile overlay */}
      {sidebarMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarMobileOpen(false)}
        />
      )}

      {/* Mobile toggle */}
      <button
        onClick={() => setSidebarMobileOpen(!sidebarMobileOpen)}
        className="fixed top-4 left-4 z-50 flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] md:hidden"
      >
        {sidebarMobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[var(--border)] bg-[var(--background)]/95 backdrop-blur-xl transition-all duration-300 ease-out",
          "md:relative",
          sidebarCollapsed && !sidebarMobileOpen ? "w-[68px]" : "w-[260px]",
          sidebarMobileOpen
            ? "translate-x-0"
            : "-translate-x-full md:translate-x-0"
        )}
      >
        {/* Logo */}
        <div
          className={cn(
            "flex items-center h-14 border-b border-[var(--border)] px-4 shrink-0",
            sidebarCollapsed && !sidebarMobileOpen ? "justify-center" : "justify-between"
          )}
        >
          <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0">
            <CrosslinqMark size={28} />
            {(!sidebarCollapsed || sidebarMobileOpen) && (
              <span className="text-[15px] font-semibold tracking-tight text-[var(--foreground)]">
                Crosslinq
              </span>
            )}
          </Link>

          {/* Collapse toggle - desktop only */}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden md:flex h-7 w-7 items-center justify-center rounded-md text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition-colors"
          >
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {navItems.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setSidebarMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all duration-150",
                "hover:bg-[var(--accent)]/8 hover:text-[var(--foreground)]",
                isActive(href)
                  ? "bg-[var(--accent)]/12 text-[var(--accent)]"
                  : "text-[var(--muted)]",
                sidebarCollapsed && !sidebarMobileOpen && "justify-center px-0"
              )}
            >
              <Icon size={18} className="shrink-0" />
              {(!sidebarCollapsed || sidebarMobileOpen) && <span>{label}</span>}
              {isActive(href) && (!sidebarCollapsed || sidebarMobileOpen) && (
                <div className="ml-auto h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              )}
            </Link>
          ))}
        </nav>

        {/* Scope selector */}
        {(!sidebarCollapsed || sidebarMobileOpen) && (
          <div className="border-t border-[var(--border)] px-2 py-2">
            <ScopeSelector />
          </div>
        )}

        {/* User section */}
        <div
          className={cn(
            "border-t border-[var(--border)] p-2",
            sidebarCollapsed && !sidebarMobileOpen && "flex justify-center"
          )}
        >
          {(!sidebarCollapsed || sidebarMobileOpen) ? (
            <div className="flex items-center gap-3 px-2 py-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[13px] font-semibold text-[var(--accent)] shrink-0">
                {user?.name?.charAt(0) || "U"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-[var(--foreground)] truncate">
                  {user?.name || "User"}
                </p>
                <p className="text-[11px] text-[var(--muted)] truncate">
                  {firm?.name || "Firm"}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={toggle}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-white/5 transition-colors"
                  aria-label="Toggle theme"
                >
                  {theme === "dark" ? "☀" : "☾"}
                </button>
                <button
                  onClick={clearAuth}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  aria-label="Sign out"
                >
                  <LogOut size={14} />
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={clearAuth}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors"
              aria-label="Sign out"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
