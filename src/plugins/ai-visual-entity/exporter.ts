import type { AcceptedArtifactRevision } from "@/core/effect-workflow/types";
import { executeExport } from "@/export/exporter";
import type {
  EffectExportPort,
  ExportAttemptResult,
  ExportTarget,
  PluginExportCapability,
} from "@/plugins/contracts";

function createExporter(
  target: ExportTarget,
  capabilities: readonly PluginExportCapability[],
): EffectExportPort {
  return {
    target,
    async export(
      artifact: AcceptedArtifactRevision,
    ): Promise<ExportAttemptResult> {
      const result = await executeExport(artifact, target, capabilities);
      return result.ok
        ? { ok: true, receipt: result.receipt }
        : { ok: false, failure: result.failure };
    },
  };
}

export function createAiVisualEntityExporters(
  capabilities: readonly PluginExportCapability[],
): ReadonlyMap<ExportTarget, EffectExportPort> {
  return new Map(
    capabilities.map((capability) => [
      capability.target,
      createExporter(capability.target, capabilities),
    ]),
  );
}
