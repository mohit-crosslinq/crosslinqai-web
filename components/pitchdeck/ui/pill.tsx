interface PillProps {
  children: string;
}

export function Pill({ children }: PillProps) {
  return (
    <span className="inline-flex items-center rounded-full border border-[color:var(--border)] bg-[color:var(--panel)] px-3 py-1 text-xs font-medium text-[color:var(--foreground)] sm:text-sm">
      {children}
    </span>
  );
}
