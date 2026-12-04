import type { RuntimeCommand } from "@/core/effect-workflow/types";
import type {
  EffectInteractionPort,
  InteractionEvent,
} from "@/plugins/contracts";
import { dispatchOrbEvent, forceOrbState } from "@/plugins/orb/commands";
import { ORB_RUNTIME_EVENTS } from "@/plugins/orb/runtime-graph";
import { ORB_STATE_COPY } from "@/plugins/orb/labels";

export type OrbInteractionEvent = InteractionEvent;

export function orbInteractionCommand(
  event: OrbInteractionEvent,
): RuntimeCommand {
  if (event === "pointer-down") {
    return dispatchOrbEvent(ORB_RUNTIME_EVENTS.pointerDown);
  }
  if (event === "hold-threshold") {
    return dispatchOrbEvent(ORB_RUNTIME_EVENTS.holdThreshold);
  }
  if (event === "release") {
    return dispatchOrbEvent(ORB_RUNTIME_EVENTS.release);
  }
  if (event === "success") {
    return dispatchOrbEvent(ORB_RUNTIME_EVENTS.success);
  }
  if (event === "failure") {
    return dispatchOrbEvent(ORB_RUNTIME_EVENTS.failure);
  }
  if (event === "cancel") {
    return dispatchOrbEvent(ORB_RUNTIME_EVENTS.cancel);
  }
  return forceOrbState("idle");
}

export const ORB_INTERACTION_PORT: EffectInteractionPort = Object.freeze({
  copyFor(stateId: string) {
    return (
      ORB_STATE_COPY[stateId] ?? {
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
    return orbInteractionCommand(event);
  },
});
