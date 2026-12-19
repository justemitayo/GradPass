import { beforeEach, describe, expect, it } from "vitest";

import { getTool } from "@/lib/gradpass-data";
import {
  selectTotalHours,
  selectTotalItems,
  selectTotalSeats,
  useWorkspaceStore,
} from "@/stores/workspace-store";

describe("useWorkspaceStore", () => {
  beforeEach(() => {
    useWorkspaceStore.getState().clearWorkspace();
  });

  it("adds a tool with default variant and updates totals", () => {
    const autocad = getTool("autocad");
    expect(autocad).toBeDefined();
    if (!autocad) return;

    useWorkspaceStore.getState().addItem({ tool: autocad });
    const state = useWorkspaceStore.getState();

    expect(selectTotalItems(state)).toBe(1);
    expect(selectTotalHours(state)).toBe(2);
    expect(selectTotalSeats(state)).toBe(1);
  });

  it("merges hours when adding the same tool and variant twice", () => {
    const matlab = getTool("matlab");
    expect(matlab).toBeDefined();
    if (!matlab) return;

    useWorkspaceStore.getState().addItem({ tool: matlab, hours: 3 });
    useWorkspaceStore.getState().addItem({ tool: matlab, hours: 2 });

    const state = useWorkspaceStore.getState();
    expect(state.items).toHaveLength(1);
    expect(state.items[0]?.hours).toBe(5);
  });

  it("keeps distinct variants as separate queue items", () => {
    const autocad = getTool("autocad");
    expect(autocad).toBeDefined();
    if (!autocad) return;

    const cloud = autocad.variants[0];
    const lab = autocad.variants[2];
    expect(cloud).toBeDefined();
    expect(lab).toBeDefined();
    if (!cloud || !lab) return;

    useWorkspaceStore.getState().addItem({ tool: autocad, variant: cloud });
    useWorkspaceStore.getState().addItem({ tool: autocad, variant: lab, seats: 3 });

    const state = useWorkspaceStore.getState();
    expect(selectTotalItems(state)).toBe(2);
    expect(selectTotalSeats(state)).toBe(4);
  });

  it("clamps hours and seats and supports removal", () => {
    const arcgis = getTool("arcgis");
    expect(arcgis).toBeDefined();
    if (!arcgis) return;

    const added = useWorkspaceStore.getState().addItem({ tool: arcgis, hours: 1, seats: 1 });
    expect(added).not.toBeNull();
    if (!added) return;

    useWorkspaceStore.getState().updateHours(added.key, -5);
    expect(useWorkspaceStore.getState().items[0]?.hours).toBe(1);

    useWorkspaceStore.getState().updateHours(added.key, 20);
    expect(useWorkspaceStore.getState().items[0]?.hours).toBe(12);

    useWorkspaceStore.getState().removeItem(added.key);
    expect(useWorkspaceStore.getState().items).toHaveLength(0);
  });
});
