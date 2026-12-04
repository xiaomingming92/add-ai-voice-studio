import type { ReactNode } from "react";

import type {
  WorkspaceActionView,
  WorkspaceSectionView,
  WorkspaceView,
} from "@/core/effect-workflow/workspace-view";

export interface WorkspaceSectionRenderer {
  readonly rendererKey: string;
  render(view: WorkspaceView, section: WorkspaceSectionView): ReactNode;
}

export interface WorkspaceActionRenderer {
  readonly rendererKey: string;
  render(view: WorkspaceView, action: WorkspaceActionView): ReactNode;
}

export class SectionRendererRegistry {
  private readonly renderers = new Map<string, WorkspaceSectionRenderer>();

  register(renderer: WorkspaceSectionRenderer): void {
    if (this.renderers.has(renderer.rendererKey)) {
      throw new Error(`Duplicate section renderer: ${renderer.rendererKey}`);
    }
    this.renderers.set(renderer.rendererKey, renderer);
  }

  get(rendererKey: string): WorkspaceSectionRenderer | null {
    return this.renderers.get(rendererKey) ?? null;
  }
}

export class ActionRendererRegistry {
  private readonly renderers = new Map<string, WorkspaceActionRenderer>();

  register(renderer: WorkspaceActionRenderer): void {
    if (this.renderers.has(renderer.rendererKey)) {
      throw new Error(`Duplicate action renderer: ${renderer.rendererKey}`);
    }
    this.renderers.set(renderer.rendererKey, renderer);
  }

  get(rendererKey: string): WorkspaceActionRenderer | null {
    return this.renderers.get(rendererKey) ?? null;
  }
}
