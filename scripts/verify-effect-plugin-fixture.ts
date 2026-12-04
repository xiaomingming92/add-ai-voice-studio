import assert from "node:assert/strict";

import {
  ParameterRegistry,
  createBuiltinParameterCodecs,
} from "@/core/parameters/registry";
import { FIXTURE_PLUGIN_BUNDLE, FIXTURE_PLUGIN_FACTORY } from "@/plugins/fixtures/multi-effect/manifest";
import {
  GRADIENT_PARAMETER_CODEC,
  MATRIX_PARAMETER_CODEC,
} from "@/plugins/fixtures/multi-effect/parameters";
import { PluginRegistry } from "@/plugins/registry";

const parameters = new ParameterRegistry(createBuiltinParameterCodecs());
parameters.registerKind(MATRIX_PARAMETER_CODEC);
parameters.registerKind(GRADIENT_PARAMETER_CODEC);
for (const parameter of FIXTURE_PLUGIN_BUNDLE.parameters) {
  parameters.register(parameter);
}

const plugins = new PluginRegistry(parameters);
assert.deepEqual(
  plugins.register(FIXTURE_PLUGIN_BUNDLE, FIXTURE_PLUGIN_FACTORY),
  {
    ok: true,
    pluginId: "fixture-multi-effect",
    version: "1.0.0",
  },
);
assert.equal(FIXTURE_PLUGIN_BUNDLE.workflow.states.length, 7);
const fixtureTimeline = FIXTURE_PLUGIN_BUNDLE.workspaceSections.find(
  (section) => section.id === "matrix-timeline",
);
assert.ok(fixtureTimeline);
assert.deepEqual(
  fixtureTimeline.stateIds,
  FIXTURE_PLUGIN_BUNDLE.workflow.states.map((state) => state.id),
);
assert.equal(
  fixtureTimeline.rendererKey,
  "fixture-timeline",
);
assert.equal(parameters.listKinds().includes("matrix"), true);
assert.equal(parameters.listKinds().includes("gradient"), true);

console.log("Fixture plugin contract PASS: 7 states, new kinds, custom section.");
