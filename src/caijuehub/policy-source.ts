import type {
  EffectPolicySnapshot,
  PolicyStore,
} from "@/core/effect-workflow/policy";
import {
  resolveVoiceVisualPolicy,
  VOICE_VISUAL_RULES,
  type VoiceVisualPolicy,
} from "@/caijuehub/strategies/voice-visual-decisions";
import { parseVoiceVisualAnimationPolicy } from "@/caijuehub/animation-policy";
import { parseVoiceVisualPalettePolicy } from "@/caijuehub/palette-policy";

export const CAIJUEHUB_POLICY_NAMESPACE = "ai-visual-entity.presets";
export const CAIJUEHUB_POLICY_VERSION = 1;

export function loadCaijuehubPolicySnapshot(): EffectPolicySnapshot {
  return Object.freeze({
    namespace: CAIJUEHUB_POLICY_NAMESPACE,
    version: CAIJUEHUB_POLICY_VERSION,
    source: "builtin",
    values: Object.freeze({
      ...VOICE_VISUAL_RULES,
      governance: "src/caijuehub/voice-visual-rules.toml",
    }),
  });
}

export function loadValidatedVoiceVisualPolicy(): VoiceVisualPolicy {
  const policy = resolveVoiceVisualPolicy();
  const animation = parseVoiceVisualAnimationPolicy(policy.animation);
  const palette = parseVoiceVisualPalettePolicy(policy.palette);
  const canonicalStates = new Set(policy.canonicalStates);
  const animationStates = Object.keys(animation.states);
  if (
    animationStates.length !== canonicalStates.size ||
    animationStates.some((stateId) => !canonicalStates.has(stateId))
  ) {
    throw new Error("POLICY_ANIMATION_STATE_MISMATCH");
  }
  return Object.freeze({
    ...policy,
    palette,
    animation,
  });
}

export class CaijuehubPolicyStore implements PolicyStore {
  list(): readonly EffectPolicySnapshot[] {
    return [loadCaijuehubPolicySnapshot()];
  }
}
