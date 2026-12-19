import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";

import type { UserAccount } from "@/lib/gradpass-data";

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

const safeStorage = () => (typeof window !== "undefined" ? window.localStorage : noopStorage);

export interface AuthState {
  user: UserAccount | null;
  token: string | null;
  isAuthenticated: boolean;
  pendingVerificationEmail: string | null;
  hasHydrated: boolean;
  setSession: (user: UserAccount, token: string) => void;
  setPendingVerification: (email: string | null) => void;
  markEmailVerified: () => void;
  updateUser: (patch: Partial<UserAccount>) => void;
  clearSession: () => void;
  setHasHydrated: (hydrated: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      pendingVerificationEmail: null,
      hasHydrated: false,

      setSession: (user, token) =>
        set({
          user,
          token,
          isAuthenticated: true,
          pendingVerificationEmail: user.emailVerified ? null : user.email,
        }),

      setPendingVerification: (email) => set({ pendingVerificationEmail: email }),

      markEmailVerified: () =>
        set((state) => ({
          user: state.user ? { ...state.user, emailVerified: true } : null,
          pendingVerificationEmail: null,
        })),

      updateUser: (patch) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...patch } : null,
        })),

      clearSession: () =>
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          pendingVerificationEmail: null,
        }),

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
    }),
    {
      name: "gradpass-auth",
      storage: createJSONStorage(safeStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        pendingVerificationEmail: state.pendingVerificationEmail,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
