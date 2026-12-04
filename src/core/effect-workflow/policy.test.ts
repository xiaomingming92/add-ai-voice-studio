import { describe, expect, it } from "vitest";

import {
  PolicyResolver,
  StaticPolicyStore,
  StaticPresetStore,
  type PolicyPresetDefinition,
} from "@/core/effect-workflow/policy";

const snapshot = {
  namespace: "test.presets",
  version: 2,
  source: "builtin" as const,
  values: Object.freeze({ defaultPreset: "balanced" }),
};

const preset: PolicyPresetDefinition = {
  id: "test.balanced",
  version: 1,
  pluginId: "test-plugin",
  pluginVersionRange: "^1.0.0",
  policyNamespace: snapshot.namespace,
  commandIntents: [
    {
      commandType: "apply-parameter-preset",
      payloadSchemaId: "test.parameter-preset/v1",
      payload: { glow: 0.5 },
    },
  ],
  labelKey: "test.preset.balanced",
};

describe("effect policy", () => {
  it("returns a versioned read-only policy snapshot", () => {
    const resolver = new PolicyResolver(
      new StaticPolicyStore([snapshot]),
      new StaticPresetStore([preset]),
    );

    expect(resolver.resolve(snapshot.namespace, 2)).toEqual({
      ok: true,
      snapshot,
    });
    expect(resolver.resolve(snapshot.namespace, 1)).toEqual({
      ok: false,
      code: "POLICY_VERSION_MISMATCH",
    });
    expect(resolver.resolve("missing", 1)).toEqual({
      ok: false,
      code: "POLICY_NOT_FOUND",
    });
  });

  it("returns command intents instead of applying parameter patches", () => {
    const resolver = new PolicyResolver(
      new StaticPolicyStore([snapshot]),
      new StaticPresetStore([preset]),
    );

    const result = resolver.resolvePreset(preset.id);

    expect(result).toEqual({
      ok: true,
      commands: preset.commandIntents,
    });
    expect(snapshot.values).toEqual({ defaultPreset: "balanced" });
  });
});
