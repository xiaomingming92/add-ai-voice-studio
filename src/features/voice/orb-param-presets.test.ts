import { describe, expect, it } from "vitest";

import type { VoiceParams } from "../../app/types";
import {
  applyParamPreset,
  isParamPresetActive,
  outlineParamPresets,
  strandParamPresets,
} from "./orb-param-presets";

const params: VoiceParams = {
  contourAmount: 0.046,
  phaseSpread: 0.72,
  pathRotation: 0.72,
  pathRotationVariance: 0.55,
  strandLaneCount: 7,
  strandSpectrumMix: 0,
};

describe("orb parameter presets", () => {
  it("applies outline preset as a pure parameter patch", () => {
    const next = applyParamPreset(params, outlineParamPresets[1]);

    expect(next.contourAmount).toBe(0);
    expect(next.phaseSpread).toBe(0.72);
    expect(params.contourAmount).toBe(0.046);
  });

  it("keeps strand presets as shortcuts over generic controls", () => {
    const preset = strandParamPresets[1];
    const next = applyParamPreset(params, preset);

    expect(next).toMatchObject({
      strandLaneCount: 4,
      strandSpectrumMix: 1,
      phaseSpread: 0,
      pathRotation: 0,
      pathRotationVariance: 0,
    });
    expect(isParamPresetActive(next, preset)).toBe(true);
    expect(isParamPresetActive(params, preset)).toBe(false);
  });
});
