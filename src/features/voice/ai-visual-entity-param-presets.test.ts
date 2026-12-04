import { describe, expect, it } from "vitest";

import type { VoiceParams } from "@/app/types";
import {
  applyPresetCommand,
  isParamPresetActive,
  outlineParamPresets,
  strandParamPresets,
} from "@/features/voice/ai-visual-entity-param-presets";

const params: VoiceParams = {
  contourAmount: 0.046,
  phaseSpread: 0.72,
  pathRotation: 0.72,
  pathRotationVariance: 0.55,
  strandLaneCount: 7,
  strandSpectrumMix: 0,
};

describe("visualEntity parameter presets", () => {
  it("applies outline preset through a command intent", () => {
    const result = applyPresetCommand(
      params,
      outlineParamPresets[1].commandIntent,
      new Set(Object.keys(params)),
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.values.contourAmount).toBe(0);
      expect(result.values.phaseSpread).toBe(0.72);
    }
    expect(params.contourAmount).toBe(0.046);
  });

  it("keeps strand presets as shortcuts over generic controls", () => {
    const preset = strandParamPresets[1];
    const result = applyPresetCommand(
      params,
      preset.commandIntent,
      new Set(Object.keys(params)),
    );

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.values).toMatchObject({
      strandLaneCount: 4,
      strandSpectrumMix: 1,
      phaseSpread: 0,
      pathRotation: 0,
      pathRotationVariance: 0,
    });
    expect(isParamPresetActive(result.values, preset)).toBe(true);
    expect(isParamPresetActive(params, preset)).toBe(false);
  });

  it("rejects an unknown parameter in a preset command", () => {
    const result = applyPresetCommand(
      params,
      {
        commandType: "apply-parameter-preset",
        payloadSchemaId: "ai-visual-entity.parameter-preset/v1",
        payload: { missing: 1 },
      },
      new Set(Object.keys(params)),
    );

    expect(result).toEqual({ ok: false, code: "UNKNOWN_PARAMETER" });
  });
});
