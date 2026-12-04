import { describe, expect, it } from "vitest";

import type { VoiceParamGroup } from "@/app/types";
import {
  buildParameterResetTargets,
  getParameterResetKeys,
} from "@/features/devtools/parameter-reset";

const groups: VoiceParamGroup[] = [
  {
    id: "layout",
    title: "入口布局",
    items: [{ key: "visualEntityDiameter", label: "", min: 0, max: 1, step: 1, def: 1 }],
  },
  {
    id: "glass",
    title: "玻璃质感",
    items: [{ key: "glassHeight", label: "", min: 0, max: 1, step: 1, def: 1 }],
  },
  {
    id: "strands",
    title: "语音绞丝",
    items: [{ key: "strandLaneCount", label: "", min: 0, max: 1, step: 1, def: 1 }],
  },
  {
    id: "timing",
    title: "交互时序",
    items: [{ key: "holdMs", label: "", min: 0, max: 1, step: 1, def: 1 }],
  },
];

describe("getParameterResetKeys", () => {
  it("returns all keys for the full reset scope", () => {
    expect(getParameterResetKeys(groups, "all")).toHaveLength(4);
  });

  it.each([
    ["group:layout", "visualEntityDiameter"],
    ["group:glass", "glassHeight"],
    ["group:strands", "strandLaneCount"],
    ["group:timing", "holdMs"],
  ] as const)("resets only the %s group", (scope, expectedKey) => {
    expect(getParameterResetKeys(groups, scope)).toEqual([expectedKey]);
  });

  it("builds targets from the current parameter groups", () => {
    expect(buildParameterResetTargets(groups).map((target) => target.label))
      .toEqual([
        "重置全部参数",
        "重置入口布局",
        "重置玻璃质感",
        "重置语音绞丝",
        "重置交互时序",
      ]);
  });

  it("keeps reset scopes stable after a group title changes", () => {
    const renamed = groups.map((group) =>
      group.id === "glass" ? { ...group, title: "新的玻璃标题" } : group,
    );

    expect(getParameterResetKeys(renamed, "group:glass")).toEqual([
      "glassHeight",
    ]);
  });
});
