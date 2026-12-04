import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import {
  AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT,
  renderImplementationContractSchema,
} from "@/core/contracts/render-contract";

const root = process.cwd();
const contract = AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT;
const parsed = renderImplementationContractSchema.safeParse(contract);
const failures: string[] = [];

if (!parsed.success) {
  failures.push(
    ...parsed.error.issues.map(
      (issue) =>
        `${issue.path.join(".") || "contract"}: ${issue.message}`,
    ),
  );
}

const requiredFiles = [
  ...contract.requiredWebglFiles,
  ...contract.requiredFlutterFiles,
  "src/engine/uniforms.js",
  "src/export/web-runtime.js",
  "src/export/exporter.ts",
  "src/export/targets/web.ts",
  "src/export/targets/flutter.ts",
  "flutter-export/pubspec.yaml",
  "scripts/generate-shader-targets.ts",
];

for (const file of requiredFiles) {
  if (!existsSync(join(root, file))) {
    failures.push(`${file}: required render file is missing`);
  }
}

function source(file: string): string {
  return readFileSync(join(root, file), "utf8");
}

const runtimeFiles = [
  ...contract.requiredWebglFiles,
  ...contract.requiredFlutterFiles,
  "src/engine/uniforms.js",
  "src/export/web-runtime.js",
  "src/export/exporter.ts",
  "src/export/targets/web.ts",
  "src/export/targets/flutter.ts",
  "flutter-export/pubspec.yaml",
];
const runtimeSource = runtimeFiles.map(source).join("\n");
const lowerRuntimeSource = runtimeSource.toLowerCase();

for (const marker of contract.forbiddenSourceMarkers) {
  if (lowerRuntimeSource.includes(marker.toLowerCase())) {
    failures.push(`runtime source contains forbidden marker: ${marker}`);
  }
}

const retiredPublicNames = [
  "robot_ai_visual_entity",
  "RobotAiVisualEntity",
  "robot-ai-visual-entity",
  "farm-ai-visual-entity",
  "farm_ai_visual_entity",
  "lib/robot_ai_visual_entity.dart",
  "shaders/ai_visual_entity.frag",
];
for (const retiredName of retiredPublicNames) {
  if (runtimeSource.includes(retiredName)) {
    failures.push(`runtime source retains retired public name: ${retiredName}`);
  }
}

const webRuntime = source("src/export/web-runtime.js");
for (const value of [
  contract.publicIdentity.webElement,
  contract.publicIdentity.webModeEvent,
  contract.publicIdentity.webThemeEvent,
]) {
  if (!webRuntime.includes(value)) {
    failures.push(`src/export/web-runtime.js: missing ${value}`);
  }
}
for (const attribute of contract.publicApi.webAttributes) {
  if (!webRuntime.includes(`"${attribute}"`)) {
    failures.push(`src/export/web-runtime.js: missing attribute ${attribute}`);
  }
}
for (const method of contract.publicApi.webMethods) {
  if (!webRuntime.includes(`${method}(`)) {
    failures.push(`src/export/web-runtime.js: missing method ${method}`);
  }
}
for (const mode of contract.publicApi.modes) {
  if (!webRuntime.includes(`"${mode}"`)) {
    failures.push(`src/export/web-runtime.js: missing mode ${mode}`);
  }
}

const flutterLibrary = [
  "flutter-export/lib/add_ai_voice_visual.dart",
  "flutter-export/lib/src/model/add_ai_voice_visual_models.dart",
]
  .map(source)
  .join("\n");
for (const property of contract.publicApi.flutterProperties) {
  if (!flutterLibrary.includes(property)) {
    failures.push(
      `flutter-export/lib/add_ai_voice_visual.dart: missing property ${property}`,
    );
  }
}

const webExporter = [
  "src/export/exporter.ts",
  "src/export/targets/web.ts",
  "src/export/targets/flutter.ts",
]
  .map(source)
  .join("\n");
for (const value of [
  contract.publicIdentity.webBundle,
  contract.publicIdentity.webExportData,
  contract.publicIdentity.webArchive,
  contract.publicIdentity.flutterArchive,
]) {
  if (!webExporter.includes(value)) {
    failures.push(`src/export/exporter.ts: missing ${value}`);
  }
}

const flutterPubspec = source("flutter-export/pubspec.yaml");
for (const value of [
  `name: ${contract.publicIdentity.flutterPackage}`,
  contract.publicIdentity.flutterShader,
]) {
  if (!flutterPubspec.includes(value)) {
    failures.push(`flutter-export/pubspec.yaml: missing ${value}`);
  }
}

for (const value of [
  `class ${contract.publicIdentity.flutterWidget}`,
  `enum ${contract.publicIdentity.flutterModeEnum}`,
  `enum ${contract.publicIdentity.flutterThemeEnum}`,
]) {
  if (!flutterLibrary.includes(value)) {
    failures.push(
      `flutter-export/lib/add_ai_voice_visual.dart: missing ${value}`,
    );
  }
}
for (const mode of contract.publicApi.modes) {
  if (!flutterLibrary.includes(mode)) {
    failures.push(
      `flutter-export/lib/add_ai_voice_visual.dart: missing mode ${mode}`,
    );
  }
}

const uniformsSource = source("src/engine/uniforms.js");
const samplerNames = {
  background: ["uBackground"],
  wave: [],
  dots: [],
  compose: ["uEffectTexture"],
  glass: ["uSceneTexture", "uBackground"],
} satisfies Record<(typeof contract.passOrder)[number], string[]>;
const shaderByPass = {
  background: "src/engine/shaders/background.frag.glsl",
  wave: "src/engine/shaders/wave.frag.glsl",
  dots: "src/engine/shaders/dots.frag.glsl",
  compose: "src/engine/shaders/compose.frag.glsl",
  glass: "src/engine/shaders/glass.frag.glsl",
} satisfies Record<(typeof contract.passOrder)[number], string>;

for (const passId of contract.passOrder) {
  const shader = source(shaderByPass[passId]);
  const declared = new Set(
    [...shader.matchAll(/uniform\s+\w+\s+([A-Za-z_][A-Za-z0-9_]*)\s*;/g)]
      .map((match) => match[1]),
  );
  for (const sampler of samplerNames[passId]) {
    declared.delete(sampler);
  }
  const objectMatch = new RegExp(
    `const ${passId} = \\{([\\s\\S]*?)\\n    \\};`,
  ).exec(uniformsSource);
  if (!objectMatch) {
    failures.push(
      `src/engine/uniforms.js: cannot locate ${passId} uniform map`,
    );
    continue;
  }
  const mapped = new Set(
    [...objectMatch[1].matchAll(/^\s{6}([A-Za-z_][A-Za-z0-9_]*):/gm)]
      .map((match) => match[1]),
  );
  for (const uniform of mapped) {
    if (!declared.has(uniform)) {
      failures.push(`${shader}: mapped uniform ${uniform} is not declared`);
    }
  }
  for (const uniform of declared) {
    if (!mapped.has(uniform)) {
      failures.push(
        `src/engine/uniforms.js: ${passId} does not map ${uniform}`,
      );
    }
  }
}

const waveShader = source("src/engine/shaders/generated/wave.frag.glsl");
const dotsShader = source("src/engine/shaders/generated/dots.frag.glsl");
const flutterShader = source("flutter-export/shaders/add_ai_voice_visual.frag");
for (const functionName of [
  "waveEffect(",
  "dotsEffect(",
  "organicShapeDistance(",
  "highlightBand(",
]) {
  if (!flutterShader.includes(functionName)) {
    failures.push(
      `flutter-export/shaders/add_ai_voice_visual.frag: missing shared function ${functionName}`,
    );
  }
}
if (flutterShader.includes("uniform sampler2D uBackground;")) {
  failures.push(
    "flutter-export/shaders/add_ai_voice_visual.frag: exported entity must not depend on a host background sampler",
  );
}
const waveLoop = /for\s*\(\s*int\s+i\s*=\s*0\s*;\s*i\s*<\s*(\d+)\s*;/.exec(
  waveShader,
);
const dotLoops = [
  ...dotsShader.matchAll(
    /for\s*\(\s*int\s+i\s*=\s*0\s*;\s*i\s*<\s*(\d+)\s*;/g,
  ),
].map((match) => Number(match[1]));

if (Number(waveLoop?.[1] ?? Number.POSITIVE_INFINITY) > contract.budgets.maxWaveLanes) {
  failures.push("wave shader exceeds the fixed lane budget");
}
if (!dotLoops.includes(contract.budgets.maxDotPoints)) {
  failures.push(
    `dots shader must declare ${contract.budgets.maxDotPoints} color samples`,
  );
}
if (!dotLoops.includes(6)) {
  failures.push("dots shader must declare six paired-dot groups");
}

const renderer = source("src/engine/renderer.js");
const drawCalls = (renderer.match(/this\._draw\(/g) ?? []).length;
if (drawCalls !== contract.budgets.maxSteadyStateDrawCalls) {
  failures.push(
    `renderer draws ${drawCalls} passes; budget is ${contract.budgets.maxSteadyStateDrawCalls}`,
  );
}
if (!renderer.includes(`DPR_CAP = ${contract.budgets.maxDevicePixelRatio}`)) {
  failures.push("renderer DPR cap differs from the render contract");
}
if (renderer.includes("readPixels")) {
  failures.push("renderer must not read back pixels in the frame loop");
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(
  `Render contract PASS: ${contract.passOrder.length} passes, ${contract.publicApi.modes.length} modes, public identity and uniforms verified.`,
);
