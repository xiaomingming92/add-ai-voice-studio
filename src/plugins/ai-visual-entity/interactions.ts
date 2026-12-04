import type { RuntimeCommand } from "@/core/effect-workflow/types";
import type {
  EffectInteractionPort,
  InteractionEvent,
} from "@/plugins/contracts";
import { dispatchAiVisualEntityEvent, forceAiVisualEntityState } from "@/plugins/ai-visual-entity/commands";
import { AI_VISUAL_ENTITY_RUNTIME_EVENTS } from "@/plugins/ai-visual-entity/runtime-graph";
import { AI_VISUAL_ENTITY_STATE_COPY } from "@/plugins/ai-visual-entity/labels";

export type AiVisualEntityInteractionEvent = InteractionEvent;

export function visualEntityInteractionCommand(
  event: AiVisualEntityInteractionEvent,
): RuntimeCommand {
  if (event === "pointer-down") {
    return dispatchAiVisualEntityEvent(AI_VISUAL_ENTITY_RUNTIME_EVENTS.pointerDown);
  }
  if (event === "hold-threshold") {
    return dispatchAiVisualEntityEvent(AI_VISUAL_ENTITY_RUNTIME_EVENTS.holdThreshold);
  }
  if (event === "release") {
    return dispatchAiVisualEntityEvent(AI_VISUAL_ENTITY_RUNTIME_EVENTS.release);
  }
  if (event === "success") {
    return dispatchAiVisualEntityEvent(AI_VISUAL_ENTITY_RUNTIME_EVENTS.success);
  }
  if (event === "failure") {
    return dispatchAiVisualEntityEvent(AI_VISUAL_ENTITY_RUNTIME_EVENTS.failure);
  }
  if (event === "cancel") {
    return dispatchAiVisualEntityEvent(AI_VISUAL_ENTITY_RUNTIME_EVENTS.cancel);
  }
  return forceAiVisualEntityState("idle");
}

export const AI_VISUAL_ENTITY_INTERACTION_PORT: EffectInteractionPort = Object.freeze({
  copyFor(stateId: string) {
    return (
      AI_VISUAL_ENTITY_STATE_COPY[stateId] ?? {
        title: stateId,
        hint: "当前效果没有提供该状态的界面文案",
        live: `当前状态：${stateId}`,
      }
    );
  },
  timings() {
    return {
      holdMsParameterKey: "holdMs",
      recognizingMsParameterKey: "thinkingMs",
      successMsParameterKey: "successMs",
      failureMsParameterKey: "errorMs",
      cancelledMsParameterKey: "cancelMs",
    };
  },
  commandFor(event: InteractionEvent) {
    return visualEntityInteractionCommand(event);
  },
});
