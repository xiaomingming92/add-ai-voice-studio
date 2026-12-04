import type { ExportTarget } from "@/app/types";
import { AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT } from "@/core/contracts/render-contract";
import type { ExportSnapshot } from "@/export/export-model";
import type { ExportPackageManifest } from "@/export/export-schema";

export function buildExportManifest(
  target: ExportTarget,
  snapshot: ExportSnapshot,
  files: readonly string[],
): ExportPackageManifest {
  const contract = AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT;
  const identity = contract.publicIdentity;
  return {
    format: "add-ai-voice-visual-export/v1",
    target,
    runtimeArchitecture:
      target === "web" ? "webgl2-multi-pass" : "flutter-single-pass",
    publicApi:
      target === "web"
        ? [
            identity.webElement,
            identity.webBundle,
            identity.webModeEvent,
            identity.webThemeEvent,
            ...contract.publicApi.webMethods,
          ]
        : [
            identity.flutterPackage,
            identity.flutterLibrary,
            identity.flutterWidget,
            identity.flutterModeEnum,
            identity.flutterThemeEnum,
            ...contract.publicApi.flutterProperties,
          ],
    capabilities: [...contract.exportContract.capabilities],
    excludedStudioCapabilities: [...contract.exportContract.studioOnly],
    parameterKeys: [...contract.exportContract.parameterKeys],
    files: [...files],
    theme: snapshot.theme,
    paletteId: snapshot.palette.id,
  };
}

export function buildExportDocument(
  manifest: ExportPackageManifest,
  snapshot: ExportSnapshot,
): string {
  return JSON.stringify({ manifest, snapshot }, null, 2);
}
