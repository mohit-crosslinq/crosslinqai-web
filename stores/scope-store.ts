"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ActiveScope, ScopeType } from "@/lib/types";

interface ScopeState {
  activeScope: ActiveScope | null;
  setScope: (scope: ActiveScope | null) => void;
  clearScope: () => void;
}

export const useScopeStore = create<ScopeState>()(
  persist(
    (set) => ({
      activeScope: null,
      setScope: (scope) => set({ activeScope: scope }),
      clearScope: () => set({ activeScope: null }),
    }),
    {
      name: "crosslinq-scope",
    }
  )
);
