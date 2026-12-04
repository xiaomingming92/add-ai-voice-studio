import { describe, expect, it } from "vitest";

import type { ExportSnapshot } from "@/app/types";
import { buildFlutterConfig } from "@/export/exporter";

const snapshot: ExportSnapshot = {
  params: {
    visualEntityDiameter: 92,
    visualEntityBottom: 88,
    margin: 16,
    breathAmount: 0.038,
    breathSpeed: 1.4,
    pressScale: 0.018,
    glassRefraction: -44,
    glassHeight: 16,
    glassHighlight: 0.78,
    glassShadow: 0.34,
    glassCaustic: 1.2,
    projectionSoftness: 4.2,
    phaseSpread: 0.72,
    contourAmount: 0,
    contourSpeed: 0.32,
    contourAudioBoost: 4,
    waveAmplitude: 0.22,
    strandLaneCount: 4,
    strandSpectrumMix: 1,
    waveScale: 0.9,
    waveThickness: 3,
    waveIntensity: 2,
    waveAberration: 2.6,
    pathRotation: 0,
    pathRotationVariance: 0,
    dotGlow: 0.055,
    audioGain: 0.48,
    holdMs: 300,
    thinkingMs: 1000,
    successMs: 900,
    errorMs: 1800,
    cancelMs: 600,
    errorShake: 3,
  },
  theme: "light",
  palette: {
    id: "test",
    sourceId: "custom",
    year: 2026,
    label: "Test",
    source: "Test",
    colors: [],
    dark: [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ],
    light: [
      [1, 0.5, 0],
      [0, 1, 0],
      [0, 0, 1],
      [1, 1, 1],
      [0.5, 0.5, 0.5],
      [0.2, 0.4, 0.6],
      [0.8, 0.2, 0.4],
      [0.3, 0.7, 0.5],
    ],
    darkAlpha: [1, 1, 1, 1, 1, 1, 1, 1],
    lightAlpha: [1, 0.8, 0.6, 0.4, 0.2, 0.1, 0.5, 0.9],
  },
};

describe("buildFlutterConfig", () => {
  it("exports the active parameters, theme, and light palette", () => {
    const source = buildFlutterConfig(snapshot);

    expect(source).toContain("class AddAiVoiceVisualStyle");
    expect(source).toContain("phaseSpread: 0.7200");
    expect(source).toContain("waveAmplitude: 0.2200");
    expect(source).toContain("exportedThemeValue = 1");
    expect(source).toContain("contourAmount: 0.0000");
    expect(source).toContain("strandLaneCount: 4.0000");
    expect(source).toContain("strandSpectrumMix: 1.0000");
    expect(source).toContain("glassRefraction: -44.0000");
    expect(source).toContain("holdMs: 300.0000");
    expect(source).toContain("<double>[1.0000, 0.5000, 0.0000]");
    expect(source).toContain(
      "exportedPaletteAlpha = <double>[1.000, 0.800, 0.600, 0.400, 0.200, 0.100, 0.500, 0.900]",
    );
    expect(source).not.toContain("<double>[0.0000, 0.0000, 0.0000]");
  });
});
