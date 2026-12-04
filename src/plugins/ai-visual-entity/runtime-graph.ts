import type {
  EffectStateDefinition,
  EffectTransitionDefinition,
  EffectWorkflowDefinition,
} from "@/core/effect-workflow/types";

export type AiVisualEntityRuntimeStateId =
  | "idle"
  | "holding"
  | "listening"
  | "recognizing"
  | "success"
  | "failed"
  | "cancelled";

export type AiVisualEntityShaderMode = "idle" | "listening" | "thinking" | "error";
export type AiVisualEntityVisualOverlay = "none" | "holding" | "success" | "cancelled";

export interface AiVisualEntityStateVisualDefinition {
  stateId: AiVisualEntityRuntimeStateId;
  shaderMode: AiVisualEntityShaderMode;
  overlay: AiVisualEntityVisualOverlay;
  labelKey: string;
}

export const AI_VISUAL_ENTITY_RUNTIME_EVENTS = {
  pointerDown: "pointer-down",
  holdThreshold: "hold-threshold",
  release: "release",
  success: "success",
  failure: "failure",
  cancel: "cancel",
  settle: "settle",
} as const;

export const AI_VISUAL_ENTITY_STATE_VISUALS: Readonly<
  Record<AiVisualEntityRuntimeStateId, AiVisualEntityStateVisualDefinition>
> = Object.freeze({
  idle: {
    stateId: "idle",
    shaderMode: "idle",
    overlay: "none",
    labelKey: "ai-visual-entity.state.idle",
  },
  holding: {
    stateId: "holding",
    shaderMode: "listening",
    overlay: "holding",
    labelKey: "ai-visual-entity.state.holding",
  },
  listening: {
    stateId: "listening",
    shaderMode: "listening",
    overlay: "none",
    labelKey: "ai-visual-entity.state.listening",
  },
  recognizing: {
    stateId: "recognizing",
    shaderMode: "thinking",
    overlay: "none",
    labelKey: "ai-visual-entity.state.recognizing",
  },
  success: {
    stateId: "success",
    shaderMode: "idle",
    overlay: "success",
    labelKey: "ai-visual-entity.state.success",
  },
  failed: {
    stateId: "failed",
    shaderMode: "error",
    overlay: "none",
    labelKey: "ai-visual-entity.state.failed",
  },
  cancelled: {
    stateId: "cancelled",
    shaderMode: "idle",
    overlay: "cancelled",
    labelKey: "ai-visual-entity.state.cancelled",
  },
});

const stateDefinitions: readonly EffectStateDefinition[] = Object.freeze(
  Object.values(AI_VISUAL_ENTITY_STATE_VISUALS).map((state) =>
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
      id: "ai-visual-entity.pointer-down",
      fromStateId: "idle",
      toStateId: "holding",
      trigger: { type: "gesture", gesture: AI_VISUAL_ENTITY_RUNTIME_EVENTS.pointerDown },
    },
    {
      id: "ai-visual-entity.hold-threshold",
      fromStateId: "holding",
      toStateId: "listening",
      trigger: {
        type: "timer",
        durationParameterKey: "holdMs",
      },
    },
    {
      id: "ai-visual-entity.release",
      fromStateId: "listening",
      toStateId: "recognizing",
      trigger: { type: "gesture", gesture: AI_VISUAL_ENTITY_RUNTIME_EVENTS.release },
    },
    {
      id: "ai-visual-entity.holding-release",
      fromStateId: "holding",
      toStateId: "idle",
      trigger: { type: "gesture", gesture: AI_VISUAL_ENTITY_RUNTIME_EVENTS.release },
    },
    {
      id: "ai-visual-entity.success",
      fromStateId: "recognizing",
      toStateId: "success",
      trigger: { type: "event", event: AI_VISUAL_ENTITY_RUNTIME_EVENTS.success },
    },
    {
      id: "ai-visual-entity.failure",
      fromStateId: "recognizing",
      toStateId: "failed",
      trigger: { type: "event", event: AI_VISUAL_ENTITY_RUNTIME_EVENTS.failure },
    },
    {
      id: "ai-visual-entity.cancel",
      fromStateId: "listening",
      toStateId: "cancelled",
      trigger: { type: "gesture", gesture: AI_VISUAL_ENTITY_RUNTIME_EVENTS.cancel },
    },
    {
      id: "ai-visual-entity.holding-cancel",
      fromStateId: "holding",
      toStateId: "cancelled",
      trigger: { type: "gesture", gesture: AI_VISUAL_ENTITY_RUNTIME_EVENTS.cancel },
    },
    {
      id: "ai-visual-entity.recognizing-cancel",
      fromStateId: "recognizing",
      toStateId: "cancelled",
      trigger: { type: "gesture", gesture: AI_VISUAL_ENTITY_RUNTIME_EVENTS.cancel },
    },
    {
      id: "ai-visual-entity.success-settle",
      fromStateId: "success",
      toStateId: "idle",
      trigger: { type: "timer", durationParameterKey: "successMs" },
    },
    {
      id: "ai-visual-entity.failure-settle",
      fromStateId: "failed",
      toStateId: "idle",
      trigger: { type: "timer", durationParameterKey: "errorMs" },
    },
    {
      id: "ai-visual-entity.cancel-settle",
      fromStateId: "cancelled",
      toStateId: "idle",
      trigger: { type: "timer", durationParameterKey: "cancelMs" },
    },
  ]);

export const AI_VISUAL_ENTITY_EFFECT_WORKFLOW: EffectWorkflowDefinition = Object.freeze({
  id: "ai-visual-entity",
  version: 1,
  lifecycleInitialState: "draft",
  runtimeInitialStateId: "idle",
  states: stateDefinitions,
  transitions: transitionDefinitions,
});
