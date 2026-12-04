import { describe, expect, it } from "vitest";

import {
  CAIJUEHUB_POLICY_NAMESPACE,
  CAIJUEHUB_POLICY_VERSION,
  CaijuehubPolicyStore,
  loadValidatedVoiceVisualPolicy,
  loadCaijuehubPolicySnapshot,
  resolveVoiceVisualPolicy,
} from "@/caijuehub/index";
import { PolicyResolver, StaticPresetStore } from "@/core/effect-workflow/policy";

describe("Caijuehub policy source", () => {
  it("exposes a versioned builtin snapshot", () => {
    const snapshot = loadCaijuehubPolicySnapshot();

    expect(snapshot.namespace).toBe(CAIJUEHUB_POLICY_NAMESPACE);
    expect(snapshot.version).toBe(CAIJUEHUB_POLICY_VERSION);
    expect(snapshot.source).toBe("builtin");
    expect(snapshot.values.governance).toBe(
      "src/caijuehub/voice-visual-rules.toml",
    );
  });

  it("resolves canonical seven-state policy from generated rules", () => {
    const policy = resolveVoiceVisualPolicy();

    expect(policy.canonicalStates).toEqual([
      "idle",
      "holding",
      "listening",
      "recognizing",
      "success",
      "failed",
      "cancelled",
    ]);
    expect(policy.forbidFrameGlobalReads).toBe(true);
    expect(policy.allowedExportTargets).toEqual(["web", "flutter"]);
  });

  it("loads validated Siri-like animation variables from Caijuehub", () => {
    const policy = loadValidatedVoiceVisualPolicy();

    expect(policy.animation.motions.wave).toEqual({
      response: 0.314,
      dampingRatio: 1,
    });
    expect(policy.animation.waveSpeedBase).toBe(-2.5);
    expect(policy.animation.states.recognizing).toEqual({
      wave: 0,
      dots: 1,
      scale: 0.666667,
      error: 0,
      waveResponse: 0.3,
    });
    expect(Object.keys(policy.animation.states).sort()).toEqual(
      [
        "cancelled",
        "failed",
        "holding",
        "idle",
        "listening",
        "recognizing",
        "success",
      ],
    );
  });

  it("is consumed through PolicyResolver", () => {
    const resolver = new PolicyResolver(
      new CaijuehubPolicyStore(),
      new StaticPresetStore([]),
    );
    const result = resolver.resolve(CAIJUEHUB_POLICY_NAMESPACE, 1);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.snapshot.values.governance).toBe(
        "src/caijuehub/voice-visual-rules.toml",
      );
    }
  });
});
