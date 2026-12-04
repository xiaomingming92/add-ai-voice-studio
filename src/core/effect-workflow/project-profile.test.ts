import { describe, expect, it } from "vitest";

import { parseEffectProjectProfile } from "@/core/effect-workflow/project-profile";

describe("effect project profile", () => {
  it("parses active plugin and policy snapshots", () => {
    const result = parseEffectProjectProfile({
      schemaVersion: 1,
      activePluginId: "ai-visual-entity",
      pluginIds: ["ai-visual-entity"],
      policySnapshots: [
        {
          namespace: "ai-visual-entity.presets",
          version: 1,
          source: "builtin",
        },
      ],
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.profile.activePluginId).toBe("ai-visual-entity");
    }
  });

  it("fails closed for an invalid profile", () => {
    expect(
      parseEffectProjectProfile({
        schemaVersion: 1,
        activePluginId: "ai-visual-entity",
        pluginIds: [],
        policySnapshots: [],
      }),
    ).toEqual({ ok: false, code: "INVALID_PROJECT_PROFILE" });
  });
});
