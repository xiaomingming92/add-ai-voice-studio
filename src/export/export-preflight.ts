import type { ExportTarget } from "@/app/types";
import type { AcceptedArtifactRevision } from "@/core/effect-workflow/types";
import { AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT } from "@/core/contracts/render-contract";
import type {
  ExportPreflightResult,
  ExportRequest,
  ExportSnapshot,
  ExportTargetBuilder,
} from "@/export/export-model";
import {
  artifactExportSnapshotSchema,
  exportPackageDocumentSchema,
} from "@/export/export-schema";

function artifactRequest(
  artifact: AcceptedArtifactRevision,
  target: ExportTarget,
): ExportRequest {
  return {
    artifactId: artifact.id,
    artifactRevision: artifact.revision,
    target,
  };
}

function artifactSnapshot(
  artifact: AcceptedArtifactRevision,
): ExportSnapshot | null {
  const parsed = artifactExportSnapshotSchema.safeParse({
    theme: artifact.payload.theme,
    palette: artifact.payload.palette,
  });
  if (!parsed.success) {
    return null;
  }
  const params: Record<string, number> = {};
  for (const key of AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT.exportContract
    .parameterKeys) {
    const value = artifact.payload.parameterValues[key]?.value;
    if (typeof value !== "number" || !Number.isFinite(value)) {
      return null;
    }
    params[key] = value;
  }
  return {
    params: Object.freeze(params),
    palette: parsed.data.palette,
    theme: parsed.data.theme,
  };
}

export function preflightExport(
  artifact: AcceptedArtifactRevision | null,
  target: ExportTarget,
  allowedTargets: readonly ExportTarget[],
  builders: readonly ExportTargetBuilder[],
): ExportPreflightResult {
  if (!artifact) {
    return {
      ok: false,
      failure: {
        code: "ARTIFACT_NOT_ACCEPTED",
        message: "Accept the current preset before exporting.",
      },
    };
  }
  if (!allowedTargets.includes(target)) {
    return {
      ok: false,
      failure: {
        code: "EXPORT_TARGET_NOT_ALLOWED",
        message: `Export target "${target}" is not allowed.`,
      },
    };
  }
  const builder = builders.find((candidate) => candidate.target === target);
  if (!builder) {
    return {
      ok: false,
      failure: {
        code: "EXPORT_TARGET_NOT_ALLOWED",
        message: `No builder is registered for "${target}".`,
      },
    };
  }
  const snapshot = artifactSnapshot(artifact);
  if (!snapshot) {
    return {
      ok: false,
      failure: {
        code: "INVALID_EXPORT_ARTIFACT",
        message: "Accepted artifact does not satisfy the export contract.",
      },
    };
  }
  const request = artifactRequest(artifact, target);
  const plan = builder.prepare(snapshot, request);
  const document = exportPackageDocumentSchema.safeParse({
    manifest: plan.manifest,
    snapshot,
  });
  if (!document.success) {
    return {
      ok: false,
      failure: {
        code: "INVALID_EXPORT_ARTIFACT",
        message: "Export manifest or snapshot failed validation.",
      },
    };
  }
  return {
    ok: true,
    request,
    snapshot,
    plan,
    builder,
  };
}
