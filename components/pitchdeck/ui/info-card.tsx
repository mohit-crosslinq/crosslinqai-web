import { ReactNode } from "react";

interface InfoCardProps {
  icon?: ReactNode;
  title: string;
  children: ReactNode;
  highlight?: boolean;
}

export function InfoCard({ icon, title, children, highlight }: InfoCardProps) {
  return (
    <div
      className={`relative flex flex-col gap-4 rounded-xl border p-5 sm:p-6 ${
        highlight
          ? "border-[color:var(--accent)]/50 bg-[color:var(--accent)]/5"
          : "border-[color:var(--border)] bg-[color:var(--panel)]"
      }`}
    >
      <div className="flex items-center gap-3">
        {icon && (
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[color:var(--border)] bg-[color:var(--background)] text-[color:var(--accent)]">
            {icon}
          </div>
        )}
        <h3 className="text-base font-semibold text-[color:var(--foreground)] sm:text-lg">
          {title}
        </h3>
      </div>
      <div className="text-sm leading-relaxed text-[color:var(--muted)] sm:text-base">
        {children}
      </div>
    </div>
  );
}
