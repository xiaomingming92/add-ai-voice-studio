import { describe, expect, it } from "vitest";

import type {
  ExportRequest,
  ExportSnapshot,
} from "@/export/export-model";
import {
  buildFlutterArchive,
  buildFlutterConfig,
  buildWebArchive,
  buildZipArchive,
} from "@/export/exporter";
import { exportPackageDocumentSchema } from "@/export/export-schema";
import { prepareFlutterExport } from "@/export/targets/flutter";
import { prepareWebExport } from "@/export/targets/web";

const paletteColors = [
  "#FF8000",
  "#00FF00",
  "#0000FF",
  "#FFFFFF",
  "#808080",
  "#336699",
  "#CC3366",
  "#4DB380",
].map((hex, index) => ({
  name: `Color ${index + 1}`,
  code: hex,
  hex,
  rgb: [index / 8, index / 16, index / 32] as [number, number, number],
  alpha: 1,
}));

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
    glassOpacity: 1,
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
    colors: paletteColors,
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

function request(target: ExportRequest["target"]): ExportRequest {
  return {
    artifactId: "artifact-test",
    artifactRevision: 3,
    target,
  };
}

describe("buildFlutterConfig", () => {
  it("exports the active parameters, theme, and light palette", () => {
    const source = buildFlutterConfig(snapshot);

    expect(source).toContain("AddAiVoiceVisualStyle(");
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
      "exportedLightPaletteAlpha = <double>[1.000, 0.800, 0.600, 0.400, 0.200, 0.100, 0.500, 0.900]",
    );
    expect(source).toContain(
      "exportedDarkPaletteAlpha = <double>[1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000]",
    );
    expect(source).toContain("exportedDarkPalette = <List<double>>");
    expect(source).toContain("exportedLightPalette = <List<double>>");
  });
});

describe("export archives", () => {
  it("builds the expected Web component archive", () => {
    const plan = prepareWebExport(snapshot, request("web"));
    const archive = buildWebArchive(snapshot, plan);
    const entries = new Map(
      archive.entries.map((entry) => [entry.name, entry.data]),
    );

    expect(archive.filename).toBe("add-ai-voice-visual-web.zip");
    expect([...entries.keys()]).toEqual([
      "add-ai-voice-visual.js",
      "demo.html",
      "README.md",
      "add-ai-voice-visual-export.json",
    ]);
    const runtime = entries.get("add-ai-voice-visual.js");
    const demo = entries.get("demo.html");
    expect(runtime).toContain('"listening"');
    expect(runtime).toContain("VOICE_VISUAL_ANIMATION_POLICY");
    expect(runtime).toContain("AiVisualEntityState");
    expect(demo).toContain("<add-ai-voice-visual");
    expect(demo).toContain("add-ai-voice-visual.js");

    const document = exportPackageDocumentSchema.parse(
      JSON.parse(String(entries.get("add-ai-voice-visual-export.json"))),
    );
    expect(document.manifest).toMatchObject({
      target: "web",
      runtimeArchitecture: "webgl2-multi-pass",
      theme: "light",
    });
    expect(document.manifest.parameterKeys).toHaveLength(34);
    expect(document.snapshot.params.visualEntityDiameter).toBe(92);

    const zip = buildZipArchive(archive.entries);
    expect(new TextDecoder().decode(zip.slice(0, 2))).toBe("PK");
  });

  it("builds the expected Flutter package archive", async () => {
    const plan = prepareFlutterExport(snapshot, request("flutter"));
    const archive = await buildFlutterArchive(snapshot, plan);
    const entries = new Map(
      archive.entries.map((entry) => [entry.name, entry.data]),
    );

    expect(archive.filename).toBe("add-ai-voice-visual-flutter.zip");
    expect(entries.has("LICENSE")).toBe(true);
    expect(entries.has("NOTICE.md")).toBe(true);
    expect(entries.has("lib/add_ai_voice_visual.dart")).toBe(true);
    expect(entries.has("lib/exported_config.dart")).toBe(true);
    expect(entries.has("shaders/add_ai_voice_visual.frag")).toBe(true);
    const flutterShader = String(entries.get("shaders/add_ai_voice_visual.frag"));
    expect(flutterShader).not.toContain("uniform sampler2D uBackground;");
    expect(flutterShader).toContain("waveEffect(effectGid, uTime, uMouse)");
    expect(flutterShader).toContain("dotsEffect(effectGid, uTime, uMouse)");
    expect(flutterShader).toContain(
      "organicShapeDistance(p, halfSize, uCornerRadius)",
    );
    expect(flutterShader).toContain("highlightBand(d, grad)");
    expect(entries.has("example/web/index.html")).toBe(true);
    expect(entries.has("example/android/app/src/main/AndroidManifest.xml")).toBe(
      true,
    );
    expect(entries.has("example/android/app/build.gradle.kts")).toBe(true);
    expect(
      entries.has("example/android/gradle/wrapper/gradle-wrapper.jar"),
    ).toBe(true);
    expect(entries.has("example/android/local.properties")).toBe(false);
    expect(
      entries.has(
        "example/android/app/src/main/java/io/flutter/plugins/GeneratedPluginRegistrant.java",
      ),
    ).toBe(false);
    expect(entries.has(".add/data/add.sqlite")).toBe(false);
    expect(entries.has(".codex")).toBe(false);

    const document = exportPackageDocumentSchema.parse(
      JSON.parse(String(entries.get("add-ai-voice-visual-export.json"))),
    );
    expect(document.manifest).toMatchObject({
      target: "flutter",
      runtimeArchitecture: "flutter-single-pass",
    });
    expect(document.manifest.parameterKeys).toContain(
      "visualEntityDiameter",
    );
    expect(document.manifest.files).toContain(
      "example/android/app/src/main/AndroidManifest.xml",
    );
    expect(document.manifest.files).toHaveLength(entries.size);
  });
});
