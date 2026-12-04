export type ControlFunctionKind =
  | "pure-decision"
  | "state-transition"
  | "transactional-command"
  | "projection"
  | "io-port";

export interface ControlContract {
  id: string;
  kind: ControlFunctionKind;
  inputType: string;
  outputType: string;
  authorityRef: string;
  sideEffects: readonly string[];
  failureCodes: readonly string[];
}

export function defineControlContract(
  contract: ControlContract,
): Readonly<ControlContract> {
  return Object.freeze({
    ...contract,
    sideEffects: Object.freeze([...contract.sideEffects]),
    failureCodes: Object.freeze([...contract.failureCodes]),
  });
}

export const CORE_CONTROL_CONTRACTS: readonly ControlContract[] =
  Object.freeze([
    defineControlContract({
      id: "reduce-workflow-command",
      kind: "state-transition",
      inputType: "WorkflowDefinition + Instance + Command + Context",
      outputType: "WorkflowReduction",
      authorityRef: "BusinessWorkflowInstance",
      sideEffects: [],
      failureCodes: [
        "REVISION_CONFLICT",
        "INVALID_COMMAND",
        "DUPLICATE_IDEMPOTENCY_KEY",
        "UNEXPECTED_TRANSITION",
      ],
    }),
    defineControlContract({
      id: "resolve-parameters",
      kind: "pure-decision",
      inputType: "ParameterDefinition[] + overlays",
      outputType: "EffectiveParameters",
      authorityRef: "ParameterRegistry",
      sideEffects: [],
      failureCodes: [
        "UNKNOWN_PARAMETER_KIND",
        "INVALID_PARAMETER_VALUE",
      ],
    }),
    defineControlContract({
      id: "project-workspace-view",
      kind: "projection",
      inputType: "WorkflowInstance + PluginBundle + AcceptedArtifact",
      outputType: "WorkspaceView",
      authorityRef: "WorkspaceView",
      sideEffects: [],
      failureCodes: ["WORKSPACE_PROJECTION_FAILED"],
    }),
    defineControlContract({
      id: "export-accepted-artifact",
      kind: "io-port",
      inputType: "AcceptedArtifactRevision + target",
      outputType: "ExportReceipt",
      authorityRef: "AcceptedArtifactRevision",
      sideEffects: ["write-export-file"],
      failureCodes: [
        "ARTIFACT_NOT_ACCEPTED",
        "UNSUPPORTED_EXPORT_CAPABILITY",
      ],
    }),
  ]);
