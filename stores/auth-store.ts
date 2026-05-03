"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User, Firm } from "@/lib/types";

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: User | null;
  firm: Firm | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setAuth: (token: string, refreshToken: string, user: User, firm: Firm) => void;
  setUser: (user: User) => void;
  clearAuth: () => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      refreshToken: null,
      user: null,
      firm: null,
      isLoading: true,
      isAuthenticated: false,
      setAuth: (token, refreshToken, user, firm) =>
        set({
          token,
          refreshToken,
          user,
          firm,
          isAuthenticated: true,
          isLoading: false,
        }),
      setUser: (user) => set({ user }),
      clearAuth: () =>
        set({
          token: null,
          refreshToken: null,
          user: null,
          firm: null,
          isAuthenticated: false,
          isLoading: false,
        }),
      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: "crosslinq-auth",
      partialize: (state) => ({
        token: state.token,
        refreshToken: state.refreshToken,
        user: state.user,
        firm: state.firm,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
