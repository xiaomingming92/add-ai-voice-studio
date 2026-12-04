import { findWorkflowTransition } from "@/core/business-workflow/definition";
import type {
  BusinessWorkflowCommand,
  BusinessWorkflowDefinition,
  BusinessWorkflowEvent,
  BusinessWorkflowInstance,
  WorkflowCommandReceipt,
  WorkflowReduction,
  WorkflowReductionContext,
} from "@/core/business-workflow/types";

function isSameCommand(
  receipt: WorkflowCommandReceipt,
  command: BusinessWorkflowCommand,
): boolean {
  return (
    receipt.commandId === command.id &&
    receipt.commandType === command.type
  );
}

export function reduceWorkflowCommand<TStatus extends string>(
  definition: BusinessWorkflowDefinition<TStatus>,
  instance: BusinessWorkflowInstance<TStatus>,
  command: BusinessWorkflowCommand,
  context: WorkflowReductionContext,
): WorkflowReduction<TStatus> {
  const existingReceipt = instance.processedCommands[command.idempotencyKey];
  if (existingReceipt) {
    if (!isSameCommand(existingReceipt, command)) {
      return { ok: false, code: "DUPLICATE_IDEMPOTENCY_KEY" };
    }
    return {
      ok: true,
      instance,
      events: [],
      duplicate: true,
    };
  }

  if (
    instance.definitionId !== definition.id ||
    instance.definitionVersion !== definition.version
  ) {
    return { ok: false, code: "INVALID_COMMAND" };
  }

  if (command.expectedRevision !== instance.revision) {
    return { ok: false, code: "REVISION_CONFLICT" };
  }

  const transition = findWorkflowTransition(
    definition,
    instance.status,
    command.type,
  );
  if (!transition) {
    return { ok: false, code: "UNEXPECTED_TRANSITION" };
  }

  const nextRevision = instance.revision + 1;
  const event: BusinessWorkflowEvent = Object.freeze({
    id: context.commandId ?? command.id,
    type: command.type,
    revision: nextRevision,
    payload: Object.freeze({
      from: instance.status,
      to: transition.to,
      commandId: command.id,
      acceptedAt: context.now,
    }),
  });
  const receipt: WorkflowCommandReceipt = Object.freeze({
    commandId: command.id,
    commandType: command.type,
    revision: nextRevision,
    eventIds: Object.freeze([event.id]),
  });
  const nextInstance: BusinessWorkflowInstance<TStatus> = Object.freeze({
    ...instance,
    status: transition.to,
    revision: nextRevision,
    processedCommands: Object.freeze({
      ...instance.processedCommands,
      [command.idempotencyKey]: receipt,
    }),
  });

  return {
    ok: true,
    instance: nextInstance,
    events: Object.freeze([event]),
    duplicate: false,
  };
}

export function createWorkflowInstance<TStatus extends string>(
  definition: BusinessWorkflowDefinition<TStatus>,
  id: string,
): BusinessWorkflowInstance<TStatus> {
  return Object.freeze({
    id,
    definitionId: definition.id,
    definitionVersion: definition.version,
    status: definition.initialState,
    revision: 0,
    artifactRevisions: Object.freeze({}),
    staleArtifactIds: Object.freeze([]),
    processedCommands: Object.freeze({}),
  });
}
