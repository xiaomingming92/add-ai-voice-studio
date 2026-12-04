import { describe, expect, it } from "vitest";

import { buildDeviceAiVisualEntityStyle } from "@/app/preview/ai-visual-entity-dom-layout";

describe("visualEntity DOM layout", () => {
  it("anchors the trigger and state overlay to the visualEntity center", () => {
    expect(
      buildDeviceAiVisualEntityStyle({
        visualEntityBottom: 150,
        visualEntityDiameter: 120,
      }),
    ).toMatchObject({
      "--ai-visual-entity-bottom": "150px",
      "--ai-visual-entity-diameter": "120px",
      "--ai-visual-entity-radius": "60px",
      "--ai-visual-entity-trigger-size": "154px",
      "--ai-visual-entity-trigger-radius": "77px",
    });
  });

  it("uses the 88px bottom baseline when parameters are absent", () => {
    expect(buildDeviceAiVisualEntityStyle({})).toMatchObject({
      "--ai-visual-entity-bottom": "88px",
      "--ai-visual-entity-diameter": "92px",
      "--ai-visual-entity-radius": "46px",
    });
  });
});
