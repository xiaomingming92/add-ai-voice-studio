import type { RuntimeCommand } from "@/core/effect-workflow/types";
import type { AiVisualEntityRuntimeStateId } from "@/plugins/ai-visual-entity/runtime-graph";

export function forceAiVisualEntityState(stateId: AiVisualEntityRuntimeStateId): RuntimeCommand {
  return { type: "force-state", stateId };
}

export function dispatchAiVisualEntityEvent(event: string): RuntimeCommand {
  return { type: "dispatch", event };
}
