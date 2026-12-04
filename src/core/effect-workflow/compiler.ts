import type {
  CompiledRuntimeGraph,
  EffectTransitionDefinition,
  EffectWorkflowDefinition,
} from "@/core/effect-workflow/types";

export type RuntimeGraphCompileFailureCode =
  | "EMPTY_STATE_SET"
  | "DUPLICATE_STATE_ID"
  | "MISSING_INITIAL_STATE"
  | "MISSING_TRANSITION_STATE"
  | "DUPLICATE_TRANSITION";

export type RuntimeGraphCompileResult =
  | { ok: true; graph: CompiledRuntimeGraph }
  | { ok: false; code: RuntimeGraphCompileFailureCode };

function triggerKey(transition: EffectTransitionDefinition): string {
  const trigger = transition.trigger;
  switch (trigger.type) {
    case "event":
      return `${transition.fromStateId}:event:${trigger.event}`;
    case "gesture":
      return `${transition.fromStateId}:gesture:${trigger.gesture}`;
    case "timer":
      return `${transition.fromStateId}:timer:${trigger.durationParameterKey}`;
    case "command":
      return `${transition.fromStateId}:command:${trigger.command}`;
  }
}

export function compileRuntimeGraph(
  pluginId: string,
  pluginVersion: string,
  definition: EffectWorkflowDefinition,
): RuntimeGraphCompileResult {
  if (definition.states.length === 0) {
    return { ok: false, code: "EMPTY_STATE_SET" };
  }

  const states = new Map(
    definition.states.map((state) => [state.id, state] as const),
  );
  if (states.size !== definition.states.length) {
    return { ok: false, code: "DUPLICATE_STATE_ID" };
  }
  if (!states.has(definition.runtimeInitialStateId)) {
    return { ok: false, code: "MISSING_INITIAL_STATE" };
  }

  const transitionKeys = new Set<string>();
  for (const transition of definition.transitions) {
    if (
      !states.has(transition.fromStateId) ||
      !states.has(transition.toStateId)
    ) {
      return { ok: false, code: "MISSING_TRANSITION_STATE" };
    }
    const key = triggerKey(transition);
    if (transitionKeys.has(key)) {
      return { ok: false, code: "DUPLICATE_TRANSITION" };
    }
    transitionKeys.add(key);
  }

  return {
    ok: true,
    graph: Object.freeze({
      pluginId,
      pluginVersion,
      initialStateId: definition.runtimeInitialStateId,
      states,
      transitions: Object.freeze([...definition.transitions]),
    }),
  };
}
