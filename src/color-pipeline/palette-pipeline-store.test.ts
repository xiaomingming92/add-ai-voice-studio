import { describe, expect, it } from "vitest";

import type { ColorSourceId, VoicePalette } from "@/app/types";
import { ThemeStore } from "@/theme/theme-store";
import { PalettePipelineStore } from "@/color-pipeline/palette-pipeline-store";

function palette(sourceId: ColorSourceId, id: string): VoicePalette {
  const colors = Array.from({ length: 8 }, (_, index) => ({
    name: `${id}-${index}`,
    hex: "#112233FF",
    rgb: [0.07, 0.13, 0.2] as [number, number, number],
    alpha: 1,
  }));
  return {
    id,
    sourceId,
    year: 2026,
    label: id,
    source: "test",
    colors,
    dark: colors.map((color) => [...color.rgb]),
    light: colors.map((color) => [...color.rgb]),
    darkAlpha: colors.map((color) => color.alpha),
    lightAlpha: colors.map((color) => color.alpha),
  };
}

function createStores() {
  const themeStore = new ThemeStore({
    mode: "dark",
    paletteId: "pantone",
    palettes: [palette("pantone", "pantone")],
    backgrounds: { dark: "dark.svg", light: "light.svg" },
  });
  return {
    themeStore,
    pipeline: new PalettePipelineStore(themeStore),
  };
}

describe("PalettePipelineStore", () => {
  it("exposes Adobe Color as a first-class source", () => {
    const { pipeline } = createStores();

    expect(pipeline.sources.map((source) => source.id)).toContain("adobe");
    expect(pipeline.sources).toHaveLength(6);
  });

  it("opens custom management when the custom source is selected", () => {
    const { pipeline } = createStores();

    pipeline.selectSource("custom");

    expect(pipeline.selectedSourceId).toBe("custom");
    expect(pipeline.managerOpen).toBe(true);
    expect(pipeline.availablePalettes).toHaveLength(0);
  });

  it("rejects invalid imported drafts through the Zod boundary", () => {
    const { pipeline } = createStores();
    const initialCount = pipeline.drafts.length;

    pipeline.setImportText('{"contractVersion":1,"sourceId":"custom"}');
    pipeline.importDraft();

    expect(pipeline.drafts).toHaveLength(initialCount);
    expect(pipeline.importError).toContain("year");
  });

  it("publishes only reviewed drafts into the template library", () => {
    const { pipeline, themeStore } = createStores();
    pipeline.selectSource("custom");
    const draft = pipeline.selectedDraft;
    expect(draft).not.toBeNull();

    pipeline.markReviewed(draft!.draftId);
    expect(pipeline.selectedDraft?.status).toBe("reviewed");
    expect(pipeline.availablePalettes).toHaveLength(0);

    pipeline.publish(draft!.draftId);

    expect(pipeline.selectedDraft?.status).toBe("published");
    expect(pipeline.selectedDraft?.scope.companyId).toBe("demo-company");
    expect(pipeline.selectedDraft?.scope.projectId).toBe(
      "add-ai-voice-visual-studio",
    );
    expect(pipeline.availablePalettes).toHaveLength(1);
    expect(themeStore.palette.sourceId).toBe("custom");
    expect(themeStore.palette.scope?.companyId).toBe("demo-company");
    expect(themeStore.palette.label).toBe("Fields at Dusk · 暮色田野");
  });
});
