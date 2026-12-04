import { describe, expect, it } from "vitest";

import { compileRuntimeGraph } from "@/core/effect-workflow/compiler";
import {
  createRuntimeSnapshot,
  dispatchRuntimeCommand,
} from "@/core/effect-workflow/runtime";
import type { EffectRuntimeSnapshot } from "@/core/effect-workflow/types";
import { AI_VISUAL_ENTITY_PLUGIN_BUNDLE } from "@/plugins/ai-visual-entity/manifest";

function compiledAiVisualEntity() {
  const compiled = compileRuntimeGraph(
    AI_VISUAL_ENTITY_PLUGIN_BUNDLE.manifest.id,
    AI_VISUAL_ENTITY_PLUGIN_BUNDLE.manifest.version,
    AI_VISUAL_ENTITY_PLUGIN_BUNDLE.workflow,
  );
  if (!compiled.ok) {
    throw new Error(compiled.code);
  }
  return compiled.graph;
}

function dispatch(
  snapshot: EffectRuntimeSnapshot,
  event: string,
): EffectRuntimeSnapshot {
  return dispatchRuntimeCommand({
    graph: compiledAiVisualEntity(),
    snapshot,
    command: { type: "dispatch", event },
    context: {
      parameters: snapshot.parameters,
      audio: { low: 0, mid: 0, high: 0 },
      elapsedMs: 0,
    },
  });
}

describe("AiVisualEntity seven-state graph", () => {
  it("declares seven first-class runtime states", () => {
    expect(AI_VISUAL_ENTITY_PLUGIN_BUNDLE.workflow.states.map((state) => state.id)).toEqual([
      "idle",
      "holding",
      "listening",
      "recognizing",
      "success",
      "failed",
      "cancelled",
    ]);
  });

  it("runs the success path", () => {
    const graph = compiledAiVisualEntity();
    let snapshot = createRuntimeSnapshot(graph, 2, "run-1");
    snapshot = dispatch(snapshot, "pointer-down");
    expect(snapshot.stateId).toBe("holding");
    snapshot = dispatch(snapshot, "holdMs");
    expect(snapshot.stateId).toBe("listening");
    snapshot = dispatch(snapshot, "release");
    expect(snapshot.stateId).toBe("recognizing");
    snapshot = dispatch(snapshot, "success");
    expect(snapshot.stateId).toBe("success");
    snapshot = dispatch(snapshot, "successMs");
    expect(snapshot.stateId).toBe("idle");
  });

  it("runs the failure and cancellation paths", () => {
    const graph = compiledAiVisualEntity();
    let snapshot = createRuntimeSnapshot(graph, 2, "run-2");
    snapshot = dispatch(snapshot, "pointer-down");
    snapshot = dispatch(snapshot, "holdMs");
    snapshot = dispatch(snapshot, "release");
    snapshot = dispatch(snapshot, "failure");
    expect(snapshot.stateId).toBe("failed");
    snapshot = dispatch(snapshot, "errorMs");
    expect(snapshot.stateId).toBe("idle");

    snapshot = dispatch(snapshot, "pointer-down");
    snapshot = dispatch(snapshot, "holdMs");
    snapshot = dispatch(snapshot, "cancel");
    expect(snapshot.stateId).toBe("cancelled");
    snapshot = dispatch(snapshot, "cancelMs");
    expect(snapshot.stateId).toBe("idle");
  });
});
