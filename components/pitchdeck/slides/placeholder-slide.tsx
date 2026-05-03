"use client";

import { SlideShell } from "../ui/slide-shell";

interface PlaceholderSlideProps {
  title: string;
}

export default function PlaceholderSlide({ title }: PlaceholderSlideProps) {
  return (
    <SlideShell title={title}>
      <div className="flex h-full items-center justify-center">
        <div className="rounded-xl border border-dashed border-[color:var(--border)] bg-[color:var(--panel)] px-8 py-6 text-center">
          <p className="text-lg font-medium text-[color:var(--muted)]">
            Coming soon
          </p>
          <p className="mt-1 text-sm text-[color:var(--muted)]">
            This slide is under construction.
          </p>
        </div>
      </div>
    </SlideShell>
  );
}
