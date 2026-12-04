import type {
  EffectRuntimeSnapshot,
  RenderFrame,
} from "@/core/effect-workflow/types";

export interface RenderFrameProjector<TData = unknown> {
  readonly schemaId: string;
  project(snapshot: EffectRuntimeSnapshot): TData;
}

export function projectRenderFrame<TData>(
  snapshot: EffectRuntimeSnapshot,
  projector: RenderFrameProjector<TData>,
): RenderFrame<TData> {
  return {
    schemaId: projector.schemaId,
    data: projector.project(snapshot),
  };
}
