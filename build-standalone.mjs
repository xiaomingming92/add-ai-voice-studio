import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const outputPath = join(root, "voice-orb-standalone.html");
const scriptFiles = [
  "config.js",
  "shaders.js",
  "pipeline.js",
  "uniforms.js",
  "state.js",
  "audio.js",
  "renderer.js",
  "exporter.js",
  "tuner.js",
  "main.js",
];
const exportResourceFiles = [
  "LICENSE",
  "NOTICE.md",
  "src/shaders.js",
  "src/pipeline.js",
  "src/uniforms.js",
  "src/state.js",
  "src/audio.js",
  "src/renderer.js",
  "src/export-web-runtime.js",
  "src/shaders/screen.vert.glsl",
  "src/shaders/background.frag.glsl",
  "src/shaders/wave.frag.glsl",
  "src/shaders/dots.frag.glsl",
  "src/shaders/compose.frag.glsl",
  "src/shaders/glass.frag.glsl",
  "flutter-export/.fvmrc",
  "flutter-export/pubspec.yaml",
  "flutter-export/analysis_options.yaml",
  "flutter-export/lib/robot_voice_orb.dart",
  "flutter-export/shaders/voice_orb.frag",
  "flutter-export/README.md",
  "flutter-export/example/.metadata",
  "flutter-export/example/README.md",
  "flutter-export/example/analysis_options.yaml",
  "flutter-export/example/pubspec.yaml",
  "flutter-export/example/lib/main.dart",
  "flutter-export/example/test/widget_test.dart",
  "flutter-export/example/web/index.html",
  "flutter-export/example/web/manifest.json",
];
const exportBinaryResourceFiles = [
  "flutter-export/example/web/favicon.png",
  "flutter-export/example/web/icons/Icon-192.png",
  "flutter-export/example/web/icons/Icon-512.png",
  "flutter-export/example/web/icons/Icon-maskable-192.png",
  "flutter-export/example/web/icons/Icon-maskable-512.png",
];
const fragmentFiles = {
  background: "background.frag.glsl",
  wave: "wave.frag.glsl",
  dots: "dots.frag.glsl",
  compose: "compose.frag.glsl",
  glass: "glass.frag.glsl",
};

const [
  html,
  css,
  scripts,
  vertex,
  fragments,
  background,
  lightBackground,
  exportResources,
  exportBinaries,
] = await Promise.all([
  readFile(join(root, "index.html"), "utf8"),
  readFile(join(root, "src", "styles.css"), "utf8"),
  Promise.all(scriptFiles.map((file) => readFile(join(root, "src", file), "utf8"))),
  readFile(join(root, "src", "shaders", "screen.vert.glsl"), "utf8"),
  Promise.all(
    Object.entries(fragmentFiles).map(async ([name, file]) => [
      name,
      await readFile(join(root, "src", "shaders", file), "utf8"),
    ]),
  ),
  readFile(join(root, "assets", "field-canvas.svg")),
  readFile(join(root, "assets", "field-canvas-light.svg")),
  Promise.all(exportResourceFiles.map((file) => readFile(join(root, file), "utf8"))),
  Promise.all(exportBinaryResourceFiles.map((file) => readFile(join(root, file)))),
]);

const fragmentMap = Object.fromEntries(fragments);
const shaderPayload = JSON.stringify({ vertex, fragments: fragmentMap }).replaceAll("</script", "<\\/script");
const backgroundUri = `data:image/svg+xml;base64,${background.toString("base64")}`;
const lightBackgroundUri = `data:image/svg+xml;base64,${lightBackground.toString("base64")}`;
const exportResourceMap = Object.fromEntries(
  exportResourceFiles.map((file, index) => [file, exportResources[index]]),
);
const exportBinaryResourceMap = Object.fromEntries(
  exportBinaryResourceFiles.map((file, index) => [file, exportBinaries[index].toString("base64")]),
);
const inlineScripts = scripts
  .map((source) => source.replaceAll("</script", "<\\/script"))
  .join("\n\n");
const inlineScript = `<script>
window.VOICE_SHADER_SOURCES = ${shaderPayload};
window.VOICE_DEFAULT_BG = ${JSON.stringify(backgroundUri)};
window.VOICE_LIGHT_BG = ${JSON.stringify(lightBackgroundUri)};
window.VOICE_EXPORT_RESOURCES = {
  sources: ${JSON.stringify(exportResourceMap).replaceAll("</script", "<\\/script")},
  binaries: ${JSON.stringify(exportBinaryResourceMap)}
};
${inlineScripts}
  </script>`;

const scriptBlock = /    <script defer src="\.\/src\/config\.js"><\/script>[\s\S]*?    <script defer src="\.\/src\/main\.js"><\/script>/;
const standalone = html
  .replace(
    '<link rel="stylesheet" href="./src/styles.css">',
    `<style>\n${css}\n  </style>`,
  )
  .replace(scriptBlock, inlineScript)
  .replace("<title>智慧农机 · 任务语音入口</title>", "<title>智慧农机 · 任务语音入口（单文件）</title>");

await writeFile(outputPath, standalone, "utf8");
console.log(`Built ${outputPath}`);
