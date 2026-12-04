import type { ExportSnapshot } from "@/app/types";
import type { AcceptedArtifactRevision } from "@/core/effect-workflow/types";
import { AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT } from "@/core/contracts/render-contract";
import {
  exportFlutter,
  exportWeb,
} from "@/export/exporter";
import type {
  EffectExportPort,
  ExportAttemptResult,
  ExportTarget,
} from "@/plugins/contracts";
import { artifactExportSnapshotSchema } from "@/export/export-schema";

function artifactToSnapshot(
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
    params,
    palette: parsed.data.palette,
    theme: parsed.data.theme,
  };
}

function createExporter(target: ExportTarget): EffectExportPort {
  return {
    target,
    async export(
      artifact: AcceptedArtifactRevision,
    ): Promise<ExportAttemptResult> {
      const snapshot = artifactToSnapshot(artifact);
      if (!snapshot) {
        return {
          ok: false,
          failure: { code: "INVALID_EXPORT_ARTIFACT" },
        };
      }
      if (target === "web") {
        exportWeb(snapshot);
        return {
          ok: true,
          receipt: { filename: "add-ai-voice-visual-web.zip" },
        };
      }
      await exportFlutter(snapshot);
      return {
        ok: true,
        receipt: { filename: "add-ai-voice-visual-flutter.zip" },
      };
    },
  };
}

export const AI_VISUAL_ENTITY_EXPORTERS: ReadonlyMap<ExportTarget, EffectExportPort> =
  new Map([
    ["web", createExporter("web")],
    ["flutter", createExporter("flutter")],
  ]);
