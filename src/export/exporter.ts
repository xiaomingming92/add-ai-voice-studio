import type { ExportTarget } from "@/app/types";
import type { AcceptedArtifactRevision } from "@/core/effect-workflow/types";
import type { PluginExportCapability } from "@/plugins/contracts";
import {
  buildZipArchive,
  verifyExportArchive,
} from "@/export/archive";
import type {
  ExportBuildResult,
  ExportExecutionResult,
  ExportFailure,
  ExportTargetBuilder,
} from "@/export/export-model";
import { resolveExportPolicy } from "@/export/export-policy";
import { preflightExport } from "@/export/export-preflight";
import {
  buildFlutterArchive,
  buildFlutterConfig,
  FLUTTER_EXPORT_TARGET,
} from "@/export/targets/flutter";
import {
  buildWebArchive,
  WEB_EXPORT_TARGET,
} from "@/export/targets/web";

export { buildZipArchive, verifyExportArchive };
export { buildFlutterArchive, buildFlutterConfig, buildWebArchive };

const TARGET_BUILDERS: readonly ExportTargetBuilder[] = Object.freeze([
  WEB_EXPORT_TARGET,
  FLUTTER_EXPORT_TARGET,
]);

function download(bytes: Uint8Array, name: string) {
  const payload = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;
  const blob = new Blob([payload], { type: "application/zip" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function failure(
  code: ExportFailure["code"],
  error: unknown,
): ExportFailure {
  return {
    code,
    message: error instanceof Error ? error.message : String(error),
  };
}

export function availableExportTargets(
  capabilities: readonly PluginExportCapability[],
): readonly ExportTarget[] {
  const policy = resolveExportPolicy(capabilities);
  return policy.ok ? policy.allowedTargets : [];
}

export async function buildExportPackage(
  artifact: AcceptedArtifactRevision | null,
  target: ExportTarget,
  capabilities: readonly PluginExportCapability[],
): Promise<ExportBuildResult> {
  const policy = resolveExportPolicy(capabilities);
  if (!policy.ok) {
    return { ok: false, failure: policy.failure };
  }
  const preflight = preflightExport(
    artifact,
    target,
    policy.allowedTargets,
    TARGET_BUILDERS,
  );
  if (!preflight.ok) {
    return { ok: false, failure: preflight.failure };
  }
  try {
    const archive = await preflight.builder.build(
      preflight.snapshot,
      preflight.plan,
    );
    const verified = verifyExportArchive(archive, preflight.plan);
    return {
      ok: true,
      package: {
        plan: preflight.plan,
        archive: verified.archive,
        receipt: verified.receipt,
      },
    };
  } catch (error) {
    return {
      ok: false,
      failure: failure("EXPORT_BUILD_FAILED", error),
    };
  }
}

export async function executeExport(
  artifact: AcceptedArtifactRevision | null,
  target: ExportTarget,
  capabilities: readonly PluginExportCapability[],
): Promise<ExportExecutionResult> {
  const result = await buildExportPackage(artifact, target, capabilities);
  if (!result.ok) {
    return result;
  }
  try {
    download(
      buildZipArchive(result.package.archive.entries),
      result.package.archive.filename,
    );
  } catch (error) {
    return {
      ok: false,
      failure: failure("EXPORT_VERIFY_FAILED", error),
    };
  }
  return {
    ok: true,
    receipt: result.package.receipt,
  };
}
