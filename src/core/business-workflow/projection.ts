import type {
  BusinessWorkflowInstance,
  BusinessWorkflowView,
  WorkflowRevision,
} from "@/core/business-workflow/types";

export interface WorkflowRevisionSnapshot {
  readonly workflowRevision: WorkflowRevision;
}

export function projectWorkflowView<TStatus extends string>(
  instance: BusinessWorkflowInstance<TStatus>,
): BusinessWorkflowView<TStatus> {
  return Object.freeze({
    workflowId: instance.id,
    definitionId: instance.definitionId,
    definitionVersion: instance.definitionVersion,
    status: instance.status,
    revision: instance.revision,
    artifactIds: Object.freeze(
      Object.values(instance.artifactRevisions)
        .sort((left, right) => left.revision - right.revision)
        .map((artifact) => artifact.id),
    ),
    staleArtifactIds: Object.freeze([...instance.staleArtifactIds]),
  });
}

export function markArtifactsStale<TStatus extends string>(
  instance: BusinessWorkflowInstance<TStatus>,
  artifactIds: readonly string[],
): BusinessWorkflowInstance<TStatus> {
  return {
    ...instance,
    staleArtifactIds: Object.freeze([
      ...new Set([...instance.staleArtifactIds, ...artifactIds]),
    ]),
  };
}
