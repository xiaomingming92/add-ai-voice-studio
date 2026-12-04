import { z } from "zod";

import type {
  VoiceVisualAnimationPolicy,
  VoiceVisualMotionProfile,
  VoiceVisualStateAnimation,
} from "@/caijuehub/strategies/voice-visual-decisions";

export const voiceVisualMotionProfileSchema = z.object({
  response: z.number().positive(),
  dampingRatio: z.number().nonnegative(),
}) satisfies z.ZodType<VoiceVisualMotionProfile>;

export const voiceVisualStateAnimationSchema = z.object({
  wave: z.number().finite(),
  dots: z.number().finite(),
  scale: z.number().positive(),
  error: z.number().min(0).max(1),
  waveResponse: z.number().positive(),
}) satisfies z.ZodType<VoiceVisualStateAnimation>;

export const voiceVisualAnimationPolicySchema = z.object({
  substepHz: z.number().int().positive(),
  maxFrameDt: z.number().positive(),
  phaseWrap: z.number().positive(),
  contourWrap: z.number().positive(),
  waveSpeedBase: z.number().finite(),
  waveSpeedAudio: z.number().finite(),
  motions: z.object({
    wave: voiceVisualMotionProfileSchema,
    dots: voiceVisualMotionProfileSchema,
    scale: voiceVisualMotionProfileSchema,
    press: voiceVisualMotionProfileSchema,
    error: voiceVisualMotionProfileSchema,
  }),
  states: z.record(z.string(), voiceVisualStateAnimationSchema),
}) satisfies z.ZodType<VoiceVisualAnimationPolicy>;

export function parseVoiceVisualAnimationPolicy(
  input: unknown,
): VoiceVisualAnimationPolicy {
  return voiceVisualAnimationPolicySchema.parse(input);
}
