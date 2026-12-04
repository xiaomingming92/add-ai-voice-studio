/*
[PROTOCOL]: 变更时更新此头部，然后检查 README.md
INPUT: Current parameter/theme/palette snapshot, renderer sources, shader sources, and Flutter template.
OUTPUT: Downloadable Web Component bundle and native Flutter package ZIP.
POS: Export adapter; does not participate in runtime rendering.
*/
(function () {
  const encoder = new TextEncoder();
  const webSources = [
    "src/shaders.js",
    "src/pipeline.js",
    "src/uniforms.js",
    "src/state.js",
    "src/audio.js",
    "src/renderer.js",
    "src/export-web-runtime.js",
  ];
  const shaderSources = [
    "src/shaders/screen.vert.glsl",
    "src/shaders/background.frag.glsl",
    "src/shaders/wave.frag.glsl",
    "src/shaders/dots.frag.glsl",
    "src/shaders/compose.frag.glsl",
    "src/shaders/glass.frag.glsl",
  ];
  const flutterSources = [
    "LICENSE",
    "NOTICE.md",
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
  const flutterBinarySources = [
    "flutter-export/example/web/favicon.png",
    "flutter-export/example/web/icons/Icon-192.png",
    "flutter-export/example/web/icons/Icon-512.png",
    "flutter-export/example/web/icons/Icon-maskable-192.png",
    "flutter-export/example/web/icons/Icon-maskable-512.png",
  ];

  function bytesFromText(value) {
    return encoder.encode(value);
  }

  function concatBytes(parts) {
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
    for (let i = 0; i < 256; i += 1) {
      let value = i;
      for (let bit = 0; bit < 8; bit += 1) {
        value = (value & 1) ? (0xedb88320 ^ (value >>> 1)) : (value >>> 1);
      }
      table[i] = value >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) {
      crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function writeU16(view, offset, value) {
    view.setUint16(offset, value, true);
  }

  function writeU32(view, offset, value) {
    view.setUint32(offset, value >>> 0, true);
  }

  function createZip(entries) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;
    for (const entry of entries) {
      const name = bytesFromText(entry.name);
      const data = typeof entry.data === "string" ? bytesFromText(entry.data) : entry.data;
      const crc = crc32(data);
      const local = new Uint8Array(30 + name.length);
      const lv = new DataView(local.buffer);
      writeU32(lv, 0, 0x04034b50);
      writeU16(lv, 4, 20);
      writeU16(lv, 6, 0x0800);
      writeU16(lv, 8, 0);
      writeU16(lv, 10, 0);
      writeU16(lv, 12, 0);
      writeU32(lv, 14, crc);
      writeU32(lv, 18, data.length);
      writeU32(lv, 22, data.length);
      writeU16(lv, 26, name.length);
      writeU16(lv, 28, 0);
      local.set(name, 30);
      localParts.push(local, data);

      const central = new Uint8Array(46 + name.length);
      const cv = new DataView(central.buffer);
      writeU32(cv, 0, 0x02014b50);
      writeU16(cv, 4, 20);
      writeU16(cv, 6, 20);
      writeU16(cv, 8, 0x0800);
      writeU16(cv, 10, 0);
      writeU16(cv, 12, 0);
      writeU16(cv, 14, 0);
      writeU32(cv, 16, crc);
      writeU32(cv, 20, data.length);
      writeU32(cv, 24, data.length);
      writeU16(cv, 28, name.length);
      writeU16(cv, 30, 0);
      writeU16(cv, 32, 0);
      writeU16(cv, 34, 0);
      writeU16(cv, 36, 0);
      writeU32(cv, 38, 0);
      writeU32(cv, 42, offset);
      central.set(name, 46);
      centralParts.push(central);
      offset += local.length + data.length;
    }
    const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
    const end = new Uint8Array(22);
    const ev = new DataView(end.buffer);
    writeU32(ev, 0, 0x06054b50);
    writeU16(ev, 4, 0);
    writeU16(ev, 6, 0);
    writeU16(ev, 8, entries.length);
    writeU16(ev, 10, entries.length);
    writeU32(ev, 12, centralSize);
    writeU32(ev, 16, offset);
    writeU16(ev, 20, 0);
    return concatBytes([...localParts, ...centralParts, end]);
  }

  function download(bytes, name, type = "application/zip") {
    const blob = new Blob([bytes], { type });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = name;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function loadText(path) {
    const cache = window.VOICE_EXPORT_RESOURCES;
    if (cache?.sources?.[path] !== undefined) {
      return cache.sources[path];
    }
    const response = await fetch(path, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`无法读取导出资源：${path}`);
    }
    return response.text();
  }

  async function loadBytes(path) {
    const encoded = window.VOICE_EXPORT_RESOURCES?.binaries?.[path];
    if (encoded) {
      const binary = atob(encoded);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index);
      }
      return bytes;
    }
    const response = await fetch(path, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`无法读取导出资源：${path}`);
    }
    return new Uint8Array(await response.arrayBuffer());
  }

  function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    const step = 0x8000;
    for (let i = 0; i < bytes.length; i += step) {
      binary += String.fromCharCode(...bytes.subarray(i, i + step));
    }
    return btoa(binary);
  }

  async function loadBackground(url) {
    if (url.startsWith("data:")) {
      return url;
    }
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`无法读取主题背景：${url}`);
    }
    return `data:image/svg+xml;base64,${arrayBufferToBase64(await response.arrayBuffer())}`;
  }

  async function exportWeb() {
    const [sourceTexts, shaderTexts, darkBackground, lightBackground] = await Promise.all([
      Promise.all(webSources.map(loadText)),
      Promise.all(shaderSources.map(loadText)),
      loadBackground(window.VOICE_DEFAULT_BG),
      loadBackground(window.VOICE_LIGHT_BG),
    ]);
    const shaders = {
      vertex: shaderTexts[0],
      fragments: {
        background: shaderTexts[1],
        wave: shaderTexts[2],
        dots: shaderTexts[3],
        compose: shaderTexts[4],
        glass: shaderTexts[5],
      },
    };
    const snapshot = {
      params: window.VOICE_PARAMS,
      palette: window.VOICE_CURRENT_PALETTE,
      initialTheme: window.VOICE_INITIAL_THEME || "dark",
    };
    const bundle = `(function(){\n` +
      `window.VOICE_PARAMS = ${JSON.stringify(snapshot.params)};\n` +
      `window.VOICE_CURRENT_PALETTE = ${JSON.stringify(snapshot.palette)};\n` +
      `window.VOICE_THEME_VALUE = ${snapshot.initialTheme === "light" ? 1 : 0};\n` +
      `window.VOICE_SHADER_SOURCES = ${JSON.stringify(shaders).replaceAll("</script", "<\\/script")};\n` +
      `window.VOICE_DEFAULT_BG = ${JSON.stringify(darkBackground)};\n` +
      `window.VOICE_LIGHT_BG = ${JSON.stringify(lightBackground)};\n` +
      `${sourceTexts.join("\n\n")}\n})();\n`;
    const demo = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">` +
      `<meta name="viewport" content="width=device-width,initial-scale=1">` +
      `<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#08110d}` +
      `farm-voice-orb{width:180px;height:180px}</style></head><body>` +
      `<farm-voice-orb theme="${snapshot.initialTheme}" mode="idle" size="180" interactive audio="demo"></farm-voice-orb>` +
      `<script src="./farm-voice-orb.js"></script></body></html>`;
    const readme = `# Farm Voice Orb Web Component\n\n` +
      `\`\`\`html\n<script src="./farm-voice-orb.js"></script>\n` +
      `<farm-voice-orb theme="dark" mode="idle" size="160" interactive></farm-voice-orb>\n\`\`\`\n\n` +
      `API: setMode('idle'|'listening'|'thinking'|'error'), setTheme('dark'|'light').\n` +
      `Events: mode-change, theme-change.\n\n` +
      `The bundled palette and parameters are the current designer snapshot.\n`;
    download(createZip([
      { name: "farm-voice-orb.js", data: bundle },
      { name: "demo.html", data: demo },
      { name: "README.md", data: readme },
      { name: "voice-orb-export.json", data: JSON.stringify(snapshot, null, 2) },
    ]), "farm-voice-orb-web.zip");
  }

  function buildFlutterConfig() {
    const palette = window.VOICE_THEME_VALUE
      ? window.VOICE_CURRENT_PALETTE.light
      : window.VOICE_CURRENT_PALETTE.dark;
    const colors = palette.map((rgb) =>
      `<double>[${rgb.map((value) => value.toFixed(4)).join(", ")}]`).join(",\n  ");
    return `// Generated from the designer snapshot on ${new Date().toISOString()}.\n` +
      `const double exportedPhaseSpread = ${Number(window.VOICE_PARAMS.phaseSpread).toFixed(3)};\n` +
      `const double exportedWaveAmplitude = ${Number(window.VOICE_PARAMS.waveAmplitude).toFixed(3)};\n` +
      `const double exportedThemeValue = ${window.VOICE_THEME_VALUE ? 1 : 0};\n` +
      `const List<List<double>> exportedPalette = <List<double>>[\n  ${colors},\n];\n`;
  }

  async function exportFlutter() {
    const [texts, binaries] = await Promise.all([
      Promise.all(flutterSources.map(loadText)),
      Promise.all(flutterBinarySources.map(loadBytes)),
    ]);
    const snapshot = {
      params: window.VOICE_PARAMS,
      palette: window.VOICE_CURRENT_PALETTE,
      theme: window.VOICE_THEME_VALUE ? "light" : "dark",
    };
    const normalized = Object.fromEntries(
      flutterSources.map((path, index) => [path.replace("flutter-export/", ""), texts[index]]),
    );
    const entries = Object.entries(normalized).map(([name, data]) => ({ name, data }));
    flutterBinarySources.forEach((path, index) => {
      entries.push({ name: path.replace("flutter-export/", ""), data: binaries[index] });
    });
    entries.push({ name: "lib/exported_config.dart", data: buildFlutterConfig() });
    entries.push({ name: "voice-orb-export.json", data: JSON.stringify(snapshot, null, 2) });
    download(createZip(entries), "robot-voice-orb-flutter.zip");
  }

  window.VOICE_EXPORT = { exportWeb, exportFlutter };
})();
