import type {
  ActiveEffectPluginAdapter,
  PluginBundle,
  PluginFactoryPort,
  PluginRuntimeContext,
} from "@/plugins/contracts";
import type {
  CompiledRuntimeGraph,
  EffectRuntimeSnapshot,
  PreviewAudioBands,
  PreviewSurfacePort,
  PreviewRuntime,
  RenderFrame,
  RuntimeDispatchContext,
} from "@/core/effect-workflow/types";
import { compileRuntimeGraph } from "@/core/effect-workflow/compiler";
import {
  createRuntimeSnapshot,
  dispatchRuntimeCommand,
} from "@/core/effect-workflow/runtime";
import {
  updateCompatibilityParameters,
} from "@/engine/compat";
import type {
  Nullable,
  RenderChannels,
  VoiceMode,
  AiVisualEntityAudioMeterApi,
  AiVisualEntityMotionControls,
  AiVisualEntityRendererApi,
  AiVisualEntityStateApi,
} from "@/app/types";
import { loadValidatedVoiceVisualPolicy } from "@/caijuehub";
import { AI_VISUAL_ENTITY_INTERACTION_PORT } from "@/plugins/ai-visual-entity/interactions";
import { createAiVisualEntityExporters } from "@/plugins/ai-visual-entity/exporter";
import {
  ActionRendererRegistry,
  SectionRendererRegistry,
} from "@/core/effect-workflow/workspace-renderers";

interface AiVisualEntityRenderFrameData {
  stateId: string;
  parameters: Readonly<Record<string, number>>;
}

const EMPTY_AUDIO: PreviewAudioBands = Object.freeze({
  low: 0,
  mid: 0,
  high: 0,
});
const FRAME_INTERVAL_MS = 1000 / 60;

function isAiVisualEntityState(value: string): value is VoiceMode {
  return (
    value === "idle" ||
    value === "holding" ||
    value === "listening" ||
    value === "recognizing" ||
    value === "success" ||
    value === "failed" ||
    value === "cancelled"
  );
}

function numericParameters(
  snapshot: EffectRuntimeSnapshot,
): Readonly<Record<string, number>> {
  return Object.fromEntries(
    Object.entries(snapshot.parameters).flatMap(([key, value]) =>
      typeof value.value === "number" ? [[key, value.value]] : [],
    ),
  );
}

function motionControls(
  parameters: Readonly<Record<string, number>>,
): AiVisualEntityMotionControls {
  return {
    audioGain: parameters.audioGain,
    contourSpeed: parameters.contourSpeed,
    contourAudioBoost: parameters.contourAudioBoost,
  };
}

class AiVisualEntityWebglPreviewSurface
  implements PreviewSurfacePort<AiVisualEntityRenderFrameData>
{
  readonly schemaId = "ai-visual-entity.webgl/v1";
  private renderer: Nullable<AiVisualEntityRendererApi> = null;
  private machine: Nullable<AiVisualEntityStateApi> = null;
  private meter: Nullable<AiVisualEntityAudioMeterApi> = null;
  private frameId = 0;
  private lastFrame = 0;
  private lastRenderAt = 0;
  private startedAt = 0;
  private attached = false;
  private desiredState: VoiceMode = "idle";
  private backgroundUrl: string | null = null;
  private motionControls: AiVisualEntityMotionControls = {};

  async attach(canvas: HTMLCanvasElement): Promise<void> {
    this.detach();
    const renderer = new window.AiVisualEntityRenderer(canvas);
    const machine = new window.AiVisualEntityState({
      animationPolicy: loadValidatedVoiceVisualPolicy().animation,
      ...this.motionControls,
    });
    const meter = new window.AiVisualEntityAudioMeter();
    this.renderer = renderer;
    this.machine = machine;
    this.meter = meter;
    this.attached = true;
    canvas.dataset.rendererState = "initializing";
    await renderer.init();
    if (!this.attached) {
      return;
    }
    canvas.dataset.rendererState = "ready";
    if (this.backgroundUrl) {
      renderer.setBackground(this.backgroundUrl);
    }
    machine.force(this.desiredState);
    this.lastFrame = performance.now();
    this.lastRenderAt = 0;
    this.startedAt = performance.now();
    const frame = (now: number) => {
      if (!this.attached || !this.renderer || !this.machine) {
        return;
      }
      this.frameId = requestAnimationFrame(frame);
      if (now - this.lastRenderAt < FRAME_INTERVAL_MS) {
        return;
      }
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;
      this.lastRenderAt = now;
      const audio = this.meter?.sample() ?? EMPTY_AUDIO;
      this.machine.configure(this.motionControls);
      const channels: RenderChannels = this.machine.step(dt, audio);
      channels.audio = audio;
      this.renderer.setFrame(channels, (now - this.startedAt) / 1000);
      this.renderer.render();
    };
    this.frameId = requestAnimationFrame(frame);
  }

  detach(): void {
    this.attached = false;
    cancelAnimationFrame(this.frameId);
    this.meter?.stop();
    this.renderer = null;
    this.machine = null;
    this.meter = null;
  }

  render(frame: RenderFrame<AiVisualEntityRenderFrameData>): void {
    if (frame.schemaId !== this.schemaId) {
      throw new Error("UNKNOWN_RENDER_FRAME");
    }
    updateCompatibilityParameters(frame.data.parameters);
    this.motionControls = motionControls(frame.data.parameters);
    this.machine?.configure(this.motionControls);
    if (isAiVisualEntityState(frame.data.stateId)) {
      this.desiredState = frame.data.stateId;
      this.machine?.force(this.desiredState);
    }
  }

  setBackground(url: string): void {
    this.backgroundUrl = url;
    this.renderer?.setBackground(url);
  }

  setPressed(pressed: boolean): void {
    this.machine?.setPressed(pressed);
  }

  async startAudio(): Promise<void> {
    await this.meter?.start();
  }

  stopAudio(): void {
    this.meter?.stop();
  }

  sampleAudio(): PreviewAudioBands {
    return this.meter?.sample() ?? EMPTY_AUDIO;
  }
}

export class AiVisualEntityPreviewRuntime
  implements PreviewRuntime<AiVisualEntityRenderFrameData>
{
  private snapshot: EffectRuntimeSnapshot;
  private readonly compiled: CompiledRuntimeGraph;

  constructor(
    private readonly bundle: PluginBundle,
    context: RuntimeDispatchContext["parameters"],
    workflowRevision: number,
  ) {
    const compiled = compileRuntimeGraph(
      bundle.manifest.id,
      bundle.manifest.version,
      bundle.workflow,
    );
    if (!compiled.ok) {
      throw new Error(compiled.code);
    }
    this.compiled = compiled.graph;
    const initial = createRuntimeSnapshot(
      compiled.graph,
      workflowRevision,
      `${bundle.manifest.id}-${bundle.manifest.version}`,
    );
    this.snapshot = {
      ...initial,
      parameters: Object.freeze({ ...context }),
    };
  }

  current(): EffectRuntimeSnapshot {
    return this.snapshot;
  }

  dispatch(
    command: Parameters<ActiveEffectPluginAdapter["runtime"]["dispatch"]>[0],
    context: RuntimeDispatchContext,
  ): EffectRuntimeSnapshot {
    this.snapshot = dispatchRuntimeCommand({
      graph: this.compiled,
      snapshot: this.snapshot,
      command,
      context,
    });
    return this.snapshot;
  }

  project(snapshot: EffectRuntimeSnapshot): RenderFrame<AiVisualEntityRenderFrameData> {
    return {
      schemaId: "ai-visual-entity.webgl/v1",
      data: {
        stateId: snapshot.stateId,
        parameters: numericParameters(snapshot),
      },
    };
  }
}

export function assembleAiVisualEntityPluginAdapter(
  bundle: PluginBundle,
  context: PluginRuntimeContext,
): ActiveEffectPluginAdapter {
  return {
    manifest: bundle.manifest,
    runtime: new AiVisualEntityPreviewRuntime(
      bundle,
      context.parameters,
      context.workflowRevision,
    ),
    renderer: new AiVisualEntityWebglPreviewSurface(),
    interactions: AI_VISUAL_ENTITY_INTERACTION_PORT,
    workspaceSectionRenderers: new SectionRendererRegistry(),
    workspaceActionRenderers: new ActionRendererRegistry(),
    exporters: createAiVisualEntityExporters(bundle.exports),
  };
}

export const AI_VISUAL_ENTITY_PLUGIN_ASSEMBLER: PluginFactoryPort = {
  create: assembleAiVisualEntityPluginAdapter,
};
