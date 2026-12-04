import type { CSSProperties } from "react";

import type { VoiceParams } from "@/app/types";

export interface DeviceOrbStyle extends CSSProperties {
  "--orb-bottom": string;
  "--orb-diameter": string;
  "--orb-radius": string;
  "--orb-trigger-size": string;
  "--orb-trigger-radius": string;
}

function numericParameter(
  params: VoiceParams,
  key: string,
  fallback: number,
) {
  const value = params[key];
  return typeof value === "number" ? value : fallback;
}

export function buildDeviceOrbStyle(params: VoiceParams): DeviceOrbStyle {
  const diameter = numericParameter(params, "orbDiameter", 92);
  const triggerSize = Math.max(88, diameter + 34);
  return {
    "--orb-bottom": `${numericParameter(params, "orbBottom", 88)}px`,
    "--orb-diameter": `${diameter}px`,
    "--orb-radius": `${diameter / 2}px`,
    "--orb-trigger-size": `${triggerSize}px`,
    "--orb-trigger-radius": `${triggerSize / 2}px`,
  };
}
