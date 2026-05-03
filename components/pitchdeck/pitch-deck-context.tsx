"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export interface SlideDef {
  id: string;
  title: string;
  component: React.FC;
}

interface PitchDeckState {
  slides: SlideDef[];
  currentIndex: number;
  total: number;
  view: "slide" | "grid";
  isPlaying: boolean;
  isLocked: boolean;
  isFullscreen: boolean;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  togglePlay: () => void;
  toggleGrid: () => void;
  closeGrid: () => void;
  toggleLock: () => void;
  toggleFullscreen: () => void;
}

const PitchDeckContext = createContext<PitchDeckState | null>(null);

const INTERVAL_MS = 10000;

export function PitchDeckProvider({
  children,
  slides,
}: {
  children: React.ReactNode;
  slides: SlideDef[];
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [view, setView] = useState<"slide" | "grid">("slide");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const total = slides.length;

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const next = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1 >= total ? 0 : prev + 1));
  }, [total]);

  const prev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 < 0 ? total - 1 : prev - 1));
  }, [total]);

  const goTo = useCallback(
    (index: number) => {
      if (index >= 0 && index < total) {
        setCurrentIndex(index);
        setView("slide");
      }
    },
    [total]
  );

  const togglePlay = useCallback(() => {
    setIsPlaying((p) => !p);
  }, []);

  const toggleGrid = useCallback(() => {
    setView((v) => (v === "grid" ? "slide" : "grid"));
  }, []);

  const closeGrid = useCallback(() => {
    setView("slide");
  }, []);

  const toggleLock = useCallback(() => {
    setIsLocked((l) => !l);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handler = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentIndex((prev) => {
          const nextIndex = prev + 1;
          if (nextIndex >= total) {
            // stop at end or loop? let's loop back to 0
            return 0;
          }
          return nextIndex;
        });
      }, INTERVAL_MS);
    } else {
      clearTimer();
    }
    return () => clearTimer();
  }, [isPlaying, total, clearTimer]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (view === "grid") {
        if (e.key === "Escape") {
          closeGrid();
        }
        return;
      }
      switch (e.key) {
        case "ArrowRight":
        case " ":
          e.preventDefault();
          next();
          break;
        case "ArrowLeft":
          e.preventDefault();
          prev();
          break;
        case "f":
          toggleFullscreen();
          break;
        case "Escape":
          if (document.fullscreenElement) {
            document.exitFullscreen();
          }
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, next, prev, closeGrid, toggleFullscreen]);

  const value = useMemo<PitchDeckState>(
    () => ({
      slides,
      currentIndex,
      total,
      view,
      isPlaying,
      isLocked,
      isFullscreen,
      next,
      prev,
      goTo,
      togglePlay,
      toggleGrid,
      closeGrid,
      toggleLock,
      toggleFullscreen,
    }),
    [
      slides,
      currentIndex,
      total,
      view,
      isPlaying,
      isLocked,
      isFullscreen,
      next,
      prev,
      goTo,
      togglePlay,
      toggleGrid,
      closeGrid,
      toggleLock,
      toggleFullscreen,
    ]
  );

  return (
    <PitchDeckContext.Provider value={value}>
      {children}
    </PitchDeckContext.Provider>
  );
}

export function usePitchDeck() {
  const ctx = useContext(PitchDeckContext);
  if (!ctx) throw new Error("usePitchDeck must be used within PitchDeckProvider");
  return ctx;
}
