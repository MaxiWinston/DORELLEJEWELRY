"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { apiFetch, User } from "./api";

interface AuthState {
  access: string | null;
  refresh: string | null;
  user: User | null;
  setSession: (access: string, refresh: string, user: User) => void;
  setUser: (user: User | null) => void;
  refreshProfile: () => Promise<User | null>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      access: null,
      refresh: null,
      user: null,
      setSession: (access, refresh, user) => set({ access, refresh, user }),
      setUser: (user) => set({ user }),
      refreshProfile: async () => {
        if (!get().access) return null;
        try {
          const user = await apiFetch<User>("/auth/me/");
          set({ user });
          return user;
        } catch {
          return null;
        }
      },
      logout: () => set({ access: null, refresh: null, user: null }),
    }),
    {
      name: "maison-auth",
    }
  )
);
