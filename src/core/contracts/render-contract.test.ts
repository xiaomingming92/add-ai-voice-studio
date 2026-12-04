import { describe, expect, it } from "vitest";

import {
  AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT,
  renderImplementationContractSchema,
} from "@/core/contracts/render-contract";

describe("render implementation contract", () => {
  it("accepts the canonical clean-room contract", () => {
    expect(
      renderImplementationContractSchema.safeParse(
        AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT,
      ).success,
    ).toBe(true);
  });

  it("rejects duplicated render targets", () => {
    const result = renderImplementationContractSchema.safeParse({
      ...AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT,
      targets: ["webgl2-multi-pass", "webgl2-multi-pass"],
    });

    expect(result.success).toBe(false);
  });

  it("rejects pass contracts that drift from the stable order", () => {
    const result = renderImplementationContractSchema.safeParse({
      ...AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT,
      passOrder: ["wave", "background", "dots", "compose", "glass"],
    });

    expect(result.success).toBe(false);
  });

  it("requires every WebGL shader and the Flutter implementation", () => {
    const result = renderImplementationContractSchema.safeParse({
      ...AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT,
      requiredWebglFiles: AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT.requiredWebglFiles.slice(
        0,
        5,
      ),
    });

    expect(result.success).toBe(false);
  });

  it("keeps the public component identity stable", () => {
    expect(
      AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT.publicIdentity,
    ).toMatchObject({
      webElement: "add-ai-voice-visual",
      flutterPackage: "add_ai_voice_visual",
      flutterWidget: "AddAiVoiceVisual",
    });
  });

  it("keeps all seven public modes ordered", () => {
    expect(AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT.publicApi.modes).toEqual([
      "idle",
      "holding",
      "listening",
      "recognizing",
      "success",
      "failed",
      "cancelled",
    ]);
  });

  it("requires capability parity and all accepted snapshot keys", () => {
    expect(AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT.exportContract).toMatchObject({
      capabilityParity: "required",
      architectureParity: "not-required",
      visualParity: {
        mode: "required-within-tolerance",
        webExport: "deterministic-same-renderer",
      },
    });
    expect(
      new Set(AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT.exportContract.parameterKeys)
        .size,
    ).toBe(34);
  });
});
