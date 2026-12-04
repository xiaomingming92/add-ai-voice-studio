import type {
  EffectPolicySnapshot,
  PolicyStore,
} from "@/core/effect-workflow/policy";
import { VOICE_VISUAL_RULES } from "@/caijuehub/strategies/voice-visual-decisions";

export const CAIJUEHUB_POLICY_NAMESPACE = "orb.presets";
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

export class CaijuehubPolicyStore implements PolicyStore {
  list(): readonly EffectPolicySnapshot[] {
    return [loadCaijuehubPolicySnapshot()];
  }
}
