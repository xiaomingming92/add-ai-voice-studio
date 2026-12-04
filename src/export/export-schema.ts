import { z } from "zod";

import { voicePaletteSchema } from "@/color-pipeline/contracts";

export const artifactExportSnapshotSchema = z.object({
  theme: z.enum(["dark", "light"]),
  palette: voicePaletteSchema,
});
