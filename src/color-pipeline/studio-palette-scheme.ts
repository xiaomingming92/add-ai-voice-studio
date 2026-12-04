import { z } from "zod";

import { VOICE_VISUAL_RULES } from "../caijuehub/strategies/voice-visual-decisions.ts";
import { voicePaletteSchema } from "./contracts.ts";

const palettePolicy = VOICE_VISUAL_RULES.palette;
const studioPaletteThemeSchema = z.enum(
  palettePolicy.import_rules.allowed_themes,
);
const studioPaletteImportKindSchema = z
  .string()
  .refine(
    (kind) =>
      palettePolicy.import_rules.allowed_kinds.some(
        (allowed) => allowed === kind,
      ),
    "Unsupported palette import kind",
  );

export const studioPaletteSlotIndexSchema = z
  .number()
  .int()
  .min(0)
  .max(palettePolicy.slot_count - 1);

export const studioPaletteSchemeInputSchema = z.object({
  schemeKey: z.string().min(1).max(120).optional(),
  slotIndex: studioPaletteSlotIndexSchema,
  name: z
    .string()
    .trim()
    .min(1)
    .max(palettePolicy.import_rules.max_name_length),
  description: z
    .string()
    .trim()
    .max(palettePolicy.import_rules.max_description_length)
    .default(""),
  sourcePaletteId: z.string().min(1),
  theme: studioPaletteThemeSchema,
  palette: voicePaletteSchema,
});

export const studioPaletteSchemeSchema = studioPaletteSchemeInputSchema.extend({
  id: z.string().min(1),
  schemeKey: z.string().min(1).max(120),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const studioPaletteHistoryItemSchema =
  studioPaletteSchemeSchema.extend({
    slotIndex: studioPaletteSlotIndexSchema.nullable(),
  });

export type StudioPaletteSchemeInput = z.infer<
  typeof studioPaletteSchemeInputSchema
>;
export type StudioPaletteScheme = z.infer<typeof studioPaletteSchemeSchema>;
export type StudioPaletteHistoryItem = z.infer<
  typeof studioPaletteHistoryItemSchema
>;

export interface StudioPaletteLibrary {
  schemes: StudioPaletteScheme[];
  history: StudioPaletteHistoryItem[];
}

export interface StudioPaletteImport {
  schemeKey?: string;
  name: string;
  description: string;
  sourcePaletteId: string;
  theme: z.infer<typeof studioPaletteThemeSchema>;
  palette: z.infer<typeof voicePaletteSchema>;
}

const namedPaletteSchemeImportSchema = z.object({
  contractVersion: z.literal(1),
  kind: studioPaletteImportKindSchema,
  schemeKey: z.string().min(1).max(120).optional(),
  name: z
    .string()
    .trim()
    .min(1)
    .max(palettePolicy.import_rules.max_name_length),
  description: z
    .string()
    .trim()
    .max(palettePolicy.import_rules.max_description_length)
    .default(""),
  sourcePaletteId: z.string().min(1),
  theme: studioPaletteThemeSchema,
  palette: voicePaletteSchema,
});

const exportedPaletteDocumentSchema = z.object({
  snapshot: z.object({
    palette: voicePaletteSchema,
    theme: z.enum(["light", "dark"]),
  }),
});

export function parseStudioPaletteImport(text: string): StudioPaletteImport {
  const value: unknown = JSON.parse(text);
  const named = namedPaletteSchemeImportSchema.safeParse(value);
  if (named.success) {
    return {
      schemeKey: named.data.schemeKey,
      name: named.data.name,
      description: named.data.description,
      sourcePaletteId: named.data.sourcePaletteId,
      theme: named.data.theme,
      palette: named.data.palette,
    };
  }

  const scheme = studioPaletteHistoryItemSchema.safeParse(value);
  if (scheme.success) {
    return {
      schemeKey: scheme.data.schemeKey,
      name: scheme.data.name,
      description: scheme.data.description,
      sourcePaletteId: scheme.data.sourcePaletteId,
      theme: scheme.data.theme,
      palette: scheme.data.palette,
    };
  }

  const exported = exportedPaletteDocumentSchema.safeParse(value);
  if (exported.success) {
    const palette = exported.data.snapshot.palette;
    return {
      name: palette.label,
      description: palette.source,
      sourcePaletteId: palette.id,
      theme: exported.data.snapshot.theme,
      palette,
    };
  }

  const palette = voicePaletteSchema.safeParse(value);
  if (palette.success) {
    return {
      name: palette.data.label,
      description: palette.data.source,
      sourcePaletteId: palette.data.id,
      theme: "light",
      palette: palette.data,
    };
  }

  throw new Error(
    "无法识别配色方案文件：需要 Studio 方案 JSON、导出 JSON 或 8 色 VoicePalette",
  );
}
