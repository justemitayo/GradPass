import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";

import type { Tool, ToolVariant, WorkspaceItem } from "@/lib/gradpass-data";

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

const safeStorage = () => (typeof window !== "undefined" ? window.localStorage : noopStorage);

export function makeWorkspaceKey(toolId: string, variantId: string): string {
  return `${toolId}::${variantId}`;
}

export interface AddWorkspacePayload {
  tool: Pick<Tool, "id" | "courses" | "variants">;
  variant?: ToolVariant;
  hours?: number;
  seats?: number;
  course?: string;
}

export interface WorkspaceState {
  items: WorkspaceItem[];
  hasHydrated: boolean;
  addItem: (payload: AddWorkspacePayload) => WorkspaceItem | null;
  removeItem: (key: string) => void;
  updateHours: (key: string, delta: number) => void;
  updateSeats: (key: string, delta: number, maxSeats?: number) => void;
  updateCourse: (key: string, course: string | undefined) => void;
  clearWorkspace: () => void;
  setHasHydrated: (hydrated: boolean) => void;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,

      addItem: ({ tool, variant, hours, seats = 1, course }) => {
        const chosen = variant ?? tool.variants[0];
        if (!chosen) return null;

        const key = makeWorkspaceKey(tool.id, chosen.id);
        const existing = get().items.find((item) => item.key === key);
        const resolvedHours = clamp(hours ?? chosen.defaultHours, 1, 12);
        const resolvedSeats = clamp(seats, 1, chosen.maxSeats);
        const resolvedCourse = course ?? tool.courses[0];

        if (existing) {
          const updated: WorkspaceItem = {
            ...existing,
            hours: clamp(existing.hours + resolvedHours, 1, 12),
            seats: clamp(existing.seats, 1, chosen.maxSeats),
            ...(resolvedCourse ? { course: resolvedCourse } : {}),
          };
          set((state) => ({
            items: state.items.map((item) => (item.key === key ? updated : item)),
          }));
          return updated;
        }

        const next: WorkspaceItem = {
          key,
          toolId: tool.id,
          variantId: chosen.id,
          variantLabel: chosen.label,
          mode: chosen.mode,
          hours: resolvedHours,
          seats: resolvedSeats,
          ...(resolvedCourse ? { course: resolvedCourse } : {}),
        };
        set((state) => ({ items: [...state.items, next] }));
        return next;
      },

      removeItem: (key) =>
        set((state) => ({
          items: state.items.filter((item) => item.key !== key),
        })),

      updateHours: (key, delta) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.key === key ? { ...item, hours: clamp(item.hours + delta, 1, 12) } : item,
          ),
        })),

      updateSeats: (key, delta, maxSeats = 6) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.key === key ? { ...item, seats: clamp(item.seats + delta, 1, maxSeats) } : item,
          ),
        })),

      updateCourse: (key, course) =>
        set((state) => ({
          items: state.items.map((item) => {
            if (item.key !== key) return item;
            if (!course) {
              const { course: _omit, ...rest } = item;
              return rest;
            }
            return { ...item, course };
          }),
        })),

      clearWorkspace: () => set({ items: [] }),

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
    }),
    {
      name: "gradpass-workspace-queue",
      storage: createJSONStorage(safeStorage),
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

export const selectTotalItems = (state: WorkspaceState) => state.items.length;
export const selectTotalHours = (state: WorkspaceState) =>
  state.items.reduce((sum, item) => sum + item.hours, 0);
export const selectTotalSeats = (state: WorkspaceState) =>
  state.items.reduce((sum, item) => sum + item.seats, 0);
