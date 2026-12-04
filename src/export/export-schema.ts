import { z } from "zod";

import { voicePaletteSchema } from "@/color-pipeline/contracts";
import { AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT } from "@/core/contracts/render-contract";

export const exportTargetSchema = z.enum(["web", "flutter"]);

export const artifactExportSnapshotSchema = z.object({
  theme: z.enum(["dark", "light"]),
  palette: voicePaletteSchema,
});

const exportCapabilitySchema = z.enum(
  AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT.exportContract.capabilities,
);

const excludedStudioCapabilitySchema = z.enum(
  AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT.exportContract.studioOnly,
);

export const exportPackageManifestSchema = z.object({
  format: z.literal("add-ai-voice-visual-export/v1"),
  target: exportTargetSchema,
  runtimeArchitecture: z.enum([
    "webgl2-multi-pass",
    "flutter-single-pass",
  ]),
  publicApi: z.array(z.string().min(1)).min(1),
  capabilities: z.array(exportCapabilitySchema).min(1),
  excludedStudioCapabilities: z.array(excludedStudioCapabilitySchema).min(1),
  parameterKeys: z.array(z.string().min(1)).length(34),
  files: z.array(z.string().min(1)).min(1),
  theme: z.enum(["dark", "light"]),
  paletteId: z.string().min(1),
});

export const exportPackageDocumentSchema = z.object({
  manifest: exportPackageManifestSchema,
  snapshot: z.object({
    params: z.record(z.string(), z.number().finite()),
    theme: z.enum(["dark", "light"]),
    palette: voicePaletteSchema,
  }),
});

export type ExportPackageManifest = z.infer<
  typeof exportPackageManifestSchema
>;
