import { describe, expect, it } from "vitest";

import { createStudioComposition } from "@/plugins/composition";

describe("studio composition", () => {
  it("activates the profile-selected plugin through the registry", () => {
    const composition = createStudioComposition();

    expect(composition.profile.activePluginId).toBe(
      composition.bundle.manifest.id,
    );
    expect(composition.activeAdapter.manifest).toEqual(
      composition.bundle.manifest,
    );
    expect(composition.activeAdapter.runtime.current()).toMatchObject({
      pluginId: "ai-visual-entity",
      pluginVersion: "1.0.0",
      stateId: "idle",
    });
    expect(composition.bundle.workflow.states).toHaveLength(7);
    expect(composition.bundle.parameters).toHaveLength(34);
    expect(Object.keys(composition.visualPolicy.animation.states)).toEqual(
      composition.visualPolicy.canonicalStates,
    );
  });

  it("validates profile policy against Caijuehub generated rules", () => {
    const composition = createStudioComposition();
    const canonical = composition.visualPolicy.canonicalStates;

    expect(composition.bundle.workflow.states.map((state) => state.id)).toEqual(
      canonical,
    );
    expect(composition.profile.policySnapshots).toContainEqual({
      namespace: "ai-visual-entity.presets",
      version: 1,
      source: "builtin",
    });
  });
});
