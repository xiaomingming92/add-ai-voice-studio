import type {
  AcceptedArtifactRevision,
  EffectWorkflowDefinition,
  PreviewRuntime,
  PreviewSurfacePort,
  RuntimeCommand,
} from "@/core/effect-workflow/types";
import type {
  ActionRendererRegistry,
  SectionRendererRegistry,
} from "@/core/effect-workflow/workspace-renderers";
import type { WorkspaceSectionKind } from "@/core/effect-workflow/workspace-view";
import type {
  ParameterDefinition,
  ParameterProjectionBinding,
  ParameterValue,
} from "@/core/parameters/types";
import type { PolicyPresetDefinition } from "@/core/effect-workflow/policy";

export type {
  PolicyPresetDefinition,
  PresetCommandIntent,
} from "@/core/effect-workflow/policy";

export type ExportTarget = "web" | "flutter";

export interface PluginManifest {
  id: string;
  version: string;
  labelKey: string;
  schemaVersion: number;
}

export interface ParameterGroupDefinition {
  id: string;
  titleKey: string;
  order: number;
  parameterKeys: readonly string[];
}

export interface WorkspaceSectionDefinition {
  id: string;
  parentId?: string;
  titleKey: string;
  order: number;
  kind: WorkspaceSectionKind;
  rendererKey: string;
  dataSchemaId: string;
  parameterKeys: readonly string[];
  stateIds: readonly string[];
  actionIds: readonly string[];
  presetIds?: readonly string[];
}

export interface WorkspaceActionDefinition {
  id: string;
  titleKey: string;
  commandType: string;
  payloadSchemaId: string;
}

export interface PluginPolicyPublication {
  namespace: string;
  version: number;
  sourceId: string;
}

export interface PluginExportCapability {
  target: ExportTarget;
  exporterKey: string;
}

export interface PluginBundle {
  manifest: PluginManifest;
  workflow: EffectWorkflowDefinition;
  parameters: readonly ParameterDefinition[];
  parameterGroups: readonly ParameterGroupDefinition[];
  projections: readonly ParameterProjectionBinding[];
  workspaceSections: readonly WorkspaceSectionDefinition[];
  workspaceActions: readonly WorkspaceActionDefinition[];
  policies: readonly PluginPolicyPublication[];
  presets: readonly PolicyPresetDefinition[];
  runtimeFactoryKey: string;
  rendererKey: string;
  exports: readonly PluginExportCapability[];
}

export interface PluginRuntimeContext {
  workflowRevision: number;
  parameters: Readonly<Record<string, ParameterValue>>;
}

export interface EffectStateCopy {
  title: string;
  hint: string;
  live: string;
}

export interface EffectTimingDefinition {
  holdMsParameterKey: string;
  recognizingMsParameterKey: string;
  successMsParameterKey: string;
  failureMsParameterKey: string;
  cancelledMsParameterKey: string;
}

export type InteractionEvent =
  | "pointer-down"
  | "hold-threshold"
  | "release"
  | "success"
  | "failure"
  | "cancel"
  | "settle";

export interface EffectInteractionPort {
  copyFor(stateId: string): EffectStateCopy;
  timings(): EffectTimingDefinition;
  commandFor(event: InteractionEvent): RuntimeCommand;
}

export interface ExportReceipt {
  filename: string;
  target?: ExportTarget;
  artifactId?: string;
  artifactRevision?: number;
  entryCount?: number;
  byteLength?: number;
  manifestFormat?: string;
}

export interface ExportFailure {
  code: string;
}

export type ExportAttemptResult =
  | { ok: true; receipt: ExportReceipt }
  | { ok: false; failure: ExportFailure };

export interface EffectExportPort {
  readonly target: ExportTarget;
  export(artifact: AcceptedArtifactRevision): Promise<ExportAttemptResult>;
}

export interface ActiveEffectPluginAdapter {
  manifest: PluginManifest;
  runtime: PreviewRuntime;
  renderer: PreviewSurfacePort;
  interactions: EffectInteractionPort;
  workspaceSectionRenderers: SectionRendererRegistry;
  workspaceActionRenderers: ActionRendererRegistry;
  exporters: ReadonlyMap<ExportTarget, EffectExportPort>;
}

export interface PluginFactoryPort {
  create(
    bundle: PluginBundle,
    context: PluginRuntimeContext,
  ): ActiveEffectPluginAdapter;
}

export type PluginRegistryError =
  | "DUPLICATE_PLUGIN_ID"
  | "INVALID_PLUGIN_BUNDLE"
  | "INVALID_WORKFLOW"
  | "INVALID_PARAMETER_REFERENCE"
  | "INVALID_WORKSPACE_REFERENCE"
  | "INVALID_POLICY_REFERENCE"
  | "UNSUPPORTED_EXPORT_CAPABILITY"
  | "PLUGIN_NOT_FOUND";

export type PluginActivationResult =
  | { ok: true; pluginId: string; version: string }
  | { ok: false; code: PluginRegistryError };
