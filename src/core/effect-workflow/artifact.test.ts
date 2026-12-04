import { describe, expect, it } from "vitest";

import { InMemoryAcceptedArtifactStore } from "@/core/effect-workflow/artifact";
import type { EffectPresetArtifact } from "@/core/effect-workflow/types";

const artifact: EffectPresetArtifact = {
  pluginId: "ai-visual-entity",
  pluginVersion: "1.0.0",
  workflowRevision: 2,
  parameterValues: {},
  theme: "dark",
  palette: { id: "test" },
  background: "field.svg",
  schemaVersion: 1,
  projectionFingerprint: "fingerprint",
};

describe("accepted artifact store", () => {
  it("accepts a preset and exposes the current revision", async () => {
    const store = new InMemoryAcceptedArtifactStore();
    const accepted = await store.accept({
      expectedRevision: 2,
      artifact,
    });

    expect(accepted.ok).toBe(true);
    expect((await store.current())?.payload.theme).toBe("dark");
  });

  it("rejects mismatched workflow revisions", async () => {
    const store = new InMemoryAcceptedArtifactStore();
    const accepted = await store.accept({
      expectedRevision: 3,
      artifact,
    });

    expect(accepted).toEqual({ ok: false, code: "INVALID_PRESET" });
  });
});
