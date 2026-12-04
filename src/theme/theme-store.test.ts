import { describe, expect, it } from "vitest";

import type { VoicePalette } from "@/app/types";
import { ThemeStore } from "@/theme/theme-store";

function palette(id: string, year: number, hex: string): VoicePalette {
  const colors = Array.from({ length: 8 }, (_, index) => ({
    name: `${id}-${index}`,
    code: hex,
    hex,
    rgb: [0, 0, 0] as [number, number, number],
    alpha: 1,
  }));
  return {
    id,
    sourceId: "custom",
    year,
    label: id,
    source: "test",
    colors,
    dark: colors.map((_, index) => [index / 10, 0, 0]),
    light: colors.map((_, index) => [0, 0, index / 10]),
    darkAlpha: colors.map(() => 0.6),
    lightAlpha: colors.map(() => 0.25),
  };
}

function createStore() {
  return new ThemeStore({
    mode: "light",
    paletteId: "b",
    palettes: [palette("a", 2026, "#111111"), palette("b", 2025, "#222222")],
    backgrounds: {
      dark: "dark.svg",
      light: "light.svg",
    },
  });
}

describe("ThemeStore", () => {
  it("keeps app and visualEntity themes independent while supporting linked changes", () => {
    const store = createStore();

    store.setAppMode("dark");
    expect(store.appTheme.mode).toBe("dark");
    expect(store.visualEntityTheme.mode).toBe("light");
    expect(store.visualEntityTheme.backgroundUrl).toBe("light.svg");

    store.setLinkedMode("dark");
    expect(store.appTheme.mode).toBe("dark");
    expect(store.visualEntityTheme.mode).toBe("dark");
    expect(store.visualEntityTheme.themeValue).toBe(0);
    expect(store.visualEntityTheme.backgroundUrl).toBe("dark.svg");
  });

  it("applies palette changes and in-memory custom colors", () => {
    const store = createStore();

    store.setPalette("a");
    expect(store.palette.id).toBe("a");
    expect(store.palette.colors[0].hex).toBe("#111111");

    store.setAiVisualEntityColor(0, "#abcdef");
    expect(store.palette.colors[0].hex).toBe("#ABCDEF");
    expect(store.visualEntityTheme.palette.colors[0].hex).toBe("#ABCDEF");
    expect(store.hasCustomColorOverrides).toBe(true);

    store.setAiVisualEntityColor(0, "#abcdef80");
    expect(store.palette.colors[0].alpha).toBeCloseTo(128 / 255);
    expect(store.palette.lightAlpha[0]).toBeCloseTo(128 / 255);
    expect(store.palette.darkAlpha[0]).toBeCloseTo(128 / 255);
    expect(store.palette.dark[1]).toEqual([0.1, 0, 0]);
    expect(store.palette.light[1]).toEqual([0, 0, 0.1]);
    expect(store.palette.darkAlpha[1]).toBe(0.6);
    expect(store.palette.lightAlpha[1]).toBe(0.25);

    store.clearCustomColors();
    expect(store.hasCustomColorOverrides).toBe(false);
    expect(store.palette.colors[0].hex).toBe("#111111");

    store.setPalette("b");
    expect(store.palette.colors[0].hex).toBe("#222222");
  });

});
