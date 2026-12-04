export type WorkflowId = string;
export type WorkflowCommandId = string;
export type WorkflowRevision = number;

export type WorkflowTransitionTrigger =
  | { kind: "command"; type: string }
  | { kind: "event"; type: string };

export interface WorkflowTransitionDefinition<TStatus extends string> {
  id: string;
  from: TStatus;
  on: WorkflowTransitionTrigger;
  to: TStatus;
}

export interface BusinessWorkflowDefinition<TStatus extends string> {
  id: string;
  version: number;
  initialState: TStatus;
  commandTypes: readonly string[];
  transitions: readonly WorkflowTransitionDefinition<TStatus>[];
}

export interface BusinessWorkflowCommand<TPayload = unknown> {
  id: WorkflowCommandId;
  type: string;
  idempotencyKey: string;
  expectedRevision: WorkflowRevision;
  payload: TPayload;
}

export interface BusinessWorkflowEvent<TPayload = unknown> {
  id: string;
  type: string;
  revision: WorkflowRevision;
  payload: TPayload;
}

export interface ArtifactRevision<TPayload = unknown> {
  id: string;
  artifactType: string;
  revision: number;
  payload: TPayload;
  acceptedAt: string;
}

export interface WorkflowCommandReceipt {
  commandId: WorkflowCommandId;
  commandType: string;
  revision: WorkflowRevision;
  eventIds: readonly string[];
}

export interface BusinessWorkflowInstance<TStatus extends string> {
  id: WorkflowId;
  definitionId: string;
  definitionVersion: number;
  status: TStatus;
  revision: WorkflowRevision;
  artifactRevisions: Readonly<Record<string, ArtifactRevision>>;
  staleArtifactIds: readonly string[];
  processedCommands: Readonly<Record<string, WorkflowCommandReceipt>>;
}

export interface WorkflowReductionContext {
  now: string;
  commandId?: WorkflowCommandId;
}

export interface WorkflowActor {
  id: string;
  kind: "human" | "plugin" | "system";
}

export type WorkflowReductionFailureCode =
  | "REVISION_CONFLICT"
  | "INVALID_COMMAND"
  | "DUPLICATE_IDEMPOTENCY_KEY"
  | "UNEXPECTED_TRANSITION";

export type WorkflowReduction<TStatus extends string> =
  | {
      ok: true;
      instance: BusinessWorkflowInstance<TStatus>;
      events: readonly BusinessWorkflowEvent[];
      duplicate: boolean;
    }
  | {
      ok: false;
      code: WorkflowReductionFailureCode;
    };

export interface BusinessWorkflowView<TStatus extends string> {
  workflowId: WorkflowId;
  definitionId: string;
  definitionVersion: number;
  status: TStatus;
  revision: WorkflowRevision;
  artifactIds: readonly string[];
  staleArtifactIds: readonly string[];
}
