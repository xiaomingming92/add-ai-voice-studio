import { z } from "zod";

import type { VoicePalette } from "@/app/types";
import { voicePaletteSchema } from "@/color-pipeline/contracts";

export const pantoneSnapshotSchema = z.object({
  contractVersion: z.literal(1),
  seedHash: z.string().regex(/^[a-f0-9]{64}$/),
  palettes: z.array(voicePaletteSchema).min(1),
});

export function parsePantoneSnapshot(input: unknown): VoicePalette[] {
  const parsed = pantoneSnapshotSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("INVALID_PANTONE_SNAPSHOT");
  }
  return parsed.data.palettes;
}
