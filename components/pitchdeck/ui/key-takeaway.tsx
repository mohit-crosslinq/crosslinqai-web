import { ReactNode } from "react";

interface KeyTakeawayProps {
  children: ReactNode;
}

export function KeyTakeaway({ children }: KeyTakeawayProps) {
  return (
    <div className="mt-6 flex items-start gap-3 rounded-xl border-l-4 border-[color:var(--accent)] bg-[color:var(--panel)] p-4 sm:p-5">
      <span className="mt-0.5 text-lg text-[color:var(--accent)]">💡</span>
      <p className="text-sm font-medium italic text-[color:var(--foreground)] sm:text-base">
        {children}
      </p>
    </div>
  );
}
