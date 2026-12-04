export type ModelPlane =
  | "business"
  | "interaction"
  | "execution"
  | "artifact"
  | "persistence"
  | "projection"
  | "transport"
  | "audit";

export type ModelLifecycle =
  | "ephemeral"
  | "instance"
  | "aggregate"
  | "append-only";

export interface ModelContract {
  plane: ModelPlane;
  typeName: string;
  authority: string;
  writableBy: readonly string[];
  lifecycle: ModelLifecycle;
  invariantRefs: readonly string[];
  transformFrom: readonly ModelPlane[];
  transformTo: readonly ModelPlane[];
}

export function defineModelContract(
  contract: ModelContract,
): Readonly<ModelContract> {
  return Object.freeze({
    ...contract,
    writableBy: Object.freeze([...contract.writableBy]),
    invariantRefs: Object.freeze([...contract.invariantRefs]),
    transformFrom: Object.freeze([...contract.transformFrom]),
    transformTo: Object.freeze([...contract.transformTo]),
  });
}

export const BUSINESS_MODEL_CONTRACTS: readonly ModelContract[] =
  Object.freeze([
    defineModelContract({
      plane: "business",
      typeName: "BusinessWorkflowInstance",
      authority: "business-workflow-command-handler",
      writableBy: ["business-workflow-command-handler"],
      lifecycle: "aggregate",
      invariantRefs: ["S1.1", "S1.4", "S1.5", "S9.1"],
      transformFrom: ["execution", "artifact"],
      transformTo: ["projection", "audit"],
    }),
    defineModelContract({
      plane: "interaction",
      typeName: "WorkspaceUiSession",
      authority: "workspace-ui-session",
      writableBy: ["workspace-ui-session"],
      lifecycle: "ephemeral",
      invariantRefs: ["S4.2", "S9.2"],
      transformFrom: ["projection"],
      transformTo: [],
    }),
    defineModelContract({
      plane: "execution",
      typeName: "EffectRuntimeSnapshot",
      authority: "effect-preview-runtime",
      writableBy: ["effect-preview-runtime"],
      lifecycle: "ephemeral",
      invariantRefs: ["S2.2", "S2.3", "S5.1"],
      transformFrom: ["business", "artifact"],
      transformTo: ["projection"],
    }),
    defineModelContract({
      plane: "artifact",
      typeName: "AcceptedArtifactRevision",
      authority: "effect-artifact-acceptance",
      writableBy: ["effect-artifact-acceptance"],
      lifecycle: "append-only",
      invariantRefs: ["S2.6", "S2.7", "S10.6"],
      transformFrom: ["execution"],
      transformTo: ["projection", "transport", "audit"],
    }),
  ]);
