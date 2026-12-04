import type { ParameterDefinition } from "@/core/parameters/types";
import type { ParameterGroupDefinition } from "@/plugins/contracts";

interface NumberParameterSeed {
  key: string;
  groupId: string;
  defaultValue: number;
  min: number;
  max: number;
  step: number;
}

function numberParameter(seed: NumberParameterSeed): ParameterDefinition {
  return {
    key: seed.key,
    groupId: seed.groupId,
    labelKey: `ai-visual-entity.param.${seed.key}`,
    kind: "number",
    schemaId: "number/v1",
    defaultValue: seed.defaultValue,
    constraints: {
      min: seed.min,
      max: seed.max,
      step: seed.step,
    },
  };
}

const layoutSeeds: readonly NumberParameterSeed[] = [
  { key: "visualEntityDiameter", groupId: "layout", defaultValue: 92, min: 64, max: 132, step: 1 },
  { key: "visualEntityBottom", groupId: "layout", defaultValue: 88, min: 88, max: 190, step: 1 },
  { key: "margin", groupId: "layout", defaultValue: 16, min: 0, max: 30, step: 1 },
  { key: "breathAmount", groupId: "layout", defaultValue: 0.038, min: 0, max: 0.1, step: 0.001 },
  { key: "breathSpeed", groupId: "layout", defaultValue: 1.4, min: 0.2, max: 4, step: 0.01 },
  { key: "pressScale", groupId: "layout", defaultValue: 0.018, min: 0, max: 0.06, step: 0.001 },
];

const glassSeeds: readonly NumberParameterSeed[] = [
  { key: "glassRefraction", groupId: "glass", defaultValue: -44, min: -90, max: -10, step: 1 },
  { key: "glassHeight", groupId: "glass", defaultValue: 16, min: 4, max: 36, step: 1 },
  { key: "glassOpacity", groupId: "glass", defaultValue: 1, min: 0.1, max: 1, step: 0.01 },
  { key: "glassHighlight", groupId: "glass", defaultValue: 0.78, min: 0, max: 1.6, step: 0.01 },
  { key: "glassShadow", groupId: "glass", defaultValue: 0.34, min: 0, max: 1, step: 0.01 },
  { key: "glassCaustic", groupId: "glass", defaultValue: 1.2, min: 0, max: 1.6, step: 0.01 },
  { key: "projectionSoftness", groupId: "glass", defaultValue: 4.2, min: 1, max: 12, step: 0.1 },
  { key: "contourAmount", groupId: "glass", defaultValue: 0.046, min: 0, max: 0.12, step: 0.001 },
  { key: "contourSpeed", groupId: "glass", defaultValue: 0.32, min: 0, max: 1.5, step: 0.01 },
  { key: "contourAudioBoost", groupId: "glass", defaultValue: 4, min: 0, max: 8, step: 0.1 },
];

const strandSeeds: readonly NumberParameterSeed[] = [
  { key: "strandLaneCount", groupId: "strands", defaultValue: 7, min: 4, max: 7, step: 1 },
  { key: "strandSpectrumMix", groupId: "strands", defaultValue: 0, min: 0, max: 1, step: 0.01 },
  { key: "waveScale", groupId: "strands", defaultValue: 0.9, min: 0.4, max: 1.4, step: 0.01 },
  { key: "waveAmplitude", groupId: "strands", defaultValue: 0.22, min: 0.05, max: 0.5, step: 0.01 },
  { key: "waveThickness", groupId: "strands", defaultValue: 3, min: 1, max: 10, step: 0.1 },
  { key: "waveIntensity", groupId: "strands", defaultValue: 2, min: 0.5, max: 12, step: 0.1 },
  { key: "waveAberration", groupId: "strands", defaultValue: 2.6, min: 0, max: 4, step: 0.01 },
  { key: "phaseSpread", groupId: "strands", defaultValue: 0.72, min: 0.1, max: 1.2, step: 0.01 },
  { key: "pathRotation", groupId: "strands", defaultValue: 0.72, min: 0, max: 1.4, step: 0.01 },
  { key: "pathRotationVariance", groupId: "strands", defaultValue: 0.55, min: 0, max: 1, step: 0.01 },
  { key: "dotGlow", groupId: "strands", defaultValue: 0.055, min: 0.01, max: 0.15, step: 0.005 },
  { key: "audioGain", groupId: "strands", defaultValue: 0.48, min: 0.1, max: 1, step: 0.01 },
];

const timingSeeds: readonly NumberParameterSeed[] = [
  { key: "holdMs", groupId: "timing", defaultValue: 300, min: 180, max: 700, step: 10 },
  { key: "thinkingMs", groupId: "timing", defaultValue: 1000, min: 500, max: 2500, step: 50 },
  { key: "successMs", groupId: "timing", defaultValue: 900, min: 400, max: 2000, step: 50 },
  { key: "errorMs", groupId: "timing", defaultValue: 1800, min: 800, max: 4000, step: 100 },
  { key: "cancelMs", groupId: "timing", defaultValue: 600, min: 300, max: 1500, step: 50 },
  { key: "errorShake", groupId: "timing", defaultValue: 3, min: 0, max: 8, step: 0.1 },
];

const allSeeds = [
  ...layoutSeeds,
  ...glassSeeds,
  ...strandSeeds,
  ...timingSeeds,
] as const;

export const AI_VISUAL_ENTITY_PARAMETERS: readonly ParameterDefinition[] = Object.freeze(
  allSeeds.map(numberParameter),
);

function group(
  id: string,
  titleKey: string,
  order: number,
  seeds: readonly NumberParameterSeed[],
): ParameterGroupDefinition {
  return {
    id,
    titleKey,
    order,
    parameterKeys: seeds.map((seed) => seed.key),
  };
}

export const AI_VISUAL_ENTITY_PARAMETER_GROUPS: readonly ParameterGroupDefinition[] =
  Object.freeze([
    group("layout", "ai-visual-entity.group.layout", 0, layoutSeeds),
    group("glass", "ai-visual-entity.group.glass", 1, glassSeeds),
    group("strands", "ai-visual-entity.group.strands", 2, strandSeeds),
    group("timing", "ai-visual-entity.group.timing", 3, timingSeeds),
  ]);
