"use client";

import Link from "next/link";
import { CrosslinqMark } from "@/components/crosslinq-logo";
import { useTheme } from "@/components/theme-provider";
import { motion } from "framer-motion";

const links = [
  { label: "ArcChat", href: "#" },
  { label: "Dashboard", href: "/login" },
  { label: "Pricing", href: "#" },
  { label: "Docs", href: "#" },
];

export function SiteNav() {
  const { theme, toggle } = useTheme();

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-40 border-b border-white/[0.08] bg-[color:var(--background)]/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)]"
        >
          <CrosslinqMark size={34} />
          <span className="hidden text-[15px] font-semibold tracking-tight text-[color:var(--foreground)] sm:inline">
            Crosslinq
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map(({ label, href }) => (
            <Link
              key={label}
              href={href}
              className="rounded-lg px-3 py-2 font-sans text-[13px] text-[color:var(--muted)] transition-colors hover:bg-white/[0.05] hover:text-[color:var(--foreground)]"
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="hidden rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#6366f1] px-4 py-2 font-sans text-[13px] font-semibold text-white shadow-[0_8px_32px_-8px_rgba(59,130,246,0.55)] transition hover:brightness-105 sm:inline-flex"
          >
            Sign In
          </Link>

          <button
            type="button"
            onClick={toggle}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.1] bg-[color:var(--panel)] text-[13px] text-[color:var(--muted)] transition hover:border-[color:var(--accent)] hover:text-[color:var(--foreground)]"
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>
        </div>
      </div>
    </motion.header>
  );
}
