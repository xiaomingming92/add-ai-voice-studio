import type { ExportTarget } from "@/app/types";
import { loadValidatedVoiceVisualPolicy } from "@/caijuehub";
import type { PluginExportCapability } from "@/plugins/contracts";
import type { ExportPolicyDecision } from "@/export/export-model";
import { exportTargetSchema } from "@/export/export-schema";

export function resolveExportPolicy(
  exportCapabilities: readonly PluginExportCapability[],
): ExportPolicyDecision {
  const visualPolicy = loadValidatedVoiceVisualPolicy();
  const pluginTargets = new Set(
    exportCapabilities.map((capability) => capability.target),
  );
  const allowedTargets = visualPolicy.allowedExportTargets.flatMap(
    (target): ExportTarget[] => {
      const parsed = exportTargetSchema.safeParse(target);
      return parsed.success && pluginTargets.has(parsed.data)
        ? [parsed.data]
        : [];
    },
  );
  if (allowedTargets.length === 0) {
    return {
      ok: false,
      failure: {
        code: "EXPORT_TARGET_NOT_ALLOWED",
        message: "No export target is allowed by plugin and policy.",
      },
    };
  }
  return {
    ok: true,
    allowedTargets,
  };
}
