import assert from "node:assert/strict";

import { BUSINESS_MODEL_CONTRACTS } from "@/core/contracts/model-contract";
import { CORE_CONTROL_CONTRACTS } from "@/core/contracts/control-contract";
import { InMemoryAcceptedArtifactStore } from "@/core/effect-workflow/artifact";
import { PolicyResolver, StaticPolicyStore, StaticPresetStore } from "@/core/effect-workflow/policy";
import { buildWorkspaceViewFromSchema } from "@/core/effect-workflow/workspace-view";
import { ParameterRegistry, createBuiltinParameterCodecs } from "@/core/parameters/registry";
import { resolveParameters } from "@/core/parameters/resolver";
import { CaijuehubPolicyStore } from "@/caijuehub";
import { AI_VISUAL_ENTITY_PLUGIN_BUNDLE } from "@/plugins/ai-visual-entity/manifest";

assert.equal(BUSINESS_MODEL_CONTRACTS.length >= 4, true);
assert.equal(CORE_CONTROL_CONTRACTS.length >= 4, true);

const registry = new ParameterRegistry(createBuiltinParameterCodecs());
for (const parameter of AI_VISUAL_ENTITY_PLUGIN_BUNDLE.parameters) {
  registry.register(parameter);
}
const resolved = resolveParameters(registry, {
  stateId: "idle",
  stateOverlays: {},
  userOverrides: {},
});
assert.equal(resolved.ok, true);

const policy = new PolicyResolver(
  new CaijuehubPolicyStore(),
  new StaticPresetStore(AI_VISUAL_ENTITY_PLUGIN_BUNDLE.presets),
);
assert.equal(policy.resolve("ai-visual-entity.presets", 1).ok, true);

const artifactStore = new InMemoryAcceptedArtifactStore();
const artifact = await artifactStore.accept({
  expectedRevision: 0,
  artifact: {
    pluginId: "ai-visual-entity",
    pluginVersion: "1.0.0",
    workflowRevision: 0,
    parameterValues: resolved.ok ? resolved.values : {},
    theme: "dark",
    palette: { id: "verify" },
    background: "verify.svg",
    schemaVersion: 1,
    projectionFingerprint: "verify",
  },
});
assert.equal(artifact.ok, true);

const view = buildWorkspaceViewFromSchema({
  workspaceId: "verify",
  workflowInstanceId: "verify",
  pluginId: AI_VISUAL_ENTITY_PLUGIN_BUNDLE.manifest.id,
  pluginVersion: AI_VISUAL_ENTITY_PLUGIN_BUNDLE.manifest.version,
  viewSchemaVersion: 1,
  workflowRevision: 0,
  sections: AI_VISUAL_ENTITY_PLUGIN_BUNDLE.workspaceSections,
  actions: AI_VISUAL_ENTITY_PLUGIN_BUNDLE.workspaceActions,
  activeParameterValues: resolved.ok ? resolved.values : {},
  staleArtifactIds: [],
});
assert.equal(view.root.depth, 1);
assert.equal(Object.keys(view.sectionsById).length, 14);
assert.equal(view.actions.length, 2);

const fallbackPolicy = new StaticPolicyStore([]);
assert.deepEqual(
  new PolicyResolver(fallbackPolicy, new StaticPresetStore([])).resolve(
    "missing",
  ),
  { ok: false, code: "POLICY_NOT_FOUND" },
);

console.log("Six-facet contract PASS");
