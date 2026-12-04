import type { ParameterProjectionBinding } from "@/core/parameters/types";

const uniformKeys = [
  "breathAmount",
  "breathSpeed",
  "pressScale",
  "glassRefraction",
  "glassHeight",
  "glassHighlight",
  "glassShadow",
  "glassCaustic",
  "projectionSoftness",
  "contourAmount",
  "contourSpeed",
  "contourAudioBoost",
  "strandLaneCount",
  "strandSpectrumMix",
  "waveScale",
  "waveAmplitude",
  "waveThickness",
  "waveIntensity",
  "waveAberration",
  "phaseSpread",
  "pathRotation",
  "pathRotationVariance",
  "dotGlow",
  "audioGain",
] as const;

export const ORB_PROJECTIONS: readonly ParameterProjectionBinding[] =
  Object.freeze(
    uniformKeys.map((parameterKey) => ({
      parameterKey,
      target: { kind: "uniform" as const, key: parameterKey },
    })),
  );
