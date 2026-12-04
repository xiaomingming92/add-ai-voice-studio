import { describe, expect, it } from "vitest";

import { compileRuntimeGraph } from "@/core/effect-workflow/compiler";
import {
  createRuntimeSnapshot,
  dispatchRuntimeCommand,
} from "@/core/effect-workflow/runtime";
import {
  ActionRendererRegistry,
  SectionRendererRegistry,
} from "@/core/effect-workflow/workspace-renderers";
import type { PreviewRuntime } from "@/core/effect-workflow/types";
import {
  ParameterRegistry,
  createBuiltinParameterCodecs,
} from "@/core/parameters/registry";
import type {
  ActiveEffectPluginAdapter,
  PluginBundle,
  PluginFactoryPort,
} from "@/plugins/contracts";
import { AI_VISUAL_ENTITY_PLUGIN_BUNDLE } from "@/plugins/ai-visual-entity/manifest";
import { PluginRegistry } from "@/plugins/registry";

const factory: PluginFactoryPort = {
  create(bundle): ActiveEffectPluginAdapter {
    const compiled = compileRuntimeGraph(
      bundle.manifest.id,
      bundle.manifest.version,
      bundle.workflow,
    );
    if (!compiled.ok) {
      throw new Error(compiled.code);
    }
    const snapshot = createRuntimeSnapshot(compiled.graph, 0, "test-run");
    const runtime: PreviewRuntime = {
      current: () => snapshot,
      dispatch: (command, context) =>
        dispatchRuntimeCommand({
          graph: compiled.graph,
          snapshot,
          command,
          context,
        }),
      project: () => ({ schemaId: "test.frame", data: null }),
    };
    return {
      manifest: bundle.manifest,
      runtime,
      renderer: {
        schemaId: "test.frame",
        render: () => undefined,
        attach: () => Promise.resolve(),
        detach: () => undefined,
        setBackground: () => undefined,
        setPressed: () => undefined,
        startAudio: () => Promise.resolve(),
        stopAudio: () => undefined,
        sampleAudio: () => ({ low: 0, mid: 0, high: 0 }),
      },
      interactions: {
        copyFor: (stateId) => ({
          title: stateId,
          hint: stateId,
          live: stateId,
        }),
        timings: () => ({
          holdMsParameterKey: "holdMs",
          recognizingMsParameterKey: "thinkingMs",
          successMsParameterKey: "successMs",
          failureMsParameterKey: "errorMs",
          cancelledMsParameterKey: "cancelMs",
        }),
        commandFor: (event) => ({ type: "dispatch", event }),
      },
      workspaceSectionRenderers: new SectionRendererRegistry(),
      workspaceActionRenderers: new ActionRendererRegistry(),
      exporters: new Map([
        [
          "web",
          {
            target: "web",
            export: () =>
              Promise.resolve({
                ok: true,
                receipt: { filename: "test.zip" },
              }),
          },
        ],
        [
          "flutter",
          {
            target: "flutter",
            export: () =>
              Promise.resolve({
                ok: true,
                receipt: { filename: "test.zip" },
              }),
          },
        ],
      ]),
    };
  },
};

function createParameterRegistry(): ParameterRegistry {
  const registry = new ParameterRegistry(createBuiltinParameterCodecs());
  for (const parameter of AI_VISUAL_ENTITY_PLUGIN_BUNDLE.parameters) {
    registry.register(parameter);
  }
  return registry;
}

describe("plugin registry", () => {
  it("registers and activates a complete bundle", () => {
    const registry = new PluginRegistry(createParameterRegistry());
    expect(registry.register(AI_VISUAL_ENTITY_PLUGIN_BUNDLE, factory)).toEqual({
      ok: true,
      pluginId: "ai-visual-entity",
      version: "1.0.0",
    });
    expect(registry.activate("ai-visual-entity", {}, 0)).toEqual({
      ok: true,
      pluginId: "ai-visual-entity",
      version: "1.0.0",
    });
    expect(registry.getActive()?.manifest.id).toBe("ai-visual-entity");
  });

  it("rejects an invalid parameter reference", () => {
    const registry = new PluginRegistry(createParameterRegistry());
    const invalid: PluginBundle = {
      ...AI_VISUAL_ENTITY_PLUGIN_BUNDLE,
      workspaceSections: [
        ...AI_VISUAL_ENTITY_PLUGIN_BUNDLE.workspaceSections,
        {
          ...AI_VISUAL_ENTITY_PLUGIN_BUNDLE.workspaceSections[0],
          id: "invalid",
          parameterKeys: ["missing"],
        },
      ],
    };

    expect(registry.register(invalid, factory)).toEqual({
      ok: false,
      code: "INVALID_WORKSPACE_REFERENCE",
    });
  });

  it("rejects a section hierarchy deeper than three projected levels", () => {
    const registry = new PluginRegistry(createParameterRegistry());
    const invalid: PluginBundle = {
      ...AI_VISUAL_ENTITY_PLUGIN_BUNDLE,
      workspaceSections: [
        ...AI_VISUAL_ENTITY_PLUGIN_BUNDLE.workspaceSections,
        {
          ...AI_VISUAL_ENTITY_PLUGIN_BUNDLE.workspaceSections[0],
          id: "depth-3",
          parentId: "appearance-motion-parameters",
        },
        {
          ...AI_VISUAL_ENTITY_PLUGIN_BUNDLE.workspaceSections[0],
          id: "depth-4",
          parentId: "depth-3",
        },
        {
          ...AI_VISUAL_ENTITY_PLUGIN_BUNDLE.workspaceSections[0],
          id: "depth-5",
          parentId: "depth-4",
        },
      ],
    };

    expect(registry.register(invalid, factory)).toEqual({
      ok: false,
      code: "INVALID_WORKSPACE_REFERENCE",
    });
  });

  it("keeps the previous adapter when activation fails", () => {
    const registry = new PluginRegistry(createParameterRegistry());
    registry.register(AI_VISUAL_ENTITY_PLUGIN_BUNDLE, factory);
    registry.activate("ai-visual-entity", {}, 0);

    expect(registry.activate("missing", {}, 0)).toEqual({
      ok: false,
      code: "PLUGIN_NOT_FOUND",
    });
    expect(registry.getActive()?.manifest.id).toBe("ai-visual-entity");
  });
});
