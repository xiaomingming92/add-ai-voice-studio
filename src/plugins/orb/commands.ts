import type { RuntimeCommand } from "@/core/effect-workflow/types";
import type { OrbRuntimeStateId } from "@/plugins/orb/runtime-graph";

export function forceOrbState(stateId: OrbRuntimeStateId): RuntimeCommand {
  return { type: "force-state", stateId };
}

export function dispatchOrbEvent(event: string): RuntimeCommand {
  return { type: "dispatch", event };
}
