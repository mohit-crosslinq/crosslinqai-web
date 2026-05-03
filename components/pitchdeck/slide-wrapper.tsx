"use client";

import { ReactNode } from "react";
import { usePitchDeck } from "./pitch-deck-context";

export function SlideWrapper({ children }: { children: ReactNode }) {
  const { isLocked } = usePitchDeck();

  return (
    <div className="relative flex h-[calc(100dvh-64px)] w-full items-center justify-center overflow-hidden px-3 pt-14 pb-3 sm:px-5 sm:pt-16 sm:pb-4">
      {isLocked ? (
        <div className="relative flex w-full max-w-[1600px] items-center justify-center">
          <div className="aspect-video w-full max-h-full overflow-hidden rounded-xl border border-[color:var(--border)] bg-[color:var(--panel)] shadow-2xl">
            <div className="h-full w-full overflow-y-auto p-8 sm:p-12">
              {children}
            </div>
          </div>
        </div>
      ) : (
        <div className="h-full w-full max-w-[1280px] overflow-y-auto">
          {children}
        </div>
      )}
    </div>
  );
}
