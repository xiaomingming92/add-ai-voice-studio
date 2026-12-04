import type { CSSProperties } from "react";

import type { VoiceParams } from "@/app/types";

export interface DeviceAiVisualEntityStyle extends CSSProperties {
  "--ai-visual-entity-bottom": string;
  "--ai-visual-entity-diameter": string;
  "--ai-visual-entity-radius": string;
  "--ai-visual-entity-trigger-size": string;
  "--ai-visual-entity-trigger-radius": string;
}

function numericParameter(
  params: VoiceParams,
  key: string,
  fallback: number,
) {
  const value = params[key];
  return typeof value === "number" ? value : fallback;
}

export function buildDeviceAiVisualEntityStyle(params: VoiceParams): DeviceAiVisualEntityStyle {
  const diameter = numericParameter(params, "visualEntityDiameter", 92);
  const triggerSize = Math.max(88, diameter + 34);
  return {
    "--ai-visual-entity-bottom": `${numericParameter(params, "visualEntityBottom", 88)}px`,
    "--ai-visual-entity-diameter": `${diameter}px`,
    "--ai-visual-entity-radius": `${diameter / 2}px`,
    "--ai-visual-entity-trigger-size": `${triggerSize}px`,
    "--ai-visual-entity-trigger-radius": `${triggerSize / 2}px`,
  };
}
