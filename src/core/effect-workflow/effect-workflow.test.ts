import { describe, expect, it } from "vitest";

import { compileRuntimeGraph } from "@/core/effect-workflow/compiler";
import {
  createRuntimeSnapshot,
  dispatchRuntimeCommand,
  transitionEffectLifecycle,
} from "@/core/effect-workflow/runtime";
import type { EffectWorkflowDefinition } from "@/core/effect-workflow/types";

const definition: EffectWorkflowDefinition = {
  id: "test-effect",
  version: 1,
  lifecycleInitialState: "draft",
  runtimeInitialStateId: "idle",
  states: [
    { id: "idle", titleKey: "idle", parameterOverlay: {} },
    { id: "running", titleKey: "running", parameterOverlay: {} },
  ],
  transitions: [
    {
      id: "start",
      fromStateId: "idle",
      toStateId: "running",
      trigger: { type: "event", event: "start" },
    },
  ],
};

describe("effect workflow runtime", () => {
  it("compiles declared graphs and rejects duplicate transitions", () => {
    const compiled = compileRuntimeGraph("test", "1.0.0", definition);
    expect(compiled.ok).toBe(true);

    const duplicate = compileRuntimeGraph("test", "1.0.0", {
      ...definition,
      transitions: [definition.transitions[0], definition.transitions[0]],
    });
    expect(duplicate).toEqual({
      ok: false,
      code: "DUPLICATE_TRANSITION",
    });
  });

  it("dispatches declared events and keeps lifecycle revision", () => {
    const compiled = compileRuntimeGraph("test", "1.0.0", definition);
    expect(compiled.ok).toBe(true);
    if (!compiled.ok) {
      return;
    }
    const initial = createRuntimeSnapshot(compiled.graph, 4, "run-1");
    const next = dispatchRuntimeCommand({
      graph: compiled.graph,
      snapshot: initial,
      command: { type: "dispatch", event: "start" },
      context: {
        parameters: {},
        audio: { low: 0, mid: 0, high: 0 },
        elapsedMs: 0,
      },
    });

    expect(next.stateId).toBe("running");
    expect(next.workflowRevision).toBe(4);
    expect(next.runtimeSequence).toBe(1);
  });

  it("returns UNEXPECTED without forcing an undeclared state", () => {
    const compiled = compileRuntimeGraph("test", "1.0.0", definition);
    expect(compiled.ok).toBe(true);
    if (!compiled.ok) {
      return;
    }
    const initial = createRuntimeSnapshot(compiled.graph, 4, "run-1");
    const next = dispatchRuntimeCommand({
      graph: compiled.graph,
      snapshot: initial,
      command: { type: "force-state", stateId: "missing" },
      context: {
        parameters: {},
        audio: { low: 0, mid: 0, high: 0 },
        elapsedMs: 0,
      },
    });

    expect(next.stateId).toBe("idle");
    expect(next.error?.code).toBe("UNEXPECTED");
  });

  it("refreshes parameter context when forcing the current state", () => {
    const compiled = compileRuntimeGraph("test", "1.0.0", definition);
    expect(compiled.ok).toBe(true);
    if (!compiled.ok) {
      return;
    }
    const initial = createRuntimeSnapshot(compiled.graph, 4, "run-1");
    const next = dispatchRuntimeCommand({
      graph: compiled.graph,
      snapshot: initial,
      command: { type: "force-state", stateId: "idle" },
      context: {
        parameters: {
          visualEntityDiameter: { kind: "number", value: 110 },
        },
        audio: { low: 0, mid: 0, high: 0 },
        elapsedMs: 0,
      },
    });

    expect(next.stateId).toBe("idle");
    expect(next.parameters.visualEntityDiameter?.value).toBe(110);
    expect(next.runtimeSequence).toBe(1);
  });

  it("uses a complete lifecycle table", () => {
    expect(transitionEffectLifecycle("draft", "configure")).toEqual({
      ok: true,
      status: "configured",
    });
    expect(transitionEffectLifecycle("reviewed", "publish")).toEqual({
      ok: true,
      status: "published",
    });
    expect(transitionEffectLifecycle("published", "review")).toEqual({
      ok: false,
      code: "UNEXPECTED_TRANSITION",
    });
  });
});
