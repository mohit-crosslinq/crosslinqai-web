import { ReactNode } from "react";

interface SlideShellProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function SlideShell({ title, subtitle, children, footer }: SlideShellProps) {
  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[color:var(--foreground)] sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-3 text-lg text-[color:var(--accent)] sm:text-xl">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex-1 py-8">{children}</div>

      {footer && <div className="mt-auto">{footer}</div>}
    </div>
  );
}
