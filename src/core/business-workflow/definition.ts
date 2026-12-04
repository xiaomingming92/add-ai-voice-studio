import type {
  BusinessWorkflowDefinition,
  WorkflowTransitionDefinition,
  WorkflowTransitionTrigger,
} from "@/core/business-workflow/types";

function transitionKey(
  from: string,
  trigger: WorkflowTransitionTrigger,
): string {
  return `${from}:${trigger.kind}:${trigger.type}`;
}

export function createWorkflowDefinition<TStatus extends string>(
  definition: BusinessWorkflowDefinition<TStatus>,
): Readonly<BusinessWorkflowDefinition<TStatus>> {
  const transitionKeys = new Set<string>();
  for (const transition of definition.transitions) {
    const key = transitionKey(transition.from, transition.on);
    if (transitionKeys.has(key)) {
      throw new Error(`Duplicate workflow transition: ${key}`);
    }
    transitionKeys.add(key);
  }
  return Object.freeze({
    ...definition,
    commandTypes: Object.freeze([...definition.commandTypes]),
    transitions: Object.freeze(
      definition.transitions.map((transition) =>
        Object.freeze({
          ...transition,
          on: Object.freeze({ ...transition.on }),
        }),
      ),
    ),
  });
}

export function findWorkflowTransition<TStatus extends string>(
  definition: BusinessWorkflowDefinition<TStatus>,
  from: TStatus,
  commandType: string,
): WorkflowTransitionDefinition<TStatus> | null {
  return (
    definition.transitions.find(
      (transition) =>
        transition.from === from &&
        transition.on.kind === "command" &&
        transition.on.type === commandType,
    ) ?? null
  );
}
