import { z } from "zod";

import type { ModelPlane } from "@/core/contracts/model-contract";

const modelPlaneValues = [
  "business",
  "interaction",
  "execution",
  "artifact",
  "persistence",
  "projection",
  "transport",
  "audit",
] as const satisfies readonly ModelPlane[];

export const modelPlaneSchema = z.enum(modelPlaneValues);

export const parameterValueDataSchema = z.union([
  z.number(),
  z.boolean(),
  z.string(),
  z.array(z.number()),
  z.record(z.string(), z.unknown()),
]);

export const parameterValueSchema = z.object({
  kind: z.string().min(1),
  value: parameterValueDataSchema,
});

export const parameterDefinitionSchema = z.object({
  key: z.string().min(1),
  groupId: z.string().min(1),
  labelKey: z.string().min(1),
  kind: z.string().min(1),
  schemaId: z.string().min(1),
  defaultValue: parameterValueDataSchema,
});

export const runtimeCommandSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("activate"), stateId: z.string().min(1) }),
  z.object({ type: z.literal("dispatch"), event: z.string().min(1) }),
  z.object({ type: z.literal("force-state"), stateId: z.string().min(1) }),
  z.object({ type: z.literal("reset") }),
]);

export const effectPolicySnapshotSchema = z.object({
  namespace: z.string().min(1),
  version: z.number().int().positive(),
  source: z.enum(["builtin", "plugin", "local-file"]),
  values: z.record(z.string(), z.unknown()),
});

export const presetCommandIntentSchema = z.object({
  commandType: z.string().min(1),
  payloadSchemaId: z.string().min(1),
  payload: z.unknown(),
});

export const policyPresetDefinitionSchema = z.object({
  id: z.string().min(1),
  version: z.number().int().positive(),
  pluginId: z.string().min(1),
  pluginVersionRange: z.string().min(1),
  policyNamespace: z.string().min(1),
  commandIntents: z.array(presetCommandIntentSchema),
  labelKey: z.string().min(1),
});

const effectLifecycleStatusSchema = z.enum([
  "draft",
  "configured",
  "previewing",
  "reviewed",
  "published",
  "stale",
]);

const effectStateDefinitionSchema = z.object({
  id: z.string().min(1),
  titleKey: z.string().min(1),
  parameterOverlay: z.record(z.string(), parameterValueSchema),
  visualKey: z.string().min(1).optional(),
});

const effectRuntimeTriggerSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("event"), event: z.string().min(1) }),
  z.object({ type: z.literal("gesture"), gesture: z.string().min(1) }),
  z.object({
    type: z.literal("timer"),
    durationParameterKey: z.string().min(1),
  }),
  z.object({ type: z.literal("command"), command: z.string().min(1) }),
]);

const effectTransitionDefinitionSchema = z.object({
  id: z.string().min(1),
  fromStateId: z.string().min(1),
  toStateId: z.string().min(1),
  trigger: effectRuntimeTriggerSchema,
});

export const effectWorkflowDefinitionSchema = z.object({
  id: z.string().min(1),
  version: z.number().int().positive(),
  lifecycleInitialState: effectLifecycleStatusSchema,
  runtimeInitialStateId: z.string().min(1),
  states: z.array(effectStateDefinitionSchema).min(1),
  transitions: z.array(effectTransitionDefinitionSchema),
});

export const pluginManifestSchema = z.object({
  id: z.string().min(1),
  version: z.string().min(1),
  labelKey: z.string().min(1),
  schemaVersion: z.number().int().positive(),
});

export const parameterGroupDefinitionSchema = z.object({
  id: z.string().min(1),
  titleKey: z.string().min(1),
  order: z.number().int(),
  parameterKeys: z.array(z.string().min(1)),
});

export const workspaceSectionDefinitionSchema = z.object({
  id: z.string().min(1),
  parentId: z.string().min(1).optional(),
  titleKey: z.string().min(1),
  order: z.number().int(),
  kind: z.string().min(1),
  rendererKey: z.string().min(1),
  dataSchemaId: z.string().min(1),
  parameterKeys: z.array(z.string().min(1)),
  stateIds: z.array(z.string().min(1)),
  actionIds: z.array(z.string().min(1)),
  presetIds: z.array(z.string().min(1)).optional(),
});

export const workspaceActionDefinitionSchema = z.object({
  id: z.string().min(1),
  titleKey: z.string().min(1),
  commandType: z.string().min(1),
  payloadSchemaId: z.string().min(1),
});

export const parameterProjectionBindingSchema = z.object({
  parameterKey: z.string().min(1),
  target: z.object({
    kind: z.enum(["uniform", "css-var", "react-prop"]),
    key: z.string().min(1),
  }),
  transform: z.string().min(1).optional(),
});

export const pluginPolicyPublicationSchema = z.object({
  namespace: z.string().min(1),
  version: z.number().int().positive(),
  sourceId: z.string().min(1),
});

export const pluginExportCapabilitySchema = z.object({
  target: z.enum(["web", "flutter"]),
  exporterKey: z.string().min(1),
});

export const pluginBundleSchema = z.object({
  manifest: pluginManifestSchema,
  workflow: effectWorkflowDefinitionSchema,
  parameters: z.array(parameterDefinitionSchema),
  parameterGroups: z.array(parameterGroupDefinitionSchema),
  projections: z.array(parameterProjectionBindingSchema),
  workspaceSections: z.array(workspaceSectionDefinitionSchema),
  workspaceActions: z.array(workspaceActionDefinitionSchema),
  policies: z.array(pluginPolicyPublicationSchema),
  presets: z.array(policyPresetDefinitionSchema),
  runtimeFactoryKey: z.string().min(1),
  rendererKey: z.string().min(1),
  exports: z.array(pluginExportCapabilitySchema),
});

export const effectProjectProfileSchema = z.object({
  schemaVersion: z.number().int().positive(),
  activePluginId: z.string().min(1),
  pluginIds: z.array(z.string().min(1)).min(1),
  policySnapshots: z.array(
    z.object({
      namespace: z.string().min(1),
      version: z.number().int().positive(),
      source: z.enum(["builtin", "plugin", "local-file"]),
    }),
  ),
});

export type RuntimeCommandInput = z.infer<typeof runtimeCommandSchema>;
export type EffectProjectProfileInput = z.infer<
  typeof effectProjectProfileSchema
>;
