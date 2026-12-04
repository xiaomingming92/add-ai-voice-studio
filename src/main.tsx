import { createRoot } from "react-dom/client";

import fieldCanvas from "@root/assets/field-canvas.svg??inline";
import backdropShader from "@/engine/shaders/generated/background.frag.glsl??raw";
import composeShader from "@/engine/shaders/compose.frag.glsl??raw";
import dotsShader from "@/engine/shaders/generated/dots.frag.glsl??raw";
import glassShader from "@/engine/shaders/generated/glass.frag.glsl??raw";
import screenVertex from "@/engine/shaders/screen.vert.glsl??raw";
import waveShader from "@/engine/shaders/generated/wave.frag.glsl??raw";
import { STUDIO_DEFAULT_PALETTE } from "@/data/studio-default-palette";
import pantoneSnapshot from "@/generated/pantone-palettes.json";
import { parsePantoneSnapshot } from "@/data/pantone-snapshot";
import { installCompatibilitySnapshot } from "@/engine/compat";
import "react-mockframe/styles/mockframe-iphones.css";
import "react-mockframe/styles/mockframe-android.css";
import "@/styles/app.css";

async function bootstrap() {
  window.VOICE_PANTONE_SNAPSHOT = parsePantoneSnapshot(pantoneSnapshot);
  window.VOICE_STUDIO_DEFAULT_PALETTE = STUDIO_DEFAULT_PALETTE;
  window.VOICE_DEFAULT_BG = fieldCanvas;
  window.VOICE_LIGHT_BG =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1'%3E%3Crect width='1' height='1' fill='%23fff'/%3E%3C/svg%3E";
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
  await import("@/engine/config.js");
  const { createStudioComposition } = await import("@/plugins/composition");
  const composition = createStudioComposition();
  const compatibilityParameters = Object.fromEntries(
    Object.entries(composition.initialParameters).flatMap(([key, value]) =>
      typeof value.value === "number" ? [[key, value.value]] : [],
    ),
  );
  installCompatibilitySnapshot({
    parameters: compatibilityParameters,
    theme: window.VOICE_INITIAL_THEME,
    themeValue: window.VOICE_THEME_VALUE,
    palette: window.VOICE_CURRENT_PALETTE,
    backgroundUrl:
      window.VOICE_INITIAL_THEME === "light"
        ? window.VOICE_LIGHT_BG
        : window.VOICE_DEFAULT_BG,
  });
  // @ts-expect-error The framework-independent engine modules are classic IIFEs.
  await import("@/engine/shaders.js");
  // @ts-expect-error The framework-independent engine modules are classic IIFEs.
  await import("@/engine/pipeline.js");
  // @ts-expect-error The framework-independent engine modules are classic IIFEs.
  await import("@/engine/uniforms.js");
  // @ts-expect-error The framework-independent engine modules are classic IIFEs.
  await import("@/engine/state.js");
  // @ts-expect-error The framework-independent engine modules are classic IIFEs.
  await import("@/engine/audio.js");
  // @ts-expect-error The framework-independent engine modules are classic IIFEs.
  await import("@/engine/renderer.js");

  const { ThemeStore } = await import("@/theme/theme-store");
  const themeStore = new ThemeStore({
    mode: window.VOICE_INITIAL_THEME,
    paletteId: window.VOICE_CURRENT_PALETTE.id,
    palettes: window.VOICE_COLOR_PALETTES,
    backgrounds: {
      dark: window.VOICE_DEFAULT_BG,
      light: window.VOICE_LIGHT_BG,
    },
  });
  const { AppShell } = await import("@/app/AppShell");
  const root = document.getElementById("root");
  if (!root) {
    throw new Error("Missing #root element");
  }
  createRoot(root).render(
    <AppShell themeStore={themeStore} composition={composition} />,
  );
}

void bootstrap().catch((error: unknown) => {
  const root = document.getElementById("root");
  if (root) {
    root.textContent =
      error instanceof Error ? error.message : "语音入口初始化失败";
  }
  console.error(error);
});
