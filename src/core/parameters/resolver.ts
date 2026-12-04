import type { ParameterRegistry } from "@/core/parameters/registry";
import type {
  ParameterDefinition,
  ParameterResolution,
  ParameterResetScope,
  ParameterValue,
} from "@/core/parameters/types";

export interface ResolveParameterInput {
  stateId: string;
  stateOverlays: Readonly<Record<string, ParameterValue>>;
  userOverrides: Readonly<Record<string, ParameterValue>>;
}

export interface ParameterScopeDescriptor {
  groupId: string;
  sectionId?: string;
}

export function resolveParameters(
  registry: ParameterRegistry,
  input: ResolveParameterInput,
): ParameterResolution {
  const values: Record<string, ParameterValue> = {};
  for (const definition of registry.listDefinitions()) {
    const value =
      input.userOverrides[definition.key] ??
      input.stateOverlays[definition.key] ?? {
        kind: definition.kind,
        value: definition.defaultValue,
      };
    const codec = registry.getCodec(value.kind);
    if (!codec) {
      return {
        ok: false,
        code: "UNKNOWN_PARAMETER_KIND",
        parameterKey: definition.key,
      };
    }
    if (!codec.valueSchema.safeParse(value.value).success) {
      return {
        ok: false,
        code: "INVALID_PARAMETER_VALUE",
        parameterKey: definition.key,
      };
    }
    values[definition.key] = value;
  }
  return { ok: true, values: Object.freeze(values) };
}

export function resetParameterOverrides(
  definitions: readonly ParameterDefinition[],
  scope: ParameterResetScope,
  descriptors: Readonly<Record<string, ParameterScopeDescriptor>>,
  current: Readonly<Record<string, ParameterValue>>,
): Readonly<Record<string, ParameterValue>> {
  const targetKeys = new Set(
    definitions
      .filter((definition) => {
        if (scope.kind === "all") {
          return true;
        }
        const descriptor = descriptors[definition.key];
        if (!descriptor) {
          return false;
        }
        return scope.kind === "group"
          ? descriptor.groupId === scope.groupId
          : descriptor.sectionId === scope.sectionId;
      })
      .map((definition) => definition.key),
  );
  return Object.freeze(
    Object.fromEntries(
      Object.entries(current).filter(([key]) => !targetKeys.has(key)),
    ),
  );
}
