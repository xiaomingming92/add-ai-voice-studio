import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const requiredFiles = [
  ".fvmrc",
  "analysis_options.yaml",
  "index.html",
  "docs/web-react-migration.md",
  "docs/orb-style-preset-api.md",
  "docs/color-template-integration.md",
  "src/main.tsx",
  "src/app/App.tsx",
  "src/app/types.ts",
  "src/app/useVoicePrototype.ts",
  "src/theme/theme-store.ts",
  "src/theme/theme-bridge.ts",
  "src/theme/theme-store.test.ts",
  "src/theme/theme-bridge.test.ts",
  "src/features/devtools/components/DevPanel.tsx",
  "src/features/devtools/components/color/AdvancedColorSection.tsx",
  "src/features/devtools/components/color/ColorTemplateSection.tsx",
  "src/features/devtools/parameter-reset.ts",
  "src/features/devtools/parameter-reset.test.ts",
  "src/features/home/components/AppHeader.tsx",
  "src/features/home/components/HomeSummary.tsx",
  "src/features/navigation/components/BottomNavigation.tsx",
  "src/features/task-draft/components/TaskDraftSheet.tsx",
  "src/features/voice/components/VoiceStage.tsx",
  "src/features/voice/orb-param-presets.ts",
  "src/features/voice/orb-param-presets.test.ts",
  "src/export/exporter.ts",
  "src/export/web-runtime.js",
  "src/styles/app.css",
  "src/engine/config.js",
  "src/engine/state.js",
  "src/engine/renderer.js",
  "src/engine/shaders/screen.vert.glsl",
  "src/engine/shaders/background.frag.glsl",
  "src/engine/shaders/wave.frag.glsl",
  "src/engine/shaders/dots.frag.glsl",
  "src/engine/shaders/compose.frag.glsl",
  "src/engine/shaders/glass.frag.glsl",
  "assets/field-canvas.svg",
  "assets/field-canvas-light.svg",
  "flutter-export/.fvmrc",
  "flutter-export/pubspec.yaml",
  "flutter-export/analysis_options.yaml",
  "flutter-export/lib/robot_voice_orb.dart",
  "flutter-export/lib/exported_config.dart",
  "flutter-export/shaders/voice_orb.frag",
  "flutter-export/example/.metadata",
  "flutter-export/example/analysis_options.yaml",
  "flutter-export/example/pubspec.yaml",
  "flutter-export/example/lib/main.dart",
  "flutter-export/example/test/widget_test.dart",
  "flutter-export/example/web/index.html",
  "flutter-export/example/web/manifest.json",
  "flutter-export/example/web/favicon.png",
  "flutter-export/example/web/icons/Icon-192.png",
  "flutter-export/example/web/icons/Icon-512.png",
  "flutter-export/example/web/icons/Icon-maskable-192.png",
  "flutter-export/example/web/icons/Icon-maskable-512.png",
];

const missing = requiredFiles.filter((path) => {
  const absolute = join(root, path);
  return !existsSync(absolute) || statSync(absolute).size === 0;
});

const html = readFileSync(join(root, "index.html"), "utf8");
const scriptSources = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)]
  .map((match) => match[1].replace(/^\.\//, ""));
const missingScripts = scriptSources.filter((path) => !existsSync(join(root, path)));

if (missing.length > 0 || missingScripts.length > 0) {
  if (missing.length > 0) {
    console.error(`Missing export resources:\n${missing.join("\n")}`);
  }
  if (missingScripts.length > 0) {
    console.error(`Missing page scripts:\n${missingScripts.join("\n")}`);
  }
  process.exitCode = 1;
} else {
  console.log(`Project check passed: ${requiredFiles.length} required files, ${scriptSources.length} page scripts.`);
}
