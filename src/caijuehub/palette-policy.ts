import { z } from "zod";

import type {
  VoiceVisualPaletteImportPolicy,
  VoiceVisualPalettePolicy,
  VoiceVisualPaletteTheme,
} from "@/caijuehub/strategies/voice-visual-decisions";

const paletteThemeSchema = z.enum([
  "light",
  "dark",
]) satisfies z.ZodType<VoiceVisualPaletteTheme>;

export const voiceVisualPaletteImportPolicySchema = z.object({
  maxFileBytes: z.number().int().min(1_024),
  maxNameLength: z.number().int().min(1).max(200),
  maxDescriptionLength: z.number().int().min(1).max(2_000),
  allowedThemes: z.array(paletteThemeSchema).min(1),
  allowedKinds: z.array(z.string().min(1)).min(1),
}) satisfies z.ZodType<VoiceVisualPaletteImportPolicy>;

export const voiceVisualPalettePolicySchema = z
  .object({
    slotCount: z.number().int().min(1).max(32),
    historyLimit: z.number().int().min(1).max(10_000),
    autoplayMinFilled: z.number().int().min(2).max(32),
    autoplayIntervalMs: z.number().int().min(500).max(120_000),
    transitionDurationMs: z.number().int().min(0).max(10_000),
    requireOverwriteConfirmation: z.boolean(),
    import: voiceVisualPaletteImportPolicySchema,
  })
  .refine((value) => value.autoplayMinFilled <= value.slotCount, {
    message: "autoplayMinFilled must not exceed slotCount",
    path: ["autoplayMinFilled"],
  }) satisfies z.ZodType<VoiceVisualPalettePolicy>;

export function parseVoiceVisualPalettePolicy(
  input: unknown,
): VoiceVisualPalettePolicy {
  return voiceVisualPalettePolicySchema.parse(input);
}
