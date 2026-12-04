import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

function source(path: string) {
  return readFileSync(join(process.cwd(), path), "utf8");
}

describe("render color and alpha contract", () => {
  it("premultiplies Web effect passes before composition", () => {
    expect(source("src/engine/shaders/generated/wave.frag.glsl")).toContain(
      "return vec4(col * alpha, alpha);",
    );
    expect(source("src/engine/shaders/generated/dots.frag.glsl")).toContain(
      "return vec4(col * alpha, alpha);",
    );
  });

  it("premultiplies the Flutter fragment output", () => {
    expect(
      source("flutter-export/shaders/add_ai_voice_visual.frag"),
    ).toContain("fragColor = vec4(glassColor * outputAlpha, outputAlpha);");
  });
});
