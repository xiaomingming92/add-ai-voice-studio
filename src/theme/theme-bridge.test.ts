import { describe, expect, it } from "vitest";

import type { VoicePalette } from "@/app/types";
import {
  installCompatibilitySnapshot,
  readCompatibilitySnapshot,
} from "@/engine/compat";
import { ThemeBridge, WebglAiVisualEntityThemePort } from "@/theme/theme-bridge";
import { ThemeStore } from "@/theme/theme-store";

function palette(): VoicePalette {
  const colors = Array.from({ length: 8 }, (_, index) => ({
    name: `color-${index}`,
    code: "#111111",
    hex: "#111111",
    rgb: [0, 0, 0] as [number, number, number],
    alpha: 1,
  }));
  return {
    id: "test",
    sourceId: "custom",
    year: 2026,
    label: "test",
    source: "test",
    colors,
    dark: colors.map((color) => [...color.rgb]),
    light: colors.map((color) => [...color.rgb]),
    darkAlpha: colors.map((color) => color.alpha),
    lightAlpha: colors.map((color) => color.alpha),
  };
}

describe("ThemeBridge", () => {
  it("projects store changes to app and visualEntity ports", () => {
    const store = new ThemeStore({
      mode: "light",
      paletteId: "test",
      palettes: [palette()],
      backgrounds: {
        dark: "dark.svg",
        light: "light.svg",
      },
    });
    const appEvents: string[] = [];
    const visualEntityEvents: string[] = [];
    const bridge = new ThemeBridge(
      store,
      {
        apply: (snapshot) => appEvents.push(snapshot.mode),
      },
      {
        apply: (snapshot) =>
          visualEntityEvents.push(
            `${snapshot.mode}:${snapshot.backgroundUrl}:${snapshot.paletteId}`,
          ),
      },
    );

    bridge.start();
    expect(appEvents).toEqual(["light"]);
    expect(visualEntityEvents).toEqual(["light:light.svg:test"]);

    store.setLinkedMode("dark");
    expect(appEvents).toEqual(["light", "dark"]);
    expect(visualEntityEvents).toEqual([
      "light:light.svg:test",
      "dark:dark.svg:test",
    ]);

    bridge.dispose();
  });

  it("projects theme changes through the compatibility snapshot", () => {
    const testPalette = palette();
    installCompatibilitySnapshot({
      parameters: {},
      theme: "dark",
      themeValue: 0,
      palette: testPalette,
      backgroundUrl: "dark.svg",
    });
    const backgrounds: string[] = [];
    const port = new WebglAiVisualEntityThemePort({
      schemaId: "test",
      render: () => undefined,
      attach: () => Promise.resolve(),
      detach: () => undefined,
      setBackground: (url) => backgrounds.push(url),
      setPressed: () => undefined,
      startAudio: () => Promise.resolve(),
      stopAudio: () => undefined,
      sampleAudio: () => ({ low: 0, mid: 0, high: 0 }),
    });
    port.apply({
      mode: "light",
      paletteId: testPalette.id,
      palette: testPalette,
      themeValue: 1,
      backgroundUrl: "light.svg",
    });

    expect(readCompatibilitySnapshot()).toMatchObject({
      theme: "light",
      themeValue: 1,
      backgroundUrl: "light.svg",
    });
    expect(backgrounds).toEqual(["light.svg"]);
  });
});
