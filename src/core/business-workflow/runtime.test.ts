import { describe, expect, it } from "vitest";

import { createWorkflowDefinition } from "@/core/business-workflow/definition";
import { markArtifactsStale, projectWorkflowView } from "@/core/business-workflow/projection";
import { createWorkflowInstance, reduceWorkflowCommand } from "@/core/business-workflow/runtime";
import type {
  BusinessWorkflowCommand,
  BusinessWorkflowInstance,
} from "@/core/business-workflow/types";

type TestStatus = "draft" | "active";

const definition = createWorkflowDefinition<TestStatus>({
  id: "test",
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

const initial = createWorkflowInstance(definition, "workflow-1");

const command: BusinessWorkflowCommand = {
  id: "command-1",
  type: "activate",
  idempotencyKey: "activate-1",
  expectedRevision: 0,
  payload: {},
};

describe("business workflow runtime", () => {
  it("reduces a declared transition", () => {
    const result = reduceWorkflowCommand(definition, initial, command, {
      now: "2026-12-04T00:00:00.000Z",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.instance.status).toBe("active");
      expect(result.instance.revision).toBe(1);
      expect(result.events).toHaveLength(1);
      expect(result.duplicate).toBe(false);
    }
  });

  it("returns the first result for the same idempotent command", () => {
    const first = reduceWorkflowCommand(definition, initial, command, {
      now: "2026-12-04T00:00:00.000Z",
    });
    expect(first.ok).toBe(true);
    if (!first.ok) {
      return;
    }

    const duplicate = reduceWorkflowCommand(
      definition,
      first.instance,
      command,
      { now: "2026-12-04T00:00:01.000Z" },
    );
    expect(duplicate.ok).toBe(true);
    if (duplicate.ok) {
      expect(duplicate.duplicate).toBe(true);
      expect(duplicate.events).toHaveLength(0);
      expect(duplicate.instance.revision).toBe(1);
    }
  });

  it("rejects stale revisions and undeclared transitions", () => {
    const stale = reduceWorkflowCommand(
      definition,
      initial,
      { ...command, expectedRevision: 3 },
      { now: "2026-12-04T00:00:00.000Z" },
    );
    expect(stale).toEqual({ ok: false, code: "REVISION_CONFLICT" });

    const active = reduceWorkflowCommand(definition, initial, command, {
      now: "2026-12-04T00:00:00.000Z",
    });
    expect(active.ok).toBe(true);
    if (!active.ok) {
      return;
    }

    const unexpected = reduceWorkflowCommand(
      definition,
      active.instance,
      {
        ...command,
        id: "command-2",
        type: "finish",
        idempotencyKey: "finish-1",
        expectedRevision: 1,
      },
      { now: "2026-12-04T00:00:01.000Z" },
    );
    expect(unexpected).toEqual({
      ok: false,
      code: "UNEXPECTED_TRANSITION",
    });
  });

  it("projects stale artifacts without discarding their revisions", () => {
    const artifact = {
      id: "artifact-1",
      artifactType: "preset",
      revision: 1,
      payload: { value: 1 },
      acceptedAt: "2026-12-04T00:00:00.000Z",
    };
    const withArtifact: BusinessWorkflowInstance<TestStatus> = {
      ...initial,
      artifactRevisions: { [artifact.id]: artifact },
    };
    const stale = markArtifactsStale(withArtifact, [artifact.id]);
    const view = projectWorkflowView(stale);

    expect(view.staleArtifactIds).toEqual([artifact.id]);
    expect(stale.artifactRevisions[artifact.id]).toEqual(artifact);
  });
});
