import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const requiredFiles = [
  ".fvmrc",
  "analysis_options.yaml",
  "LICENSE",
  "NOTICE.md",
  "GUIDE.md",
  "DEVELOPMENT.md",
  "AGENT.md",
  "CLAUDE.md",
  "index.html",
  "vite.shared.ts",
  "docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-source.md",
  "docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-effect-workflow-platform.md",
  "docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-export-workflow.md",
  "docs/add-ai-voice-visual-studio/knowledge/02-规范/contract-render-implementation.md",
  "docs/add-ai-voice-visual-studio/knowledge/02-规范/contract-color-pipeline.md",
  "docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-color-source-pipeline.md",
  "docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-ai-visual-entity-style-preset-api.md",
  "docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-color-template-integration.md",
  "docs/add-ai-voice-visual-studio/knowledge/04-迁移/migration-web-react.md",
  "docs/add-ai-voice-visual-studio/knowledge/05-参考/reference-ports.md",
  "config/effect-project.json",
  "src/caijuehub/caijue.toml",
  "src/caijuehub/voice-visual-rules.toml",
  "src/caijuehub/strategies/voice-visual-decisions.ts",
  "src/caijuehub/policy-source.ts",
  "src/caijuehub/policy-source.test.ts",
  "scripts/caijuehub/generate.ts",
  "scripts/verify-source-architecture.ts",
  "scripts/verify-render-contract.ts",
  "scripts/build-export-artifacts.ts",
  "src/core/contracts/model-contract.ts",
  "src/core/contracts/control-contract.ts",
  "src/core/contracts/schema.ts",
  "src/core/contracts/render-contract.ts",
  "src/core/contracts/render-contract.test.ts",
  "src/core/business-workflow/types.ts",
  "src/core/business-workflow/runtime.ts",
  "src/core/effect-workflow/types.ts",
  "src/core/effect-workflow/runtime.ts",
  "src/core/effect-workflow/artifact.ts",
  "src/core/effect-workflow/workspace-view.ts",
  "src/core/parameters/types.ts",
  "src/core/parameters/registry.ts",
  "src/plugins/contracts.ts",
  "src/plugins/registry.ts",
  "src/plugins/composition.ts",
  "src/plugins/catalog.ts",
  "src/plugins/ai-visual-entity/manifest.ts",
  "src/plugins/ai-visual-entity/assembly.ts",
  "src/plugins/ai-visual-entity/exporter.ts",
  "src/plugins/ai-visual-entity/labels.ts",
  "src/plugins/ai-visual-entity/runtime-graph.ts",
  "src/plugins/ai-visual-entity/interactions.test.ts",
  "src/plugins/fixtures/multi-effect/manifest.ts",
  "src/main.tsx",
  "src/app/App.tsx",
  "src/app/AppShell.tsx",
  "src/app/preview/PreviewDeviceFrame.tsx",
  "src/app/preview/ai-visual-entity-dom-layout.ts",
  "src/app/preview/ai-visual-entity-dom-layout.test.ts",
  "src/app/types.ts",
  "src/app/useEffectWorkflowApp.ts",
  "src/theme/theme-store.ts",
  "src/theme/theme-bridge.ts",
  "src/theme/theme-store.test.ts",
  "src/theme/theme-bridge.test.ts",
  "src/features/devtools/components/DevPanel.tsx",
  "src/features/devtools/components/ParameterControl.tsx",
  "src/features/devtools/components/WorkspaceSection.tsx",
  "src/features/devtools/components/WorkspaceSectionRenderers.tsx",
  "src/features/devtools/parameter-editors.tsx",
  "src/features/devtools/components/color/AdvancedColorSection.tsx",
  "src/features/devtools/components/color/ColorTemplateSection.tsx",
  "src/features/devtools/parameter-reset.ts",
  "src/features/devtools/parameter-reset.test.ts",
  "src/features/home/components/AppHeader.tsx",
  "src/features/home/components/HomeSummary.tsx",
  "src/features/navigation/components/BottomNavigation.tsx",
  "src/features/task-draft/components/TaskDraftSheet.tsx",
  "src/features/voice/components/VoiceStage.tsx",
  "src/features/voice/ai-visual-entity-param-presets.ts",
  "src/features/voice/ai-visual-entity-param-presets.test.ts",
  "data/pantone/seed.current.json",
  "data/pantone/README.md",
  "src/generated/PANTONE_DATA_NOTICE.md",
  "src/export/exporter.ts",
  "src/export/export-schema.ts",
  "src/export/render-alpha-contract.test.ts",
  "src/export/export-model.ts",
  "src/export/export-policy.ts",
  "src/export/export-preflight.ts",
  "src/export/export-session.ts",
  "src/export/archive.ts",
  "src/export/export-workflow.test.ts",
  "src/export/targets/web.ts",
  "src/export/targets/flutter.ts",
  "src/export/accepted.ts",
  "src/export/accepted.test.ts",
  "src/data/pantone-snapshot.ts",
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
  "src/engine/shaders/core/background.glsl",
  "src/engine/shaders/core/math.glsl",
  "src/engine/shaders/core/palette.glsl",
  "src/engine/shaders/core/wave.glsl",
  "src/engine/shaders/core/dots.glsl",
  "src/engine/shaders/core/glass.glsl",
  "src/engine/shaders/generated/background.frag.glsl",
  "src/engine/shaders/generated/wave.frag.glsl",
  "src/engine/shaders/generated/dots.frag.glsl",
  "src/engine/shaders/generated/compose.frag.glsl",
  "src/engine/shaders/generated/glass.frag.glsl",
  "src/engine/shaders/flutter/add_ai_voice_visual.frag",
  "scripts/generate-shader-targets.ts",
  "assets/field-canvas.svg",
  "assets/field-canvas-light.svg",
  "flutter-export/.fvmrc",
  "flutter-export/pubspec.yaml",
  "flutter-export/analysis_options.yaml",
  "flutter-export/lib/add_ai_voice_visual.dart",
  "flutter-export/lib/exported_config.dart",
  "flutter-export/shaders/add_ai_voice_visual.frag",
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

const docsDirectory = join(root, "docs");
const documentNamePattern = /^(architecture|contract|guide|migration|reference)-[a-z0-9-]+\.md$/;
const numberedDocumentDirectories = [
  "00-需求",
  "01-架构",
  "02-规范",
  "03-指南",
  "04-迁移",
  "05-参考",
];
const projectDocumentDirectory = "add-ai-voice-visual-studio";
const knowledgeDirectory = join(
  docsDirectory,
  projectDocumentDirectory,
  "knowledge",
);
const localGovernanceFiles = new Set([
  "01-架构/《ADD开发工作路径与文档协同规范》.md",
]);
const topLevelDocuments = readdirSync(docsDirectory, {
  withFileTypes: true,
});
const invalidTopLevelEntries = topLevelDocuments
  .filter(
    (entry) =>
      entry.isFile() ||
      (entry.isDirectory() && entry.name !== projectDocumentDirectory),
  )
  .map((entry) => entry.name);
const documentNames = numberedDocumentDirectories.flatMap((directory) =>
  readdirSync(join(knowledgeDirectory, directory))
    .filter((name) => name.endsWith(".md"))
    .map((name) => `${directory}/${name}`),
).filter((path) => !localGovernanceFiles.has(path)).sort();
const misnamedDocuments = documentNames.filter(
  (path) =>
    !documentNamePattern.test(path.slice(path.lastIndexOf("/") + 1)),
);
const brokenDocumentLinks = [];
const rootDocumentNames = [
  "README.md",
  "GUIDE.md",
  "DEVELOPMENT.md",
  "AGENT.md",
  "CLAUDE.md",
  "NOTICE.md",
];

for (const relativePath of [
  ...rootDocumentNames,
  ...documentNames.map(
    (path) =>
      `docs/${projectDocumentDirectory}/knowledge/${path}`,
  ),
]) {
  const documentPath = join(root, relativePath);
  const source = readFileSync(documentPath, "utf8");
  for (const match of source.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
    const target = match[1];
    if (/^[a-z]+:/i.test(target) || target.startsWith("#")) {
      continue;
    }
    const localTarget = decodeURIComponent(target.split("#", 1)[0]);
    if (!localTarget.endsWith(".md")) {
      continue;
    }
    const absoluteTarget = localTarget.startsWith("/")
      ? join(root, localTarget.slice(1))
      : resolve(dirname(documentPath), localTarget);
    if (!existsSync(absoluteTarget)) {
      brokenDocumentLinks.push(`${relativePath} -> ${target}`);
    }
  }
}

if (
  missing.length > 0 ||
  missingScripts.length > 0 ||
  invalidTopLevelEntries.length > 0 ||
  misnamedDocuments.length > 0 ||
  brokenDocumentLinks.length > 0
) {
  if (missing.length > 0) {
    console.error(`Missing export resources:\n${missing.join("\n")}`);
  }
  if (missingScripts.length > 0) {
    console.error(`Missing page scripts:\n${missingScripts.join("\n")}`);
  }
  if (invalidTopLevelEntries.length > 0) {
    console.error(
      `Invalid top-level docs entries:\n${invalidTopLevelEntries.join("\n")}`,
    );
  }
  if (misnamedDocuments.length > 0) {
    console.error(`Misnamed documents:\n${misnamedDocuments.join("\n")}`);
  }
  if (brokenDocumentLinks.length > 0) {
    console.error(`Broken document links:\n${brokenDocumentLinks.join("\n")}`);
  }
  process.exitCode = 1;
} else {
  console.log(
    `Project check passed: ${requiredFiles.length} required files, ${scriptSources.length} page scripts, ${documentNames.length} nested documents, ${rootDocumentNames.length} root documents.`,
  );
}
