export interface PresetCommandIntent<TPayload = unknown> {
  commandType: string;
  payloadSchemaId: string;
  payload: TPayload;
}

export interface PolicyPresetDefinition<TPayload = unknown> {
  id: string;
  version: number;
  pluginId: string;
  pluginVersionRange: string;
  policyNamespace: string;
  commandIntents: readonly PresetCommandIntent<TPayload>[];
  labelKey: string;
}

export interface EffectPolicySnapshot {
  namespace: string;
  version: number;
  source: "builtin" | "plugin" | "local-file";
  values: Readonly<Record<string, unknown>>;
}

export type PolicyFailureCode =
  | "POLICY_NOT_FOUND"
  | "POLICY_VERSION_MISMATCH"
  | "POLICY_INVALID";

export type PolicyResolution =
  | { ok: true; snapshot: EffectPolicySnapshot }
  | { ok: false; code: PolicyFailureCode };

export type PresetResolution =
  | { ok: true; commands: readonly PresetCommandIntent[] }
  | { ok: false; code: PolicyFailureCode };

export interface PolicyStore {
  list(): readonly EffectPolicySnapshot[];
}

export interface PresetStore {
  list(): readonly PolicyPresetDefinition[];
}

export class PolicyResolver {
  constructor(
    private readonly policies: PolicyStore,
    private readonly presets: PresetStore,
  ) {}

  resolve(namespace: string, requestedVersion?: number): PolicyResolution {
    const candidates = this.policies
      .list()
      .filter((snapshot) => snapshot.namespace === namespace);
    if (candidates.length === 0) {
      return { ok: false, code: "POLICY_NOT_FOUND" };
    }
    const snapshot = requestedVersion
      ? candidates.find((candidate) => candidate.version === requestedVersion)
      : [...candidates].sort((left, right) => right.version - left.version)[0];
    if (!snapshot) {
      return { ok: false, code: "POLICY_VERSION_MISMATCH" };
    }
    return { ok: true, snapshot };
  }

  resolvePreset(presetId: string): PresetResolution {
    const preset = this.presets
      .list()
      .find((candidate) => candidate.id === presetId);
    if (!preset) {
      return { ok: false, code: "POLICY_INVALID" };
    }
    return { ok: true, commands: Object.freeze([...preset.commandIntents]) };
  }
}

export class StaticPolicyStore implements PolicyStore {
  constructor(private readonly snapshots: readonly EffectPolicySnapshot[]) {}

  list(): readonly EffectPolicySnapshot[] {
    return this.snapshots;
  }
}

export class StaticPresetStore implements PresetStore {
  constructor(private readonly presets: readonly PolicyPresetDefinition[]) {}

  list(): readonly PolicyPresetDefinition[] {
    return this.presets;
  }
}
