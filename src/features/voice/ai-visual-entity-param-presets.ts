import { z } from "zod";

import type { VoiceParams } from "@/app/types";
import type { PresetCommandIntent } from "@/core/effect-workflow/policy";

export type AiVisualEntityParamPresetPayload = Record<string, number>;
const visualEntityParamPresetPayloadSchema = z.record(
  z.string(),
  z.number().finite(),
);

export interface AiVisualEntityParamPreset {
  id: string;
  label: string;
  description: string;
  commandIntent: PresetCommandIntent;
}

export type ApplyPresetResult =
  | { ok: true; values: VoiceParams }
  | { ok: false; code: "INVALID_PRESET_COMMAND" | "UNKNOWN_PARAMETER" };

function preset(
  id: string,
  label: string,
  description: string,
  payload: AiVisualEntityParamPresetPayload,
): AiVisualEntityParamPreset {
  return {
    id,
    label,
    description,
    commandIntent: {
      commandType: "apply-parameter-preset",
      payloadSchemaId: "ai-visual-entity.parameter-preset/v1",
      payload,
    },
  };
}

export const outlineParamPresets: readonly AiVisualEntityParamPreset[] = Object.freeze([
  preset("organic", "有机轮廓", "保留低频连续起伏，外轮廓持续流动", {
    contourAmount: 0.046,
  }),
  preset("round", "圆形轮廓", "关闭外轮廓起伏，保持标准圆形玻璃", {
    contourAmount: 0,
  }),
]);

export const strandParamPresets: readonly AiVisualEntityParamPreset[] = Object.freeze([
  preset("multi-lane", "多层流动", "七层绞丝、独立路径转向和差异化色场", {
    strandLaneCount: 7,
    strandSpectrumMix: 0,
    phaseSpread: 0.72,
    pathRotation: 0.72,
    pathRotationVariance: 0.55,
  }),
  preset(
    "four-spectrum",
    "四点光谱",
    "四层固定相位绞丝，使用光谱三原色直接着色",
    {
      strandLaneCount: 4,
      strandSpectrumMix: 1,
      phaseSpread: 0,
      pathRotation: 0,
      pathRotationVariance: 0,
    },
  ),
]);

function intentPayload(intent: PresetCommandIntent): unknown {
  return intent.payload;
}

export function isParamPresetActive(
  current: VoiceParams,
  presetDefinition: AiVisualEntityParamPreset,
): boolean {
  const payload = visualEntityParamPresetPayloadSchema.safeParse(
    intentPayload(presetDefinition.commandIntent),
  );
  return payload.success && Object.entries(payload.data).every(
    ([key, value]) => current[key] === value,
  );
}

export function applyPresetCommand(
  current: VoiceParams,
  intent: PresetCommandIntent,
  knownParameterKeys: ReadonlySet<string>,
): ApplyPresetResult {
  if (
    intent.commandType !== "apply-parameter-preset" ||
    intent.payloadSchemaId.length === 0
  ) {
    return { ok: false, code: "INVALID_PRESET_COMMAND" };
  }
  const payloadResult = visualEntityParamPresetPayloadSchema.safeParse(
    intentPayload(intent),
  );
  if (!payloadResult.success) {
    return { ok: false, code: "INVALID_PRESET_COMMAND" };
  }
  const payload = payloadResult.data;
  if (
    Object.entries(payload).some(
      ([key, value]) =>
        !knownParameterKeys.has(key) || typeof value !== "number",
    )
  ) {
    return { ok: false, code: "UNKNOWN_PARAMETER" };
  }
  return {
    ok: true,
    values: Object.freeze({ ...current, ...payload }),
  };
}
