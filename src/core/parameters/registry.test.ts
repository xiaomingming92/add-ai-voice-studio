import { describe, expect, it } from "vitest";
import { z } from "zod";

import { parameterDefinitionSchema } from "@/core/contracts/schema";
import {
  ParameterRegistry,
  createBuiltinParameterCodecs,
} from "@/core/parameters/registry";
import { resolveParameters } from "@/core/parameters/resolver";
import type { ParameterDefinition } from "@/core/parameters/types";

const gradientDefinition: ParameterDefinition = {
  key: "gradient",
  groupId: "visual",
  labelKey: "param.gradient",
  kind: "gradient",
  schemaId: "gradient/v1",
  defaultValue: [0, 0.5, 1],
};

describe("parameter registry", () => {
  it("accepts third-party kinds without changing the core union", () => {
    const registry = new ParameterRegistry(createBuiltinParameterCodecs());
    registry.registerKind({
      kind: "gradient",
      definitionSchema: parameterDefinitionSchema,
      valueSchema: z.array(z.number()),
      rendererKey: "gradient",
    });
    registry.register(gradientDefinition);

    expect(registry.getDefinition("gradient")?.kind).toBe("gradient");
  });

  it("resolves default, state and user values in order", () => {
    const registry = new ParameterRegistry(createBuiltinParameterCodecs());
    registry.register({
      key: "amplitude",
      groupId: "visual",
      labelKey: "param.amplitude",
      kind: "number",
      schemaId: "number/v1",
      defaultValue: 0.2,
    });
    const resolved = resolveParameters(registry, {
      stateId: "listening",
      stateOverlays: {
        amplitude: { kind: "number", value: 0.3 },
      },
      userOverrides: {
        amplitude: { kind: "number", value: 0.4 },
      },
    });

    expect(resolved.ok).toBe(true);
    if (resolved.ok) {
      expect(resolved.values.amplitude?.value).toBe(0.4);
    }
  });

  it("fails closed for an unknown kind", () => {
    const registry = new ParameterRegistry();
    expect(() => registry.register(gradientDefinition)).toThrow(
      "Unknown parameter kind: gradient",
    );
  });
});
