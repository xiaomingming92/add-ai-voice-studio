import type { AcceptedArtifactRevision } from "@/core/effect-workflow/types";
import type {
  EffectExportPort,
  ExportTarget,
} from "@/plugins/contracts";

export type AcceptedExportFailureCode =
  | "ARTIFACT_NOT_ACCEPTED"
  | "UNSUPPORTED_EXPORT_CAPABILITY";

interface AcceptedExportFailure {
  code: AcceptedExportFailureCode;
}

export type AcceptedExportResult =
  | Awaited<ReturnType<EffectExportPort["export"]>>
  | { ok: false; failure: AcceptedExportFailure };

export async function exportAcceptedArtifact(
  exporters: ReadonlyMap<ExportTarget, EffectExportPort>,
  artifact: AcceptedArtifactRevision | null,
  target: ExportTarget,
): Promise<AcceptedExportResult> {
  if (!artifact) {
    return {
      ok: false,
      failure: { code: "ARTIFACT_NOT_ACCEPTED" },
    };
  }
  const exporter = exporters.get(target);
  if (!exporter) {
    return {
      ok: false,
      failure: { code: "UNSUPPORTED_EXPORT_CAPABILITY" },
    };
  }
  return exporter.export(artifact);
}
