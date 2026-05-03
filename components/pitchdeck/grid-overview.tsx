"use client";

import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { usePitchDeck } from "./pitch-deck-context";

export function GridOverview() {
  const { slides, currentIndex, view, goTo, closeGrid } = usePitchDeck();

  return (
    <AnimatePresence>
      {view === "grid" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-40 flex flex-col bg-[color:var(--background)]"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5">
            <h2 className="text-xl font-semibold text-[color:var(--foreground)]">
              Slide Overview
            </h2>
            <button
              type="button"
              onClick={closeGrid}
              className="flex items-center gap-2 rounded-lg border border-[color:var(--border)] px-4 py-2 text-sm font-medium text-[color:var(--muted)] transition hover:text-[color:var(--foreground)]"
            >
              <X className="h-4 w-4" />
              Close Grid
            </button>
          </div>

          {/* Grid */}
          <div className="flex-1 overflow-y-auto px-6 pb-24">
            <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {slides.map((slide, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <motion.button
                    key={slide.id}
                    type="button"
                    onClick={() => goTo(idx)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`group relative flex aspect-video flex-col items-center justify-center overflow-hidden rounded-xl border transition ${
                      isActive
                        ? "border-[color:var(--accent)] ring-1 ring-[color:var(--accent)]"
                        : "border-[color:var(--border)] hover:border-[color:var(--accent)]/60"
                    } bg-[color:var(--panel)]`}
                  >
                    {/* Static placeholder preview area */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-40">
                      <div className="flex flex-col items-center gap-2">
                        <span className="text-4xl font-bold text-[color:var(--muted)]">
                          {idx + 1}
                        </span>
                        <span className="max-w-[80%] text-center text-xs text-[color:var(--muted)]">
                          {slide.title}
                        </span>
                      </div>
                    </div>

                    {/* Hover overlay */}
                    <div className="absolute inset-0 flex items-center justify-center bg-[color:var(--background)]/60 opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                      <span className="rounded-full bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white shadow-lg">
                        Jump to Slide
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
