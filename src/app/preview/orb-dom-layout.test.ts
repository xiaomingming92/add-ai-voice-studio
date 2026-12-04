import { describe, expect, it } from "vitest";

import { buildDeviceOrbStyle } from "@/app/preview/orb-dom-layout";

describe("orb DOM layout", () => {
  it("anchors the trigger and state overlay to the orb center", () => {
    expect(
      buildDeviceOrbStyle({
        orbBottom: 150,
        orbDiameter: 120,
      }),
    ).toMatchObject({
      "--orb-bottom": "150px",
      "--orb-diameter": "120px",
      "--orb-radius": "60px",
      "--orb-trigger-size": "154px",
      "--orb-trigger-radius": "77px",
    });
  });

  it("uses the 88px bottom baseline when parameters are absent", () => {
    expect(buildDeviceOrbStyle({})).toMatchObject({
      "--orb-bottom": "88px",
      "--orb-diameter": "92px",
      "--orb-radius": "46px",
    });
  });
});
