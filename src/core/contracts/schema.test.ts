import { describe, expect, it } from "vitest";

import { parseBoundary } from "@/core/contracts/parse";
import {
  effectProjectProfileSchema,
  pluginBundleSchema,
  policyPresetDefinitionSchema,
  runtimeCommandSchema,
} from "@/core/contracts/schema";

describe("boundary schemas", () => {
  it("parses a valid runtime command", () => {
    expect(
      parseBoundary(
        runtimeCommandSchema,
        { type: "force-state", stateId: "holding" },
        "INVALID_RUNTIME_COMMAND",
      ),
    ).toEqual({
      ok: true,
      value: { type: "force-state", stateId: "holding" },
    });
  });

  it("rejects an unknown runtime command with a stable code", () => {
    const result = parseBoundary(
      runtimeCommandSchema,
      { type: "guess", stateId: "idle" },
      "INVALID_RUNTIME_COMMAND",
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("INVALID_RUNTIME_COMMAND");
      expect(result.issues.length).toBeGreaterThan(0);
    }
  });

  it("rejects incomplete plugin bundles", () => {
    const result = parseBoundary(
      pluginBundleSchema,
      {
        manifest: {
          id: "ai-visual-entity",
          version: "1.0.0",
          labelKey: "ai-visual-entity.title",
          schemaVersion: 1,
        },
        parameters: [],
        parameterGroups: [],
        projections: [],
        workspaceSections: [],
        workspaceActions: [],
        policies: [],
        presets: [],
        rendererKey: "ai-visual-entity.renderer",
        exports: [],
      },
      "INVALID_PLUGIN_BUNDLE",
    );

    expect(result.ok).toBe(false);
  });

  it("requires at least one plugin in a project profile", () => {
    const result = parseBoundary(
      effectProjectProfileSchema,
      {
        schemaVersion: 1,
        activePluginId: "ai-visual-entity",
        pluginIds: [],
        policySnapshots: [],
      },
      "INVALID_PROJECT_PROFILE",
    );

    expect(result.ok).toBe(false);
  });

  it("requires preset command intents", () => {
    const result = parseBoundary(
      policyPresetDefinitionSchema,
      {
        id: "outline-round",
        version: 1,
        pluginId: "ai-visual-entity",
        pluginVersionRange: "^1.0.0",
        policyNamespace: "ai-visual-entity.presets",
        labelKey: "preset.round",
      },
      "INVALID_POLICY_SNAPSHOT",
    );

    expect(result.ok).toBe(false);
  });
});
