import { describe, expect, it } from "vitest";

import type { VoicePalette } from "@/app/types";
import { COLOR_SOURCES } from "@/color-pipeline/contracts";
import { PalettePipelineStore } from "@/color-pipeline/palette-pipeline-store";
import { ThemeStore } from "@/theme/theme-store";
import { ColorSourceRegistry } from "@/color-sources/registry";
import type { ColorSourceAdapter } from "@/color-sources/types";

function basePalette(): VoicePalette {
  const colors = Array.from({ length: 8 }, (_, index) => ({
    name: `base-${index}`,
    hex: "#112233FF",
    rgb: [0.07, 0.13, 0.2] as [number, number, number],
    alpha: 1,
  }));
  return {
    id: "pantone-base",
    sourceId: "pantone",
    year: 2026,
    label: "PANTONE base",
    source: "test",
    colors,
    dark: colors.map((color) => [...color.rgb]),
    light: colors.map((color) => [...color.rgb]),
    darkAlpha: colors.map((color) => color.alpha),
    lightAlpha: colors.map((color) => color.alpha),
  };
}

describe("ColorSourceRegistry", () => {
  it("injects an adapter and produces validated drafts", async () => {
    const descriptor = COLOR_SOURCES.find((source) => source.id === "adobe");
    expect(descriptor).toBeDefined();

    const colors = Array.from({ length: 8 }, (_, index) => ({
      id: `adobe-${index}`,
      name: `Adobe ${index}`,
      rgba: [index / 8, 0.4, 0.7, 1] as [number, number, number, number],
    }));
    const adapter: ColorSourceAdapter = {
      descriptor: descriptor!,
      pull: () =>
        Promise.resolve({
          contractVersion: 1,
          templates: [
            {
              contractVersion: 1,
              sourceId: "adobe",
              year: 2029,
              label: "Adobe Probe",
              colors,
            },
          ],
        }),
    };
    const registry = new ColorSourceRegistry();
    registry.register(adapter);
    const themeStore = new ThemeStore({
      mode: "dark",
      paletteId: "pantone-base",
      palettes: [basePalette()],
      backgrounds: { dark: "dark.svg", light: "light.svg" },
    });
    const pipeline = new PalettePipelineStore(themeStore, registry);

    const drafts = await pipeline.pullSourceDrafts("adobe", { year: 2029 });

    expect(drafts).toHaveLength(1);
    expect(pipeline.drafts[0].label).toBe("Adobe Probe");
    expect(pipeline.drafts[0].status).toBe("draft");
    expect(pipeline.selectedDraft?.sourceId).toBe("adobe");
  });
});
