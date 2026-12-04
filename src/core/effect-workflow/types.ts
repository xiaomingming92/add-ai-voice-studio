import type { ArtifactRevision, WorkflowRevision } from "@/core/business-workflow/types";
import type { ParameterValue } from "@/core/parameters/types";

export type EffectLifecycleStatus =
  | "draft"
  | "configured"
  | "previewing"
  | "reviewed"
  | "published"
  | "stale";

export interface EffectStateDefinition {
  id: string;
  titleKey: string;
  parameterOverlay: Readonly<Record<string, ParameterValue>>;
  visualKey?: string;
}

export type EffectRuntimeTrigger =
  | { type: "event"; event: string }
  | { type: "gesture"; gesture: string }
  | { type: "timer"; durationParameterKey: string }
  | { type: "command"; command: string };

export interface EffectTransitionDefinition {
  id: string;
  fromStateId: string;
  toStateId: string;
  trigger: EffectRuntimeTrigger;
}

export interface EffectWorkflowDefinition {
  id: string;
  version: number;
  lifecycleInitialState: EffectLifecycleStatus;
  runtimeInitialStateId: string;
  states: readonly EffectStateDefinition[];
  transitions: readonly EffectTransitionDefinition[];
}

export type RuntimeCommand =
  | { type: "activate"; stateId: string }
  | { type: "dispatch"; event: string }
  | { type: "force-state"; stateId: string }
  | { type: "reset" };

export interface EffectRuntimeSnapshot {
  pluginId: string;
  pluginVersion: string;
  stateId: string;
  parameters: Readonly<Record<string, ParameterValue>>;
  workflowRevision: WorkflowRevision;
  runtimeRunId: string;
  runtimeSequence: number;
  error?: EffectRuntimeError;
}

export interface EffectRuntimeError {
  code: string;
  message: string;
}

export interface EffectPresetArtifact<TPalette = unknown> {
  pluginId: string;
  pluginVersion: string;
  workflowRevision: WorkflowRevision;
  parameterValues: Readonly<Record<string, ParameterValue>>;
  theme: string;
  palette: TPalette;
  background: string;
  schemaVersion: number;
  projectionFingerprint: string;
}

export type AcceptedArtifactRevision<TPalette = unknown> =
  ArtifactRevision<EffectPresetArtifact<TPalette>>;

export interface CompiledRuntimeGraph {
  pluginId: string;
  pluginVersion: string;
  initialStateId: string;
  states: ReadonlyMap<string, EffectStateDefinition>;
  transitions: readonly EffectTransitionDefinition[];
}

export interface RenderFrame<TData = unknown> {
  schemaId: string;
  data: TData;
}

export interface PreviewRendererPort<TData = unknown> {
  readonly schemaId: string;
  render(frame: RenderFrame<TData>): void;
}

export interface PreviewAudioBands {
  low: number;
  mid: number;
  high: number;
}

export interface PreviewSurfacePort<TData = unknown>
  extends PreviewRendererPort<TData> {
  attach(canvas: HTMLCanvasElement): Promise<void>;
  detach(): void;
  setBackground(url: string): void;
  setPressed(pressed: boolean): void;
  startAudio(): Promise<void>;
  stopAudio(): void;
  sampleAudio(): PreviewAudioBands;
}

export interface RuntimeDispatchContext {
  parameters: Readonly<Record<string, ParameterValue>>;
  audio: Readonly<PreviewAudioBands>;
  elapsedMs: number;
}

export interface PreviewRuntime<TData = unknown> {
  current(): EffectRuntimeSnapshot;
  dispatch(
    command: RuntimeCommand,
    context: RuntimeDispatchContext,
  ): EffectRuntimeSnapshot;
  project(snapshot: EffectRuntimeSnapshot): RenderFrame<TData>;
}
