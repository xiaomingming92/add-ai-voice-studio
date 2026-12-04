import fieldCanvasLight from "@root/assets/field-canvas-light.svg??inline";
import fieldCanvas from "@root/assets/field-canvas.svg??inline";

import audioSource from "@/engine/audio.js?raw";
import pipelineSource from "@/engine/pipeline.js?raw";
import rendererSource from "@/engine/renderer.js?raw";
import backgroundFragment from "@/engine/shaders/generated/background.frag.glsl?raw";
import composeFragment from "@/engine/shaders/generated/compose.frag.glsl?raw";
import dotsFragment from "@/engine/shaders/generated/dots.frag.glsl?raw";
import glassFragment from "@/engine/shaders/generated/glass.frag.glsl?raw";
import screenVertex from "@/engine/shaders/screen.vert.glsl?raw";
import waveFragment from "@/engine/shaders/generated/wave.frag.glsl?raw";
import shadersSource from "@/engine/shaders.js?raw";
import stateSource from "@/engine/state.js?raw";
import uniformsSource from "@/engine/uniforms.js?raw";
import { loadValidatedVoiceVisualPolicy } from "@/caijuehub";
import { buildExportDocument, buildExportManifest } from "@/export/export-manifest";
import type {
  ExportArchive,
  ExportPlan,
  ExportRequest,
  ExportSnapshot,
  ExportTargetBuilder,
} from "@/export/export-model";
import exportRuntimeSource from "@/export/web-runtime.js??raw";

const WEB_FILENAME = "add-ai-voice-visual-web.zip";
const WEB_ENTRY_NAMES = Object.freeze([
  "add-ai-voice-visual.js",
  "demo.html",
  "README.md",
  "add-ai-voice-visual-export.json",
]);
const WEB_SOURCES = Object.freeze([
  shadersSource,
  pipelineSource,
  uniformsSource,
  stateSource,
  audioSource,
  rendererSource,
  exportRuntimeSource,
]);

export const WEB_EXPORT_BUILDER_KEY = "ai-visual-entity.web/v1";

export function prepareWebExport(
  snapshot: ExportSnapshot,
  request: ExportRequest,
): ExportPlan {
  return {
    request,
    manifest: buildExportManifest("web", snapshot, WEB_ENTRY_NAMES),
    filename: WEB_FILENAME,
    entryNames: WEB_ENTRY_NAMES,
    builderKey: WEB_EXPORT_BUILDER_KEY,
  };
}

export function buildWebArchive(
  snapshot: ExportSnapshot,
  plan: ExportPlan,
): ExportArchive {
  const shaders = {
    vertex: screenVertex,
    fragments: {
      background: backgroundFragment,
      wave: waveFragment,
      dots: dotsFragment,
      compose: composeFragment,
      glass: glassFragment,
    },
  };
  const bundle =
    "(function(){\n" +
    `window.VOICE_DEFAULT_BG = ${JSON.stringify(fieldCanvas)};\n` +
    `window.VOICE_LIGHT_BG = ${JSON.stringify(fieldCanvasLight)};\n` +
    `window.VOICE_VISUAL_ANIMATION_POLICY = ${JSON.stringify(
      loadValidatedVoiceVisualPolicy().animation,
    )};\n` +
    `window.VOICE_COMPAT_SNAPSHOT = ${JSON.stringify({
      parameters: snapshot.params,
      theme: snapshot.theme,
      themeValue: snapshot.theme === "light" ? 1 : 0,
      palette: snapshot.palette,
      backgroundUrl:
        snapshot.theme === "light" ? fieldCanvasLight : fieldCanvas,
    })};\n` +
    `window.VOICE_SHADER_SOURCES = ${JSON.stringify(shaders)};\n` +
    `${WEB_SOURCES.join("\n\n")}\n})();\n`;
  const demo =
    '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    "<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#08110d}" +
    "add-ai-voice-visual{width:180px;height:180px}</style></head><body>" +
    `<add-ai-voice-visual theme="${snapshot.theme}" mode="idle" size="180" interactive audio="demo"></add-ai-voice-visual>` +
    '<script src="./add-ai-voice-visual.js"></script></body></html>';
  const readme =
    "# Add AI Voice Visual Web Component\n\n" +
    "```html\n<script src=\"./add-ai-voice-visual.js\"></script>\n" +
    '<add-ai-voice-visual theme="dark" mode="idle" size="160" interactive></add-ai-voice-visual>\n```\n\n' +
    "API: setMode('idle'|'holding'|'listening'|'recognizing'|'success'|'failed'|'cancelled'), setTheme('dark'|'light').\n" +
    "Events: add-ai-voice-visual:mode-change, add-ai-voice-visual:theme-change.\n\n" +
    "The bundled palette, animation policy, and parameters are the accepted artifact snapshot.\n";
  return {
    filename: plan.filename,
    entries: [
      { name: "add-ai-voice-visual.js", data: bundle },
      { name: "demo.html", data: demo },
      { name: "README.md", data: readme },
      {
        name: "add-ai-voice-visual-export.json",
        data: buildExportDocument(plan.manifest, snapshot),
      },
    ],
  };
}

export const WEB_EXPORT_TARGET: ExportTargetBuilder = {
  target: "web",
  builderKey: WEB_EXPORT_BUILDER_KEY,
  prepare: prepareWebExport,
  build: buildWebArchive,
};
