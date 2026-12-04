import { parseBoundary } from "@/core/contracts/parse";
import { effectProjectProfileSchema } from "@/core/contracts/schema";

export interface EffectProjectProfile {
  schemaVersion: number;
  activePluginId: string;
  pluginIds: readonly string[];
  policySnapshots: readonly ProjectPolicyReference[];
}

export interface ProjectPolicyReference {
  namespace: string;
  version: number;
  source: "builtin" | "plugin" | "local-file";
}

export type ProjectProfileResult =
  | { ok: true; profile: EffectProjectProfile }
  | { ok: false; code: "INVALID_PROJECT_PROFILE" };

export function parseEffectProjectProfile(
  input: unknown,
): ProjectProfileResult {
  const parsed = parseBoundary(
    effectProjectProfileSchema,
    input,
    "INVALID_PROJECT_PROFILE",
  );
  if (!parsed.ok) {
    return { ok: false, code: "INVALID_PROJECT_PROFILE" };
  }
  if (
    !parsed.value.pluginIds.includes(parsed.value.activePluginId) ||
    new Set(parsed.value.pluginIds).size !== parsed.value.pluginIds.length
  ) {
    return { ok: false, code: "INVALID_PROJECT_PROFILE" };
  }
  return {
    ok: true,
    profile: {
      schemaVersion: parsed.value.schemaVersion,
      activePluginId: parsed.value.activePluginId,
      pluginIds: Object.freeze([...parsed.value.pluginIds]),
      policySnapshots: Object.freeze(
        parsed.value.policySnapshots.map((snapshot) =>
          Object.freeze({ ...snapshot }),
        ),
      ),
    },
  };
}
