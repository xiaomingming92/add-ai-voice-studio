import { describe, expect, it } from "vitest";

import type { ExportSnapshot } from "../app/types";
import { buildFlutterConfig } from "./exporter";

const snapshot: ExportSnapshot = {
  params: {
    phaseSpread: 0.72,
    waveAmplitude: 0.22,
    contourAmount: 0,
    strandLaneCount: 4,
    strandSpectrumMix: 1,
    pathRotation: 0,
    pathRotationVariance: 0,
  },
  theme: "light",
  palette: {
    id: "test",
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
  },
};

describe("buildFlutterConfig", () => {
  it("exports the active parameters, theme, and light palette", () => {
    const source = buildFlutterConfig(snapshot);

    expect(source).toContain("exportedPhaseSpread = 0.720");
    expect(source).toContain("exportedWaveAmplitude = 0.220");
    expect(source).toContain("exportedThemeValue = 1");
    expect(source).toContain("exportedContourAmount = 0.000");
    expect(source).toContain("exportedStrandLaneCount = 4.0");
    expect(source).toContain("exportedStrandSpectrumMix = 1.000");
    expect(source).toContain("<double>[1.0000, 0.5000, 0.0000]");
    expect(source).not.toContain("<double>[0.0000, 0.0000, 0.0000]");
  });
});
