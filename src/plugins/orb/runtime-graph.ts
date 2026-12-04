import type {
  EffectStateDefinition,
  EffectTransitionDefinition,
  EffectWorkflowDefinition,
} from "@/core/effect-workflow/types";

export type OrbRuntimeStateId =
  | "idle"
  | "holding"
  | "listening"
  | "recognizing"
  | "success"
  | "failed"
  | "cancelled";

export type OrbShaderMode = "idle" | "listening" | "thinking" | "error";
export type OrbVisualOverlay = "none" | "holding" | "success" | "cancelled";

export interface OrbStateVisualDefinition {
  stateId: OrbRuntimeStateId;
  shaderMode: OrbShaderMode;
  overlay: OrbVisualOverlay;
  labelKey: string;
}

export const ORB_RUNTIME_EVENTS = {
  pointerDown: "pointer-down",
  holdThreshold: "hold-threshold",
  release: "release",
  success: "success",
  failure: "failure",
  cancel: "cancel",
  settle: "settle",
} as const;

export const ORB_STATE_VISUALS: Readonly<
  Record<OrbRuntimeStateId, OrbStateVisualDefinition>
> = Object.freeze({
  idle: {
    stateId: "idle",
    shaderMode: "idle",
    overlay: "none",
    labelKey: "orb.state.idle",
  },
  holding: {
    stateId: "holding",
    shaderMode: "listening",
    overlay: "holding",
    labelKey: "orb.state.holding",
  },
  listening: {
    stateId: "listening",
    shaderMode: "listening",
    overlay: "none",
    labelKey: "orb.state.listening",
  },
  recognizing: {
    stateId: "recognizing",
    shaderMode: "thinking",
    overlay: "none",
    labelKey: "orb.state.recognizing",
  },
  success: {
    stateId: "success",
    shaderMode: "idle",
    overlay: "success",
    labelKey: "orb.state.success",
  },
  failed: {
    stateId: "failed",
    shaderMode: "error",
    overlay: "none",
    labelKey: "orb.state.failed",
  },
  cancelled: {
    stateId: "cancelled",
    shaderMode: "idle",
    overlay: "cancelled",
    labelKey: "orb.state.cancelled",
  },
});

const stateDefinitions: readonly EffectStateDefinition[] = Object.freeze(
  Object.values(ORB_STATE_VISUALS).map((state) =>
    Object.freeze({
      id: state.stateId,
      titleKey: state.labelKey,
      parameterOverlay: Object.freeze({}),
      visualKey: state.stateId,
    }),
  ),
);

const transitionDefinitions: readonly EffectTransitionDefinition[] =
  Object.freeze([
    {
      id: "orb.pointer-down",
      fromStateId: "idle",
      toStateId: "holding",
      trigger: { type: "gesture", gesture: ORB_RUNTIME_EVENTS.pointerDown },
    },
    {
      id: "orb.hold-threshold",
      fromStateId: "holding",
      toStateId: "listening",
      trigger: {
        type: "timer",
        durationParameterKey: "holdMs",
      },
    },
    {
      id: "orb.release",
      fromStateId: "listening",
      toStateId: "recognizing",
      trigger: { type: "gesture", gesture: ORB_RUNTIME_EVENTS.release },
    },
    {
      id: "orb.holding-release",
      fromStateId: "holding",
      toStateId: "idle",
      trigger: { type: "gesture", gesture: ORB_RUNTIME_EVENTS.release },
    },
    {
      id: "orb.success",
      fromStateId: "recognizing",
      toStateId: "success",
      trigger: { type: "event", event: ORB_RUNTIME_EVENTS.success },
    },
    {
      id: "orb.failure",
      fromStateId: "recognizing",
      toStateId: "failed",
      trigger: { type: "event", event: ORB_RUNTIME_EVENTS.failure },
    },
    {
      id: "orb.cancel",
      fromStateId: "listening",
      toStateId: "cancelled",
      trigger: { type: "gesture", gesture: ORB_RUNTIME_EVENTS.cancel },
    },
    {
      id: "orb.holding-cancel",
      fromStateId: "holding",
      toStateId: "cancelled",
      trigger: { type: "gesture", gesture: ORB_RUNTIME_EVENTS.cancel },
    },
    {
      id: "orb.recognizing-cancel",
      fromStateId: "recognizing",
      toStateId: "cancelled",
      trigger: { type: "gesture", gesture: ORB_RUNTIME_EVENTS.cancel },
    },
    {
      id: "orb.success-settle",
      fromStateId: "success",
      toStateId: "idle",
      trigger: { type: "timer", durationParameterKey: "successMs" },
    },
    {
      id: "orb.failure-settle",
      fromStateId: "failed",
      toStateId: "idle",
      trigger: { type: "timer", durationParameterKey: "errorMs" },
    },
    {
      id: "orb.cancel-settle",
      fromStateId: "cancelled",
      toStateId: "idle",
      trigger: { type: "timer", durationParameterKey: "cancelMs" },
    },
  ]);

export const ORB_EFFECT_WORKFLOW: EffectWorkflowDefinition = Object.freeze({
  id: "orb",
  version: 1,
  lifecycleInitialState: "draft",
  runtimeInitialStateId: "idle",
  states: stateDefinitions,
  transitions: transitionDefinitions,
});
