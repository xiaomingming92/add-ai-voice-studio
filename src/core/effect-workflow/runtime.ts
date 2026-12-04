import type {
  CompiledRuntimeGraph,
  EffectLifecycleStatus,
  EffectRuntimeSnapshot,
  RuntimeCommand,
  RuntimeDispatchContext,
} from "@/core/effect-workflow/types";
import { parseBoundary } from "@/core/contracts/parse";
import { runtimeCommandSchema } from "@/core/contracts/schema";

export type EffectLifecycleCommand =
  | "configure"
  | "start-preview"
  | "review"
  | "publish"
  | "invalidate";

export type EffectLifecycleFailureCode =
  | "UNEXPECTED_TRANSITION"
  | "ARTIFACT_NOT_ACCEPTED";

export type EffectLifecycleResult =
  | { ok: true; status: EffectLifecycleStatus }
  | { ok: false; code: EffectLifecycleFailureCode };

const lifecycleTransitions: Readonly<
  Record<EffectLifecycleStatus, Partial<Record<EffectLifecycleCommand, EffectLifecycleStatus>>>
> = {
  draft: { configure: "configured" },
  configured: { "start-preview": "previewing" },
  previewing: { review: "reviewed" },
  reviewed: { publish: "published" },
  published: { invalidate: "stale" },
  stale: { configure: "configured" },
};

export function transitionEffectLifecycle(
  current: EffectLifecycleStatus,
  command: EffectLifecycleCommand,
): EffectLifecycleResult {
  const next = lifecycleTransitions[current][command];
  return next
    ? { ok: true, status: next }
    : { ok: false, code: "UNEXPECTED_TRANSITION" };
}

export interface RuntimeDispatchInput {
  graph: CompiledRuntimeGraph;
  snapshot: EffectRuntimeSnapshot;
  command: RuntimeCommand;
  context: RuntimeDispatchContext;
}

export function dispatchRuntimeCommand(
  input: RuntimeDispatchInput,
): EffectRuntimeSnapshot {
  const { graph, snapshot, context } = input;
  const parsedCommand = parseBoundary(
    runtimeCommandSchema,
    input.command,
    "INVALID_RUNTIME_COMMAND",
  );
  if (!parsedCommand.ok) {
    return {
      ...snapshot,
      runtimeSequence: snapshot.runtimeSequence + 1,
      parameters: context.parameters,
      error: {
        code: "INVALID_RUNTIME_COMMAND",
        message: "Runtime command failed schema validation",
      },
    };
  }
  const command = parsedCommand.value;
  let nextStateId: string | null;

  if (command.type === "reset") {
    nextStateId = graph.initialStateId;
  } else if (
    command.type === "activate" ||
    command.type === "force-state"
  ) {
    nextStateId = graph.states.has(command.stateId)
      ? command.stateId
      : null;
  } else {
    const transition = graph.transitions.find(
      (candidate) =>
        candidate.fromStateId === snapshot.stateId &&
        ((candidate.trigger.type === "event" &&
          candidate.trigger.event === command.event) ||
          (candidate.trigger.type === "gesture" &&
            candidate.trigger.gesture === command.event) ||
          (candidate.trigger.type === "timer" &&
            candidate.trigger.durationParameterKey === command.event)),
    );
    nextStateId = transition?.toStateId ?? null;
  }

  if (!nextStateId) {
    return {
      ...snapshot,
      runtimeSequence: snapshot.runtimeSequence + 1,
      parameters: context.parameters,
      error: {
        code: "UNEXPECTED",
        message: `No runtime transition for ${command.type}`,
      },
    };
  }

  const state = graph.states.get(nextStateId);
  return {
    pluginId: graph.pluginId,
    pluginVersion: graph.pluginVersion,
    stateId: nextStateId,
    parameters: Object.freeze({
      ...context.parameters,
      ...(state?.parameterOverlay ?? {}),
    }),
    workflowRevision: snapshot.workflowRevision,
    runtimeRunId: snapshot.runtimeRunId,
    runtimeSequence: snapshot.runtimeSequence + 1,
  };
}

export function createRuntimeSnapshot(
  graph: CompiledRuntimeGraph,
  workflowRevision: number,
  runtimeRunId: string,
): EffectRuntimeSnapshot {
  const state = graph.states.get(graph.initialStateId);
  return {
    pluginId: graph.pluginId,
    pluginVersion: graph.pluginVersion,
    stateId: graph.initialStateId,
    parameters: Object.freeze({ ...(state?.parameterOverlay ?? {}) }),
    workflowRevision,
    runtimeRunId,
    runtimeSequence: 0,
  };
}
