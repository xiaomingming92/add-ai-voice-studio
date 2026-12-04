import analysisOptions from "@root/flutter-export/analysis_options.yaml??raw";
import flutterFvmrc from "@root/flutter-export/.fvmrc??raw";
import flutterLicense from "@root/LICENSE??raw";
import flutterNotice from "@root/NOTICE.md??raw";
import flutterPubspec from "@root/flutter-export/pubspec.yaml??raw";
import flutterReadme from "@root/flutter-export/README.md??raw";
import addAiVoiceVisual from "@root/flutter-export/lib/add_ai_voice_visual.dart??raw";
import flutterVoiceVisual from "@root/flutter-export/shaders/add_ai_voice_visual.frag??raw";
import flutterModels from "@root/flutter-export/lib/src/model/add_ai_voice_visual_models.dart??raw";
import flutterInteraction from "@root/flutter-export/lib/src/control/add_ai_voice_visual_interaction.dart??raw";
import flutterMotion from "@root/flutter-export/lib/src/algorithm/add_ai_voice_visual_motion.dart??raw";
import flutterShaderProjection from "@root/flutter-export/lib/src/control/add_ai_voice_visual_shader_projection.dart??raw";

import { loadValidatedVoiceVisualPolicy } from "@/caijuehub";
import type {
  VoiceVisualMotionProfile,
  VoiceVisualStateAnimation,
} from "@/caijuehub/strategies/voice-visual-decisions";
import { AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT } from "@/core/contracts/render-contract";
import { buildExportDocument, buildExportManifest } from "@/export/export-manifest";
import type {
  ExportArchive,
  ExportArchiveEntry,
  ExportPlan,
  ExportRequest,
  ExportSnapshot,
  ExportTargetBuilder,
} from "@/export/export-model";

const FLUTTER_FILENAME = "add-ai-voice-visual-flutter.zip";
const FLUTTER_EXPORT_DOCUMENT = "add-ai-voice-visual-export.json";
const FLUTTER_EXAMPLE_ROOT = "/flutter-export/example/";
const flutterTextEntries: Readonly<Record<string, string>> = Object.freeze({
  LICENSE: flutterLicense,
  "NOTICE.md": flutterNotice,
  ".fvmrc": flutterFvmrc,
  "analysis_options.yaml": analysisOptions,
  "pubspec.yaml": flutterPubspec,
  "lib/add_ai_voice_visual.dart": addAiVoiceVisual,
  "lib/src/model/add_ai_voice_visual_models.dart": flutterModels,
  "lib/src/control/add_ai_voice_visual_interaction.dart": flutterInteraction,
  "lib/src/algorithm/add_ai_voice_visual_motion.dart": flutterMotion,
  "lib/src/control/add_ai_voice_visual_shader_projection.dart":
    flutterShaderProjection,
  "shaders/add_ai_voice_visual.frag": flutterVoiceVisual,
  "README.md": flutterReadme,
});

const flutterExampleTextCandidates: Readonly<Record<string, string>> =
  import.meta.glob(
    [
      "/flutter-export/example/.metadata",
      "/flutter-export/example/README.md",
      "/flutter-export/example/analysis_options.yaml",
      "/flutter-export/example/pubspec.yaml",
      "/flutter-export/example/lib/**/*.dart",
      "/flutter-export/example/test/**/*.dart",
      "/flutter-export/example/web/**/*.html",
      "/flutter-export/example/web/**/*.json",
      "/flutter-export/example/android/**/*.xml",
      "/flutter-export/example/android/**/*.kt",
      "/flutter-export/example/android/**/*.java",
      "/flutter-export/example/android/**/*.kts",
      "/flutter-export/example/android/**/*.properties",
      "/flutter-export/example/android/gradlew",
      "/flutter-export/example/android/gradlew.bat",
    ],
    { eager: true, query: "?raw", import: "default" },
  );
const flutterExampleBinaryCandidates: Readonly<Record<string, string>> =
  import.meta.glob(
    [
      "/flutter-export/example/web/**/*.png",
      "/flutter-export/example/android/app/src/main/res/**/*.png",
      "/flutter-export/example/android/gradle/wrapper/gradle-wrapper.jar",
    ],
    { eager: true, query: "?inline", import: "default" },
  );

function exportExampleEntries(
  candidates: Readonly<Record<string, string>>,
): Readonly<Record<string, string>> {
  const entries: [string, string][] = Object.entries(candidates)
    .filter(
      ([path]) =>
        !path.endsWith("/local.properties") &&
        !path.endsWith("/GeneratedPluginRegistrant.java"),
    )
    .map(([path, source]) => [
      path.replace(FLUTTER_EXAMPLE_ROOT, "example/"),
      source,
    ])
    .sort(([left], [right]) => left.localeCompare(right));
  const result: Record<string, string> = {};
  for (const [path, source] of entries) {
    result[path] = source;
  }
  return Object.freeze(result);
}

const flutterExampleTextEntries = exportExampleEntries(
  flutterExampleTextCandidates,
);
const flutterExampleBinaryEntries = exportExampleEntries(
  flutterExampleBinaryCandidates,
);
const FLUTTER_ENTRY_NAMES = Object.freeze([
  ...Object.keys(flutterTextEntries),
  ...Object.keys(flutterExampleTextEntries),
  "lib/exported_config.dart",
  FLUTTER_EXPORT_DOCUMENT,
  ...Object.keys(flutterExampleBinaryEntries),
]);

export const FLUTTER_EXPORT_BUILDER_KEY = "ai-visual-entity.flutter/v1";

async function bytesFromInlineAsset(uri: string) {
  const response = await fetch(uri);
  if (!response.ok) {
    throw new Error("无法读取 Flutter Web 图标资源");
  }
  return new Uint8Array(await response.arrayBuffer());
}

function exportedParameterValue(
  snapshot: ExportSnapshot,
  key: string,
): number {
  const value = snapshot.params[key];
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`Missing exported parameter: ${key}`);
  }
  return value;
}

const FLUTTER_MODE_BY_ID: Readonly<Record<string, string>> = Object.freeze({
  idle: "AddAiVoiceVisualMode.idle",
  holding: "AddAiVoiceVisualMode.holding",
  listening: "AddAiVoiceVisualMode.listening",
  recognizing: "AddAiVoiceVisualMode.recognizing",
  success: "AddAiVoiceVisualMode.success",
  failed: "AddAiVoiceVisualMode.failed",
  cancelled: "AddAiVoiceVisualMode.cancelled",
});

const FLUTTER_MOTION_BY_ID: Readonly<Record<string, string>> = Object.freeze({
  wave: "AddAiVoiceVisualMotionKind.wave",
  dots: "AddAiVoiceVisualMotionKind.dots",
  scale: "AddAiVoiceVisualMotionKind.scale",
  press: "AddAiVoiceVisualMotionKind.press",
  error: "AddAiVoiceVisualMotionKind.error",
});

function flutterModeForId(stateId: string): string {
  const mode = FLUTTER_MODE_BY_ID[stateId];
  if (!mode) {
    throw new Error(`Unsupported Flutter export state: ${stateId}`);
  }
  return mode;
}

function flutterMotionForId(motionId: string): string {
  const motion = FLUTTER_MOTION_BY_ID[motionId];
  if (!motion) {
    throw new Error(`Unsupported Flutter export motion: ${motionId}`);
  }
  return motion;
}

function buildFlutterAnimationPolicy() {
  const animation = loadValidatedVoiceVisualPolicy().animation;
  const motions = Object.entries<VoiceVisualMotionProfile>(
    animation.motions,
  ).map(
    ([motionId, profile]) =>
      `    ${flutterMotionForId(motionId)}: ` +
      `AddAiVoiceVisualMotionProfile(` +
      `response: ${profile.response.toFixed(6)}, ` +
      `dampingRatio: ${profile.dampingRatio.toFixed(6)}),`,
  );
  const states = Object.entries<VoiceVisualStateAnimation>(
    animation.states,
  ).map(
    ([stateId, state]) =>
      `    ${flutterModeForId(stateId)}: ` +
      `AddAiVoiceVisualStateTarget(` +
      `wave: ${state.wave.toFixed(6)}, ` +
      `dots: ${state.dots.toFixed(6)}, ` +
      `scale: ${state.scale.toFixed(6)}, ` +
      `error: ${state.error.toFixed(6)}, ` +
      `waveResponse: ${state.waveResponse.toFixed(6)}),`,
  );
  return (
    `const AddAiVoiceVisualAnimationPolicy exportedAnimationPolicy = ` +
    `AddAiVoiceVisualAnimationPolicy(\n` +
    `  substepHz: ${animation.substepHz.toFixed(6)},\n` +
    `  maxFrameDt: ${animation.maxFrameDt.toFixed(6)},\n` +
    `  phaseWrap: ${animation.phaseWrap.toFixed(6)},\n` +
    `  contourWrap: ${animation.contourWrap.toFixed(6)},\n` +
    `  waveSpeedBase: ${animation.waveSpeedBase.toFixed(6)},\n` +
    `  waveSpeedAudio: ${animation.waveSpeedAudio.toFixed(6)},\n` +
    `  motions: <AddAiVoiceVisualMotionKind, AddAiVoiceVisualMotionProfile>{\n` +
    `${motions.join("\n")}\n` +
    `  },\n` +
    `  states: <AddAiVoiceVisualMode, AddAiVoiceVisualStateTarget>{\n` +
    `${states.join("\n")}\n` +
    `  },\n` +
    `);\n`
  );
}

export function buildFlutterConfig(snapshot: ExportSnapshot) {
  const darkColors = snapshot.palette.dark
    .map((rgb) => `<double>[${rgb.map((value) => value.toFixed(4)).join(", ")}]`)
    .join(",\n  ");
  const lightColors = snapshot.palette.light
    .map((rgb) => `<double>[${rgb.map((value) => value.toFixed(4)).join(", ")}]`)
    .join(",\n  ");
  const darkAlphas = snapshot.palette.darkAlpha
    .map((value) => value.toFixed(3))
    .join(", ");
  const lightAlphas = snapshot.palette.lightAlpha
    .map((value) => value.toFixed(3))
    .join(", ");
  const parameterEntries =
    AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT.exportContract.parameterKeys.map(
      (key) => `  ${key}: ${exportedParameterValue(snapshot, key).toFixed(4)},`,
    );
  return (
    `import 'src/model/add_ai_voice_visual_models.dart';\n\n` +
    `// Generated from accepted artifact snapshot.\n` +
    `const double exportedThemeValue = ${snapshot.theme === "light" ? 1 : 0};\n` +
    `const AddAiVoiceVisualThemeAnimation exportedDarkThemeAnimation = AddAiVoiceVisualThemeAnimation(\n` +
    `  waveGain: 1.0000,\n` +
    `  bodyAlpha: 1.0000,\n` +
    `  rimGain: 1.0000,\n` +
    `  centerGlow: 0.2400,\n` +
    `  causticGlow: 0.2200,\n` +
    `  highlightThreshold: 1.0500,\n` +
    `  highlightCompression: 0.2500,\n` +
    `);\n` +
    `const AddAiVoiceVisualThemeAnimation exportedLightThemeAnimation = AddAiVoiceVisualThemeAnimation(\n` +
    `  waveGain: 0.4200,\n` +
    `  bodyAlpha: 0.3400,\n` +
    `  rimGain: 0.2200,\n` +
    `  centerGlow: 0.0150,\n` +
    `  causticGlow: 0.0400,\n` +
    `  highlightThreshold: 0.7200,\n` +
    `  highlightCompression: 2.0000,\n` +
    `);\n` +
    `const AddAiVoiceVisualStyle defaultAddAiVoiceVisualStyle = AddAiVoiceVisualStyle(\n` +
    `${parameterEntries.join("\n")}\n` +
    `);\n\n` +
    `const List<List<double>> exportedDarkPalette = <List<double>>[\n  ${darkColors},\n];\n` +
    `const List<List<double>> exportedLightPalette = <List<double>>[\n  ${lightColors},\n];\n` +
    `const List<double> exportedDarkPaletteAlpha = <double>[${darkAlphas}];\n` +
    `const List<double> exportedLightPaletteAlpha = <double>[${lightAlphas}];\n\n` +
    buildFlutterAnimationPolicy()
  );
}

export function prepareFlutterExport(
  snapshot: ExportSnapshot,
  request: ExportRequest,
): ExportPlan {
  return {
    request,
    manifest: buildExportManifest("flutter", snapshot, FLUTTER_ENTRY_NAMES),
    filename: FLUTTER_FILENAME,
    entryNames: FLUTTER_ENTRY_NAMES,
    builderKey: FLUTTER_EXPORT_BUILDER_KEY,
  };
}

export async function buildFlutterArchive(
  snapshot: ExportSnapshot,
  plan: ExportPlan,
): Promise<ExportArchive> {
  const binaryEntries = await Promise.all(
    Object.entries(flutterExampleBinaryEntries).map(async ([name, source]) => ({
      name,
      data: await bytesFromInlineAsset(source),
    })),
  );
  const entries: ExportArchiveEntry[] = [
    ...Object.entries(flutterTextEntries).map(([name, data]) => ({ name, data })),
    ...Object.entries(flutterExampleTextEntries).map(([name, data]) => ({
      name,
      data,
    })),
    { name: "lib/exported_config.dart", data: buildFlutterConfig(snapshot) },
    {
      name: FLUTTER_EXPORT_DOCUMENT,
      data: buildExportDocument(plan.manifest, snapshot),
    },
    ...binaryEntries,
  ];
  return {
    filename: plan.filename,
    entries,
  };
}

export const FLUTTER_EXPORT_TARGET: ExportTargetBuilder = {
  target: "flutter",
  builderKey: FLUTTER_EXPORT_BUILDER_KEY,
  prepare: prepareFlutterExport,
  build: buildFlutterArchive,
};
