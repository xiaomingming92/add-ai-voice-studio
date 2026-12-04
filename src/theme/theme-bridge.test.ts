import { describe, expect, it } from "vitest";

import type { VoicePalette } from "../app/types";
import { ThemeBridge } from "./theme-bridge";
import { ThemeStore } from "./theme-store";

function palette(): VoicePalette {
  const colors = Array.from({ length: 8 }, (_, index) => ({
    name: `color-${index}`,
    code: "#111111",
    hex: "#111111",
    rgb: [0, 0, 0] as [number, number, number],
  }));
  return {
    id: "test",
    year: 2026,
    label: "test",
    source: "test",
    colors,
    dark: colors.map((color) => [...color.rgb]),
    light: colors.map((color) => [...color.rgb]),
  };
}

describe("ThemeBridge", () => {
  it("projects store changes to app and orb ports", () => {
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
    const orbEvents: string[] = [];
    const bridge = new ThemeBridge(
      store,
      {
        apply: (snapshot) => appEvents.push(snapshot.mode),
      },
      {
        apply: (snapshot) =>
          orbEvents.push(
            `${snapshot.mode}:${snapshot.backgroundUrl}:${snapshot.paletteId}`,
          ),
      },
    );

    bridge.start();
    expect(appEvents).toEqual(["light"]);
    expect(orbEvents).toEqual(["light:light.svg:test"]);

    store.setLinkedMode("dark");
    expect(appEvents).toEqual(["light", "dark"]);
    expect(orbEvents).toEqual([
      "light:light.svg:test",
      "dark:dark.svg:test",
    ]);

    bridge.dispose();
  });
});
