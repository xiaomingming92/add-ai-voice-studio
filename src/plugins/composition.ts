import effectProjectProfile from "@root/config/effect-project.json";
import {
  CaijuehubPolicyStore,
  loadValidatedVoiceVisualPolicy,
  type VoiceVisualPolicy,
} from "@/caijuehub";
import { effectPolicySnapshotSchema } from "@/core/contracts/schema";
import { parseBoundary } from "@/core/contracts/parse";
import {
  parseEffectProjectProfile,
  type EffectProjectProfile,
} from "@/core/effect-workflow/project-profile";
import {
  PolicyResolver,
  StaticPresetStore,
} from "@/core/effect-workflow/policy";
import {
  createBuiltinParameterCodecs,
  ParameterRegistry,
} from "@/core/parameters/registry";
import type {
  ParameterValue,
} from "@/core/parameters/types";
import { PluginRegistry } from "@/plugins/registry";
import type {
  ActiveEffectPluginAdapter,
  PluginBundle,
} from "@/plugins/contracts";
import {
  STUDIO_PARAMETER_CODECS,
  STUDIO_PLUGIN_CATALOG,
  type StudioPluginCatalogEntry,
} from "@/plugins/catalog";

export interface StudioComposition {
  profile: EffectProjectProfile;
  bundle: PluginBundle;
  activeAdapter: ActiveEffectPluginAdapter;
  labels: Readonly<Record<string, string>>;
  initialParameters: Readonly<Record<string, ParameterValue>>;
  visualPolicy: VoiceVisualPolicy;
}

function parameterValues(bundle: PluginBundle) {
  return Object.freeze(
    Object.fromEntries(
      bundle.parameters.map((parameter) => [
        parameter.key,
        Object.freeze({
          kind: parameter.kind,
          value: parameter.defaultValue,
        }),
      ]),
    ),
  );
}

function resolvePolicy(
  profile: EffectProjectProfile,
  bundle: PluginBundle,
  visualPolicy: VoiceVisualPolicy,
) {
  const resolver = new PolicyResolver(
    new CaijuehubPolicyStore(),
    new StaticPresetStore(bundle.presets),
  );
  for (const reference of profile.policySnapshots) {
    const resolution = resolver.resolve(
      reference.namespace,
      reference.version,
    );
    if (!resolution.ok) {
      throw new Error(`POLICY_INVALID:${reference.namespace}`);
    }
    const parsed = parseBoundary(
      effectPolicySnapshotSchema,
      resolution.snapshot,
      "INVALID_POLICY_SNAPSHOT",
    );
    if (!parsed.ok) {
      throw new Error("POLICY_INVALID");
    }
  }
  const canonical = new Set(
    bundle.workflow.states.map((state) => state.id),
  );
  const usesCaijueVisualRules = bundle.policies.some(
    (policy) => policy.namespace === "ai-visual-entity.presets",
  );
  if (
    usesCaijueVisualRules &&
    (
    visualPolicy.canonicalStates.some((stateId) => !canonical.has(stateId)) ||
    bundle.workflow.states.length > visualPolicy.maxStateButtons
    )
  ) {
    throw new Error("POLICY_STATE_MISMATCH");
  }
  for (const exportCapability of bundle.exports) {
    if (!visualPolicy.allowedExportTargets.includes(exportCapability.target)) {
      throw new Error("POLICY_EXPORT_MISMATCH");
    }
  }
}

export function createStudioComposition(
  catalog: readonly StudioPluginCatalogEntry[] = STUDIO_PLUGIN_CATALOG,
): StudioComposition {
  const profileResult = parseEffectProjectProfile(effectProjectProfile);
  if (!profileResult.ok) {
    throw new Error(profileResult.code);
  }
  const profile = profileResult.profile;
  for (const pluginId of profile.pluginIds) {
    if (!catalog.some((entry) => entry.bundle.manifest.id === pluginId)) {
      throw new Error(`PROFILE_PLUGIN_NOT_FOUND:${pluginId}`);
    }
  }
  const parameterRegistry = new ParameterRegistry([
    ...createBuiltinParameterCodecs(),
    ...STUDIO_PARAMETER_CODECS,
  ]);
  const registry = new PluginRegistry(parameterRegistry);
  for (const entry of catalog) {
    const result = registry.register(entry.bundle, entry.factory);
    if (!result.ok) {
      throw new Error(`PLUGIN_REGISTRATION_FAILED:${entry.bundle.manifest.id}:${result.code}`);
    }
  }
  const requestedPluginId =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("plugin")
      : null;
  const activePluginId =
    requestedPluginId &&
    profile.pluginIds.includes(requestedPluginId)
      ? requestedPluginId
      : profile.activePluginId;
  const activeEntry = catalog.find(
    (entry) => entry.bundle.manifest.id === activePluginId,
  );
  if (!activeEntry) {
    throw new Error("ACTIVE_PLUGIN_NOT_FOUND");
  }
  const initialParameters = parameterValues(activeEntry.bundle);
  const activation = registry.activate(
    activePluginId,
    initialParameters,
    0,
  );
  if (!activation.ok) {
    throw new Error(`PLUGIN_ACTIVATION_FAILED:${activation.code}`);
  }
  const activeAdapter = registry.getActive();
  if (!activeAdapter) {
    throw new Error("ACTIVE_ADAPTER_NOT_FOUND");
  }
  const visualPolicy = loadValidatedVoiceVisualPolicy();
  resolvePolicy(profile, activeEntry.bundle, visualPolicy);
  return {
    profile,
    bundle: activeEntry.bundle,
    activeAdapter,
    labels: activeEntry.labels,
    initialParameters,
    visualPolicy,
  };
}
