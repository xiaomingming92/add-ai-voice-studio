import assert from "node:assert/strict";

import { createWorkflowDefinition } from "@/core/business-workflow/definition";
import {
  markArtifactsStale,
  projectWorkflowView,
} from "@/core/business-workflow/projection";
import {
  createWorkflowInstance,
  reduceWorkflowCommand,
} from "@/core/business-workflow/runtime";
import { compileRuntimeGraph } from "@/core/effect-workflow/compiler";
import {
  createRuntimeSnapshot,
  dispatchRuntimeCommand,
  transitionEffectLifecycle,
} from "@/core/effect-workflow/runtime";
import type { BusinessWorkflowCommand } from "@/core/business-workflow/types";
import type { EffectWorkflowDefinition } from "@/core/effect-workflow/types";

type VerifyState = "draft" | "active";

const definition = createWorkflowDefinition<VerifyState>({
  id: "verify",
  version: 1,
  initialState: "draft",
  commandTypes: ["activate"],
  transitions: [
    {
      id: "activate",
      from: "draft",
      on: { kind: "command", type: "activate" },
      to: "active",
    },
  ],
});
const initial = createWorkflowInstance(definition, "verify-1");
const command: BusinessWorkflowCommand = {
  id: "command-1",
  type: "activate",
  idempotencyKey: "idem-1",
  expectedRevision: 0,
  payload: {},
};
const accepted = reduceWorkflowCommand(definition, initial, command, {
  now: "2026-12-04T00:00:00.000Z",
});
if (!accepted.ok) {
  throw new Error(accepted.code);
}
assert.equal(accepted.ok, true);
const duplicate = reduceWorkflowCommand(
  definition,
  accepted.instance,
  command,
  { now: "2026-12-04T00:00:01.000Z" },
);
assert.equal(duplicate.ok, true);
if (duplicate.ok) {
  assert.equal(duplicate.duplicate, true);
  assert.equal(duplicate.events.length, 0);
}
const unexpected = reduceWorkflowCommand(
  definition,
  accepted.instance,
  {
    ...command,
    id: "command-2",
    type: "finish",
    idempotencyKey: "idem-2",
    expectedRevision: 1,
  },
  { now: "2026-12-04T00:00:02.000Z" },
);
assert.deepEqual(unexpected, {
  ok: false,
  code: "UNEXPECTED_TRANSITION",
});

const stale = markArtifactsStale(
  {
    ...accepted.instance,
    artifactRevisions: {
      "artifact-1": {
        id: "artifact-1",
        artifactType: "preset",
        revision: 1,
        payload: {},
        acceptedAt: "2026-12-04T00:00:00.000Z",
      },
    },
  },
  ["artifact-1"],
);
const view = projectWorkflowView(stale);
assert.deepEqual(view.staleArtifactIds, ["artifact-1"]);

const effectDefinition: EffectWorkflowDefinition = {
  id: "effect",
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
const compiled = compileRuntimeGraph("effect", "1", effectDefinition);
if (!compiled.ok) {
  throw new Error(compiled.code);
}
assert.equal(compiled.ok, true);
const initialSnapshot = createRuntimeSnapshot(compiled.graph, 3, "run-1");
const nextSnapshot = dispatchRuntimeCommand({
  graph: compiled.graph,
  snapshot: initialSnapshot,
  command: { type: "dispatch", event: "start" },
  context: {
    parameters: {},
    audio: { low: 0, mid: 0, high: 0 },
    elapsedMs: 0,
  },
});
assert.equal(nextSnapshot.stateId, "running");
assert.equal(nextSnapshot.workflowRevision, 3);
assert.deepEqual(transitionEffectLifecycle("reviewed", "publish"), {
  ok: true,
  status: "published",
});

console.log("BusinessWorkflow contract PASS");
