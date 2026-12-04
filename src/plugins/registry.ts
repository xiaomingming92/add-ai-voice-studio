import { parseBoundary } from "@/core/contracts/parse";
import { pluginBundleSchema } from "@/core/contracts/schema";
import type { ParameterRegistry } from "@/core/parameters/registry";
import type { ParameterValue } from "@/core/parameters/types";
import type {
  ActiveEffectPluginAdapter,
  PluginActivationResult,
  PluginBundle,
  PluginFactoryPort,
  PluginRegistryError,
  PluginRuntimeContext,
} from "@/plugins/contracts";

interface RegisteredPlugin {
  bundle: PluginBundle;
  factory: PluginFactoryPort;
}

function failure(code: PluginRegistryError): PluginActivationResult {
  return { ok: false, code };
}

export class PluginRegistry {
  private readonly plugins = new Map<string, RegisteredPlugin>();
  private activePluginId: string | null = null;
  private activeAdapter: ActiveEffectPluginAdapter | null = null;

  constructor(private readonly parameters: ParameterRegistry) {}

  registerDefinitions(bundle: PluginBundle): void {
    for (const parameter of bundle.parameters) {
      if (!this.parameters.getDefinition(parameter.key)) {
        this.parameters.register(parameter);
      }
    }
  }

  register(
    bundle: PluginBundle,
    factory: PluginFactoryPort,
  ): PluginActivationResult {
    const parsed = parseBoundary(
      pluginBundleSchema,
      bundle,
      "INVALID_PLUGIN_BUNDLE",
    );
    if (!parsed.ok) {
      return failure("INVALID_PLUGIN_BUNDLE");
    }
    if (this.plugins.has(bundle.manifest.id)) {
      return failure("DUPLICATE_PLUGIN_ID");
    }
    this.registerDefinitions(bundle);
    const referenceError = this.validateReferences(bundle);
    if (referenceError) {
      return failure(referenceError);
    }
    this.plugins.set(bundle.manifest.id, { bundle, factory });
    return {
      ok: true,
      pluginId: bundle.manifest.id,
      version: bundle.manifest.version,
    };
  }

  activate(
    pluginId: string,
    parameters: Readonly<Record<string, ParameterValue>>,
    workflowRevision: number,
  ): PluginActivationResult {
    const registered = this.plugins.get(pluginId);
    if (!registered) {
      return failure("PLUGIN_NOT_FOUND");
    }
    const context: PluginRuntimeContext = {
      parameters,
      workflowRevision,
    };
    try {
      const nextAdapter = registered.factory.create(
        registered.bundle,
        context,
      );
      if (
        registered.bundle.exports.some(
          (capability) =>
            !nextAdapter.exporters.has(capability.target),
        )
      ) {
        nextAdapter.renderer.detach();
        return failure("UNSUPPORTED_EXPORT_CAPABILITY");
      }
      this.activeAdapter?.renderer.detach();
      this.activePluginId = pluginId;
      this.activeAdapter = nextAdapter;
      return {
        ok: true,
        pluginId,
        version: registered.bundle.manifest.version,
      };
    } catch {
      return failure("INVALID_PLUGIN_BUNDLE");
    }
  }

  get(pluginId: string): PluginBundle | null {
    return this.plugins.get(pluginId)?.bundle ?? null;
  }

  getActive(): ActiveEffectPluginAdapter | null {
    return this.activeAdapter;
  }

  getActivePluginId(): string | null {
    return this.activePluginId;
  }

  list(): readonly PluginBundle[] {
    return [...this.plugins.values()].map(({ bundle }) => bundle);
  }

  private validateReferences(
    bundle: PluginBundle,
  ): PluginRegistryError | null {
    const parameterKeys = new Set(
      bundle.parameters.map((parameter) => parameter.key),
    );
    if (parameterKeys.size !== bundle.parameters.length) {
      return "INVALID_PARAMETER_REFERENCE";
    }
    for (const parameter of bundle.parameters) {
      if (!this.parameters.getCodec(parameter.kind)) {
        return "INVALID_PARAMETER_REFERENCE";
      }
    }
    for (const group of bundle.parameterGroups) {
      if (
        group.parameterKeys.some((parameterKey) => !parameterKeys.has(parameterKey))
      ) {
        return "INVALID_PARAMETER_REFERENCE";
      }
    }

    const stateIds = new Set(bundle.workflow.states.map((state) => state.id));
    const actionIds = new Set(
      bundle.workspaceActions.map((action) => action.id),
    );
    const presetIds = new Set(bundle.presets.map((preset) => preset.id));
    const policyNamespaces = new Set(
      bundle.policies.map((policy) => policy.namespace),
    );
    const sectionsById = new Map(
      bundle.workspaceSections.map((section) => [section.id, section]),
    );
    if (sectionsById.size !== bundle.workspaceSections.length) {
      return "INVALID_WORKSPACE_REFERENCE";
    }
    if (
      bundle.workspaceSections.filter((section) => !section.parentId)
        .length !== 1
    ) {
      return "INVALID_WORKSPACE_REFERENCE";
    }
    for (const section of bundle.workspaceSections) {
      let current = section;
      let depth = 1;
      const lineage = new Set<string>();
      while (current.parentId) {
        if (lineage.has(current.id)) {
          return "INVALID_WORKSPACE_REFERENCE";
        }
        lineage.add(current.id);
        const parent = sectionsById.get(current.parentId);
        if (!parent) {
          return "INVALID_WORKSPACE_REFERENCE";
        }
        depth += 1;
        if (depth > 4) {
          return "INVALID_WORKSPACE_REFERENCE";
        }
        current = parent;
      }
      if (
        section.parameterKeys.some(
          (parameterKey) => !parameterKeys.has(parameterKey),
        ) ||
        section.actionIds.some((actionId) => !actionIds.has(actionId)) ||
        section.stateIds.some(
          (stateId) => stateIds.size > 0 && !stateIds.has(stateId),
        ) ||
        (section.presetIds ?? []).some(
          (presetId) => !presetIds.has(presetId),
        )
      ) {
        return "INVALID_WORKSPACE_REFERENCE";
      }
    }
    for (const preset of bundle.presets) {
      if (
        preset.pluginId !== bundle.manifest.id ||
        preset.commandIntents.length === 0 ||
        !policyNamespaces.has(preset.policyNamespace)
      ) {
        return "INVALID_POLICY_REFERENCE";
      }
    }
    const exportTargets = new Set(
      bundle.exports.map((capability) => capability.target),
    );
    if (exportTargets.size !== bundle.exports.length) {
      return "UNSUPPORTED_EXPORT_CAPABILITY";
    }
    return null;
  }
}
