import type { VoiceParams } from "../../app/types";

export interface OrbParamPreset {
  id: string;
  label: string;
  description: string;
  patch: Partial<VoiceParams>;
}

export const outlineParamPresets: OrbParamPreset[] = [
  {
    id: "organic",
    label: "有机轮廓",
    description: "保留低频连续起伏，外轮廓持续流动",
    patch: {
      contourAmount: 0.046,
    },
  },
  {
    id: "round",
    label: "圆形轮廓",
    description: "关闭外轮廓起伏，保持标准圆形玻璃",
    patch: {
      contourAmount: 0,
    },
  },
];

export const strandParamPresets: OrbParamPreset[] = [
  {
    id: "multi-lane",
    label: "多层流动",
    description: "七层绞丝、独立路径转向和差异化色场",
    patch: {
      strandLaneCount: 7,
      strandSpectrumMix: 0,
      phaseSpread: 0.72,
      pathRotation: 0.72,
      pathRotationVariance: 0.55,
    },
  },
  {
    id: "four-spectrum",
    label: "四点光谱",
    description: "四层固定相位绞丝，使用光谱三原色直接着色",
    patch: {
      strandLaneCount: 4,
      strandSpectrumMix: 1,
      phaseSpread: 0,
      pathRotation: 0,
      pathRotationVariance: 0,
    },
  },
];

export function applyParamPreset(
  current: VoiceParams,
  preset: OrbParamPreset,
): VoiceParams {
  const next = { ...current };
  for (const [key, value] of Object.entries(preset.patch)) {
    if (typeof value === "number") {
      next[key] = value;
    }
  }
  return next;
}

export function isParamPresetActive(
  current: VoiceParams,
  preset: OrbParamPreset,
): boolean {
  return Object.entries(preset.patch).every(
    ([key, value]) => current[key] === value,
  );
}
