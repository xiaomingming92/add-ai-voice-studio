import analysisOptions from "../../flutter-export/analysis_options.yaml?raw";
import exampleAnalysisOptions from "../../flutter-export/example/analysis_options.yaml?raw";
import exampleMain from "../../flutter-export/example/lib/main.dart?raw";
import exampleMetadata from "../../flutter-export/example/.metadata?raw";
import examplePubspec from "../../flutter-export/example/pubspec.yaml?raw";
import exampleReadme from "../../flutter-export/example/README.md?raw";
import exampleTest from "../../flutter-export/example/test/widget_test.dart?raw";
import flutterFvmrc from "../../flutter-export/.fvmrc?raw";
import flutterLicense from "../../LICENSE?raw";
import flutterNotice from "../../NOTICE.md?raw";
import flutterPubspec from "../../flutter-export/pubspec.yaml?raw";
import flutterReadme from "../../flutter-export/README.md?raw";
import flutterVoiceOrb from "../../flutter-export/shaders/voice_orb.frag?raw";
import robotVoiceOrb from "../../flutter-export/lib/robot_voice_orb.dart?raw";
import apiFavicon from "../../flutter-export/example/web/favicon.png?inline";
import apiIcon192 from "../../flutter-export/example/web/icons/Icon-192.png?inline";
import apiIcon512 from "../../flutter-export/example/web/icons/Icon-512.png?inline";
import apiMaskable192 from "../../flutter-export/example/web/icons/Icon-maskable-192.png?inline";
import apiMaskable512 from "../../flutter-export/example/web/icons/Icon-maskable-512.png?inline";
import webIndex from "../../flutter-export/example/web/index.html?raw";
import webManifest from "../../flutter-export/example/web/manifest.json?raw";

import type { ExportSnapshot } from "../app/types";
import audioSource from "../engine/audio.js?raw";
import pipelineSource from "../engine/pipeline.js?raw";
import rendererSource from "../engine/renderer.js?raw";
import backgroundFragment from "../engine/shaders/background.frag.glsl?raw";
import composeFragment from "../engine/shaders/compose.frag.glsl?raw";
import dotsFragment from "../engine/shaders/dots.frag.glsl?raw";
import glassFragment from "../engine/shaders/glass.frag.glsl?raw";
import screenVertex from "../engine/shaders/screen.vert.glsl?raw";
import waveFragment from "../engine/shaders/wave.frag.glsl?raw";
import shadersSource from "../engine/shaders.js?raw";
import stateSource from "../engine/state.js?raw";
import uniformsSource from "../engine/uniforms.js?raw";
import exportRuntimeSource from "./web-runtime.js?raw";

const encoder = new TextEncoder();

const webSources = [
  shadersSource,
  pipelineSource,
  uniformsSource,
  stateSource,
  audioSource,
  rendererSource,
  exportRuntimeSource,
];

const flutterTextEntries: Record<string, string> = {
  LICENSE: flutterLicense,
  "NOTICE.md": flutterNotice,
  ".fvmrc": flutterFvmrc,
  "analysis_options.yaml": analysisOptions,
  "pubspec.yaml": flutterPubspec,
  "lib/robot_voice_orb.dart": robotVoiceOrb,
  "shaders/voice_orb.frag": flutterVoiceOrb,
  "README.md": flutterReadme,
  "example/.metadata": exampleMetadata,
  "example/README.md": exampleReadme,
  "example/analysis_options.yaml": exampleAnalysisOptions,
  "example/pubspec.yaml": examplePubspec,
  "example/lib/main.dart": exampleMain,
  "example/test/widget_test.dart": exampleTest,
  "example/web/index.html": webIndex,
  "example/web/manifest.json": webManifest,
};

const flutterBinaryEntries: Record<string, string> = {
  "example/web/favicon.png": apiFavicon,
  "example/web/icons/Icon-192.png": apiIcon192,
  "example/web/icons/Icon-512.png": apiIcon512,
  "example/web/icons/Icon-maskable-192.png": apiMaskable192,
  "example/web/icons/Icon-maskable-512.png": apiMaskable512,
};

interface ZipEntry {
  name: string;
  data: string | Uint8Array;
}

function bytesFromText(value: string) {
  return encoder.encode(value);
}

function concatBytes(parts: Uint8Array[]) {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const output = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    output.set(part, offset);
    offset += part.length;
  }
  return output;
}

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value =
        value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    }
    table[index] = value >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function writeU16(view: DataView, offset: number, value: number) {
  view.setUint16(offset, value, true);
}

function writeU32(view: DataView, offset: number, value: number) {
  view.setUint32(offset, value >>> 0, true);
}

function createZip(entries: ZipEntry[]) {
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;
  for (const entry of entries) {
    const name = bytesFromText(entry.name);
    const data =
      typeof entry.data === "string" ? bytesFromText(entry.data) : entry.data;
    const crc = crc32(data);
    const local = new Uint8Array(30 + name.length);
    const localView = new DataView(local.buffer);
    writeU32(localView, 0, 0x04034b50);
    writeU16(localView, 4, 20);
    writeU16(localView, 6, 0x0800);
    writeU16(localView, 8, 0);
    writeU16(localView, 10, 0);
    writeU16(localView, 12, 0);
    writeU32(localView, 14, crc);
    writeU32(localView, 18, data.length);
    writeU32(localView, 22, data.length);
    writeU16(localView, 26, name.length);
    writeU16(localView, 28, 0);
    local.set(name, 30);
    localParts.push(local, data);

    const central = new Uint8Array(46 + name.length);
    const centralView = new DataView(central.buffer);
    writeU32(centralView, 0, 0x02014b50);
    writeU16(centralView, 4, 20);
    writeU16(centralView, 6, 20);
    writeU16(centralView, 8, 0x0800);
    writeU16(centralView, 10, 0);
    writeU16(centralView, 12, 0);
    writeU16(centralView, 14, 0);
    writeU32(centralView, 16, crc);
    writeU32(centralView, 20, data.length);
    writeU32(centralView, 24, data.length);
    writeU16(centralView, 28, name.length);
    writeU16(centralView, 30, 0);
    writeU16(centralView, 32, 0);
    writeU16(centralView, 34, 0);
    writeU16(centralView, 36, 0);
    writeU32(centralView, 38, 0);
    writeU32(centralView, 42, offset);
    central.set(name, 46);
    centralParts.push(central);
    offset += local.length + data.length;
  }
  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  writeU32(endView, 0, 0x06054b50);
  writeU16(endView, 4, 0);
  writeU16(endView, 6, 0);
  writeU16(endView, 8, entries.length);
  writeU16(endView, 10, entries.length);
  writeU32(endView, 12, centralSize);
  writeU32(endView, 16, offset);
  writeU16(endView, 20, 0);
  return concatBytes([...localParts, ...centralParts, end]);
}

function download(bytes: Uint8Array, name: string) {
  const payload = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;
  const blob = new Blob([payload], { type: "application/zip" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function bytesFromInlineAsset(uri: string) {
  const response = await fetch(uri);
  if (!response.ok) {
    throw new Error("无法读取 Flutter Web 图标资源");
  }
  return new Uint8Array(await response.arrayBuffer());
}

export function buildFlutterConfig(snapshot: ExportSnapshot) {
  const palette =
    snapshot.theme === "light"
      ? snapshot.palette.light
      : snapshot.palette.dark;
  const colors = palette
    .map((rgb) => `<double>[${rgb.map((value) => value.toFixed(4)).join(", ")}]`)
    .join(",\n  ");
  return (
    `// Generated from the designer snapshot on ${new Date().toISOString()}.\n` +
    `const double exportedPhaseSpread = ${Number(snapshot.params.phaseSpread).toFixed(3)};\n` +
    `const double exportedWaveAmplitude = ${Number(snapshot.params.waveAmplitude).toFixed(3)};\n` +
    `const double exportedThemeValue = ${snapshot.theme === "light" ? 1 : 0};\n` +
    `const double exportedContourAmount = ${Number(snapshot.params.contourAmount).toFixed(3)};\n` +
    `const double exportedStrandLaneCount = ${Number(snapshot.params.strandLaneCount).toFixed(1)};\n` +
    `const double exportedStrandSpectrumMix = ${Number(snapshot.params.strandSpectrumMix).toFixed(3)};\n` +
    `const double exportedPathRotation = ${Number(snapshot.params.pathRotation).toFixed(3)};\n` +
    `const double exportedPathRotationVariance = ${Number(snapshot.params.pathRotationVariance).toFixed(3)};\n` +
    `const List<List<double>> exportedPalette = <List<double>>[\n  ${colors},\n];\n`
  );
}

export function exportWeb(snapshot: ExportSnapshot) {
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
    `window.VOICE_PARAMS = ${JSON.stringify(snapshot.params)};\n` +
    `window.VOICE_CURRENT_PALETTE = ${JSON.stringify(snapshot.palette)};\n` +
    `window.VOICE_THEME_VALUE = ${snapshot.theme === "light" ? 1 : 0};\n` +
    `window.VOICE_SHADER_SOURCES = ${JSON.stringify(shaders)};\n` +
    `window.VOICE_DEFAULT_BG = ${JSON.stringify(window.VOICE_DEFAULT_BG)};\n` +
    `window.VOICE_LIGHT_BG = ${JSON.stringify(window.VOICE_LIGHT_BG)};\n` +
    `${webSources.join("\n\n")}\n})();\n`;
  const demo =
    '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    "<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#08110d}" +
    "farm-voice-orb{width:180px;height:180px}</style></head><body>" +
    `<farm-voice-orb theme="${snapshot.theme}" mode="idle" size="180" interactive audio="demo"></farm-voice-orb>` +
    '<script src="./farm-voice-orb.js"></script></body></html>';
  const readme =
    "# Farm Voice Orb Web Component\n\n" +
    "```html\n<script src=\"./farm-voice-orb.js\"></script>\n" +
    '<farm-voice-orb theme="dark" mode="idle" size="160" interactive></farm-voice-orb>\n```\n\n' +
    "API: setMode('idle'|'listening'|'thinking'|'error'), setTheme('dark'|'light').\n" +
    "Events: mode-change, theme-change.\n\n" +
    "The bundled palette and parameters are the current designer snapshot.\n";
  download(
    createZip([
      { name: "farm-voice-orb.js", data: bundle },
      { name: "demo.html", data: demo },
      { name: "README.md", data: readme },
      {
        name: "voice-orb-export.json",
        data: JSON.stringify(snapshot, null, 2),
      },
    ]),
    "farm-voice-orb-web.zip",
  );
}

export async function exportFlutter(snapshot: ExportSnapshot) {
  const binaryEntries = await Promise.all(
    Object.entries(flutterBinaryEntries).map(async ([name, source]) => ({
      name,
      data: await bytesFromInlineAsset(source),
    })),
  );
  const entries: ZipEntry[] = [
    ...Object.entries(flutterTextEntries).map(([name, data]) => ({ name, data })),
    { name: "lib/exported_config.dart", data: buildFlutterConfig(snapshot) },
    {
      name: "voice-orb-export.json",
      data: JSON.stringify(snapshot, null, 2),
    },
    ...binaryEntries,
  ];
  download(createZip(entries), "robot-voice-orb-flutter.zip");
}
