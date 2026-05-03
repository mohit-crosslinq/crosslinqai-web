"use client";

import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Monitor,
  LayoutGrid,
  Maximize,
  Minimize,
} from "lucide-react";
import { usePitchDeck } from "./pitch-deck-context";

export function ControlPanel() {
  const {
    currentIndex,
    total,
    isPlaying,
    isLocked,
    isFullscreen,
    next,
    prev,
    togglePlay,
    toggleGrid,
    toggleLock,
    toggleFullscreen,
  } = usePitchDeck();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-[color:var(--border)] bg-[color:var(--panel)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6">
        {/* Left: Counter */}
        <div className="flex items-center gap-2 text-sm font-medium text-[color:var(--muted)]">
          <span className="text-[color:var(--foreground)]">
            Slide {currentIndex + 1}
          </span>
          <span>/</span>
          <span>{total}</span>
        </div>

        {/* Center: Nav controls */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous slide"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[color:var(--muted)] transition hover:bg-white/[0.06] hover:text-[color:var(--foreground)]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[color:var(--accent)] transition hover:bg-white/[0.06]"
          >
            {isPlaying ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5" />
            )}
          </button>

          <button
            type="button"
            onClick={next}
            aria-label="Next slide"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[color:var(--muted)] transition hover:bg-white/[0.06] hover:text-[color:var(--foreground)]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Right: View controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLock}
            aria-label="Toggle aspect ratio lock"
            className={`flex h-9 w-9 items-center justify-center rounded-lg border text-[13px] transition ${
              isLocked
                ? "border-[color:var(--accent)] text-[color:var(--accent)]"
                : "border-white/[0.1] text-[color:var(--muted)] hover:text-[color:var(--foreground)]"
            }`}
          >
            <Monitor className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleGrid}
            aria-label="Toggle grid overview"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.1] text-[color:var(--muted)] transition hover:text-[color:var(--foreground)]"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Toggle fullscreen"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.1] text-[color:var(--muted)] transition hover:text-[color:var(--foreground)]"
          >
            {isFullscreen ? (
              <Minimize className="h-4 w-4" />
            ) : (
              <Maximize className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
