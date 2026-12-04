import { describe, expect, it } from "vitest";

import { parseEffectProjectProfile } from "@/core/effect-workflow/project-profile";

describe("effect project profile", () => {
  it("parses active plugin and policy snapshots", () => {
    const result = parseEffectProjectProfile({
      schemaVersion: 1,
      activePluginId: "orb",
      pluginIds: ["orb"],
      policySnapshots: [
        {
          namespace: "orb.presets",
          version: 1,
          source: "builtin",
        },
      ],
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.profile.activePluginId).toBe("orb");
    }
  });

  it("fails closed for an invalid profile", () => {
    expect(
      parseEffectProjectProfile({
        schemaVersion: 1,
        activePluginId: "orb",
        pluginIds: [],
        policySnapshots: [],
      }),
    ).toEqual({ ok: false, code: "INVALID_PROJECT_PROFILE" });
  });
});
