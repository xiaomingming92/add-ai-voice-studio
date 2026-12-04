import { createElement } from "react";

import type {
  ActiveEffectPluginAdapter,
  PluginBundle,
  PluginFactoryPort,
} from "@/plugins/contracts";
import { compileRuntimeGraph } from "@/core/effect-workflow/compiler";
import {
  createRuntimeSnapshot,
  dispatchRuntimeCommand,
} from "@/core/effect-workflow/runtime";
import {
  ActionRendererRegistry,
  SectionRendererRegistry,
} from "@/core/effect-workflow/workspace-renderers";
import type {
  EffectWorkflowDefinition,
  PreviewRuntime,
} from "@/core/effect-workflow/types";
import { MULTI_EFFECT_PARAMETERS } from "@/plugins/fixtures/multi-effect/parameters";

export type FixtureRuntimeStateId =
  | "idle"
  | "arming"
  | "scanning"
  | "resolving"
  | "speaking"
  | "settling"
  | "error";

export interface FixtureRenderFrame {
  stateId: string;
  glow: number;
}

const fixtureWorkflow: EffectWorkflowDefinition = {
  id: "fixture-multi-effect",
  version: 1,
  lifecycleInitialState: "draft",
  runtimeInitialStateId: "idle",
  states: [
    "idle",
    "arming",
    "scanning",
    "resolving",
    "speaking",
    "settling",
    "error",
  ].map((id) => ({
    id,
    titleKey: `fixture.state.${id}`,
    parameterOverlay: {},
    visualKey: `fixture.${id}`,
  })),
  transitions: [
      {
        id: "arm",
        fromStateId: "idle",
        toStateId: "arming",
        trigger: { type: "event", event: "arm" },
      },
      {
        id: "scan",
        fromStateId: "arming",
        toStateId: "scanning",
        trigger: { type: "event", event: "scan" },
      },
      {
        id: "resolve",
        fromStateId: "scanning",
        toStateId: "resolving",
        trigger: { type: "event", event: "resolve" },
      },
      {
        id: "speak",
        fromStateId: "resolving",
        toStateId: "speaking",
        trigger: { type: "event", event: "speak" },
      },
      {
        id: "settle",
        fromStateId: "speaking",
        toStateId: "settling",
        trigger: { type: "event", event: "settle" },
      },
      {
        id: "finish",
        fromStateId: "settling",
        toStateId: "idle",
        trigger: { type: "event", event: "finish" },
      },
      {
        id: "fail",
        fromStateId: "scanning",
        toStateId: "error",
        trigger: { type: "event", event: "fail" },
      },
  ],
};

export const FIXTURE_PLUGIN_BUNDLE: PluginBundle = Object.freeze({
  manifest: {
    id: "fixture-multi-effect",
    version: "1.0.0",
    labelKey: "fixture.title",
    schemaVersion: 1,
  },
  workflow: fixtureWorkflow,
  parameters: MULTI_EFFECT_PARAMETERS,
  parameterGroups: [
    {
      id: "matrix",
      titleKey: "fixture.group.matrix",
      order: 0,
      parameterKeys: MULTI_EFFECT_PARAMETERS.map((parameter) => parameter.key),
    },
  ],
  projections: MULTI_EFFECT_PARAMETERS.map((parameter) => ({
    parameterKey: parameter.key,
    target: { kind: "react-prop" as const, key: parameter.key },
  })),
  workspaceSections: [
    {
      id: "fixture-visual-model",
      titleKey: "fixture.section.model",
      order: 0,
      kind: "section-group",
      rendererKey: "section-group",
      dataSchemaId: "fixture-model/v1",
      parameterKeys: [],
      stateIds: [],
      actionIds: [],
      presetIds: [],
    },
    {
      id: "matrix-timeline",
      titleKey: "fixture.section.timeline",
      order: 0,
      parentId: "fixture-visual-model",
      kind: "fixture-timeline",
      rendererKey: "fixture-timeline",
      dataSchemaId: "fixture-timeline/v1",
      parameterKeys: ["matrixDensity", "gradientStops"],
      stateIds: [
        "idle",
        "arming",
        "scanning",
        "resolving",
        "speaking",
        "settling",
        "error",
      ],
      actionIds: ["fixture-advance"],
      presetIds: [],
    },
    {
      id: "matrix-parameters",
      titleKey: "fixture.group.matrix",
      order: 1,
      parentId: "fixture-visual-model",
      kind: "parameter-group",
      rendererKey: "parameter-group",
      dataSchemaId: "fixture.parameters/v1",
      parameterKeys: ["matrixDensity", "gradientStops"],
      stateIds: [],
      actionIds: [],
      presetIds: [],
    },
  ],
  workspaceActions: [
    {
      id: "fixture-advance",
      titleKey: "fixture.action.advance",
      commandType: "dispatch",
      payloadSchemaId: "fixture.event/v1",
    },
  ],
  policies: [],
  presets: [],
  runtimeFactoryKey: "fixture.runtime",
  rendererKey: "fixture.renderer",
  exports: [{ target: "web" as const, exporterKey: "fixture.export.web" }],
});

export const FIXTURE_PLUGIN_FACTORY: PluginFactoryPort = {
  create(bundle): ActiveEffectPluginAdapter {
    const compiled = compileRuntimeGraph(
      bundle.manifest.id,
      bundle.manifest.version,
      bundle.workflow,
    );
    if (!compiled.ok) {
      throw new Error(compiled.code);
    }
    const initial = createRuntimeSnapshot(compiled.graph, 0, "fixture-run");
    let snapshot = initial;
    const runtime: PreviewRuntime<FixtureRenderFrame> = {
      current() {
        return snapshot;
      },
      dispatch(command, context) {
        snapshot = dispatchRuntimeCommand({
          graph: compiled.graph,
          snapshot,
          command,
          context,
        });
        return snapshot;
      },
      project(current) {
        return {
          schemaId: "fixture.frame/v1",
          data: {
            stateId: current.stateId,
            glow: Math.min(1, Object.keys(current.parameters).length / 10),
          },
        };
      },
    };
    const sectionRenderers = new SectionRendererRegistry();
    sectionRenderers.register({
      rendererKey: "fixture-timeline",
      render: (_view, section) =>
        createElement(
          "p",
          { className: "fixture-timeline-renderer" },
          `Fixture renderer · ${section.stateIds.length} states`,
        ),
    });
    return {
      manifest: bundle.manifest,
      runtime,
      renderer: {
        schemaId: "fixture.frame/v1",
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
          hint: `Fixture state ${stateId}`,
          live: `Fixture state ${stateId}`,
        }),
        timings: () => ({
          holdMsParameterKey: "holdMs",
          recognizingMsParameterKey: "thinkingMs",
          successMsParameterKey: "successMs",
          failureMsParameterKey: "errorMs",
          cancelledMsParameterKey: "cancelMs",
        }),
        commandFor: (event) => ({
          type: "dispatch",
          event:
            event === "pointer-down"
              ? "arm"
              : event === "hold-threshold"
                ? "scan"
                : event === "release"
                  ? "resolve"
                  : event === "success"
                    ? "speak"
                    : event === "failure"
                      ? "fail"
                      : event === "settle"
                        ? "finish"
                        : "cancel",
        }),
      },
      workspaceSectionRenderers: sectionRenderers,
      workspaceActionRenderers: new ActionRendererRegistry(),
      exporters: new Map([
        [
          "web",
          {
            target: "web",
            export: () =>
              Promise.resolve({
                ok: true,
                receipt: { filename: "fixture-effect.zip" },
              }),
          },
        ],
      ]),
    };
  },
};
