import type { WorkflowRevision } from "@/core/business-workflow/types";
import type {
  AcceptedArtifactRevision,
  EffectPresetArtifact,
} from "@/core/effect-workflow/types";

export interface AcceptPresetInput<TPalette = unknown> {
  expectedRevision: WorkflowRevision;
  artifact: EffectPresetArtifact<TPalette>;
}

export type AcceptPresetFailureCode =
  | "REVISION_CONFLICT"
  | "INVALID_PRESET";

export type AcceptPresetResult<TPalette = unknown> =
  | { ok: true; revision: AcceptedArtifactRevision<TPalette> }
  | { ok: false; code: AcceptPresetFailureCode };

export type CurrentAcceptedArtifact<TPalette = unknown> =
  AcceptedArtifactRevision<TPalette> | null;

export interface AcceptedArtifactPort<TPalette = unknown> {
  current(): Promise<CurrentAcceptedArtifact<TPalette>>;
  accept(input: AcceptPresetInput<TPalette>): Promise<AcceptPresetResult<TPalette>>;
}

export class InMemoryAcceptedArtifactStore<TPalette = unknown>
  implements AcceptedArtifactPort<TPalette>
{
  private revision: CurrentAcceptedArtifact<TPalette> = null;
  private revisionNumber = 0;

  current(): Promise<CurrentAcceptedArtifact<TPalette>> {
    return Promise.resolve(this.revision);
  }

  accept(
    input: AcceptPresetInput<TPalette>,
  ): Promise<AcceptPresetResult<TPalette>> {
    if (
      input.artifact.schemaVersion !== 1 ||
      input.artifact.pluginId.length === 0 ||
      input.artifact.workflowRevision !== input.expectedRevision
    ) {
      return Promise.resolve({ ok: false, code: "INVALID_PRESET" });
    }
    if (
      this.revision &&
      this.revision.payload.workflowRevision > input.expectedRevision
    ) {
      return Promise.resolve({ ok: false, code: "REVISION_CONFLICT" });
    }
    this.revisionNumber += 1;
    this.revision = {
      id: `${input.artifact.pluginId}-preset-${this.revisionNumber}`,
      artifactType: "effect-preset",
      revision: this.revisionNumber,
      payload: Object.freeze({
        ...input.artifact,
        parameterValues: Object.freeze({
          ...input.artifact.parameterValues,
        }),
      }),
      acceptedAt: new Date().toISOString(),
    };
    return Promise.resolve({ ok: true, revision: this.revision });
  }
}
