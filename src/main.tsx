import { createRoot } from "react-dom/client";

import fieldCanvasLight from "../assets/field-canvas-light.svg?inline";
import fieldCanvas from "../assets/field-canvas.svg?inline";
import backdropShader from "./engine/shaders/background.frag.glsl?raw";
import composeShader from "./engine/shaders/compose.frag.glsl?raw";
import dotsShader from "./engine/shaders/dots.frag.glsl?raw";
import glassShader from "./engine/shaders/glass.frag.glsl?raw";
import screenVertex from "./engine/shaders/screen.vert.glsl?raw";
import waveShader from "./engine/shaders/wave.frag.glsl?raw";
import "./styles/app.css";

async function bootstrap() {
  window.VOICE_DEFAULT_BG = fieldCanvas;
  window.VOICE_LIGHT_BG = fieldCanvasLight;
  window.VOICE_TRANSPARENT_OUTSIDE = true;
  window.VOICE_SHADER_SOURCES = {
    vertex: screenVertex,
    fragments: {
      background: backdropShader,
      wave: waveShader,
      dots: dotsShader,
      compose: composeShader,
      glass: glassShader,
    },
  };

  // @ts-expect-error The framework-independent engine modules are classic IIFEs.
  await import("./engine/config.js");
  // @ts-expect-error The framework-independent engine modules are classic IIFEs.
  await import("./engine/shaders.js");
  // @ts-expect-error The framework-independent engine modules are classic IIFEs.
  await import("./engine/pipeline.js");
  // @ts-expect-error The framework-independent engine modules are classic IIFEs.
  await import("./engine/uniforms.js");
  // @ts-expect-error The framework-independent engine modules are classic IIFEs.
  await import("./engine/state.js");
  // @ts-expect-error The framework-independent engine modules are classic IIFEs.
  await import("./engine/audio.js");
  // @ts-expect-error The framework-independent engine modules are classic IIFEs.
  await import("./engine/renderer.js");

  const { ThemeStore } = await import("./theme/theme-store");
  const themeStore = new ThemeStore({
    mode: window.VOICE_INITIAL_THEME,
    paletteId: window.VOICE_CURRENT_PALETTE.id,
    palettes: window.VOICE_COLOR_PALETTES,
    backgrounds: {
      dark: window.VOICE_DEFAULT_BG,
      light: window.VOICE_LIGHT_BG,
    },
  });
  const { App } = await import("./app/App");
  const root = document.getElementById("root");
  if (!root) {
    throw new Error("Missing #root element");
  }
  createRoot(root).render(<App themeStore={themeStore} />);
}

void bootstrap().catch((error: unknown) => {
  const root = document.getElementById("root");
  if (root) {
    root.textContent =
      error instanceof Error ? error.message : "语音入口初始化失败";
  }
  console.error(error);
});
