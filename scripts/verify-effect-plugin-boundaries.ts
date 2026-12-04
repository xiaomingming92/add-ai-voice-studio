import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function read(path: string) {
  return readFileSync(path, "utf8");
}

const businessWorkflow = [
  "definition.ts",
  "projection.ts",
  "readback.ts",
  "runtime.ts",
  "types.ts",
]
  .map((file) => read(`src/core/business-workflow/${file}`))
  .join("\n");
assert.equal(/plugins\/visualEntity|glass|voice/i.test(businessWorkflow), false);

const appHook = read("src/app/useEffectWorkflowApp.ts");
assert.equal(appHook.includes("plugins/visualEntity/"), false);
const appShell = [
  read("src/app/App.tsx"),
  read("src/app/AppShell.tsx"),
].join("\n");
assert.equal(appShell.includes("plugins/visualEntity/"), false);
assert.equal(appHook.includes("window.VOICE_PARAMS"), false);
assert.equal(appHook.includes("window.VOICE_PARAM_GROUPS"), false);
assert.equal(appShell.includes("window.VOICE_PARAMS"), false);

const composition = [
  read("src/plugins/composition.ts"),
  read("src/main.tsx"),
].join("\n");
assert.equal(composition.includes("createStudioComposition"), true);
assert.equal(composition.includes("CaijuehubPolicyStore"), true);
assert.equal(composition.includes("parseEffectProjectProfile"), true);

const rendererRuntime = [
  read("src/engine/renderer.js"),
  read("src/engine/uniforms.js"),
  read("src/engine/state.js"),
  read("src/export/web-runtime.js"),
  read("src/theme/theme-bridge.ts"),
].join("\n");
assert.equal(rendererRuntime.includes("window.VOICE_PARAMS"), false);
assert.equal(rendererRuntime.includes("window.VOICE_PARAM_GROUPS"), false);
assert.equal(rendererRuntime.includes("window.VOICE_CURRENT_PALETTE"), false);
assert.equal(rendererRuntime.includes("window.VOICE_THEME_VALUE"), false);
const config = read("src/engine/config.js");
assert.equal(config.includes("window.VOICE_PARAMS"), false);
assert.equal(
  config.match(/window\.VOICE_CURRENT_PALETTE\s*=/g)?.length,
  1,
);

const reset = read("src/features/devtools/parameter-reset.ts");
assert.equal(reset.includes("${GROUP_SCOPE_PREFIX}${group.title}"), false);

const presets = read("src/features/voice/ai-visual-entity-param-presets.ts");
assert.equal(presets.includes("onApplyParamPatch"), false);
assert.equal(presets.includes("preset.patch"), false);

const dependencies = read("package.json");
assert.equal(dependencies.includes('"smol-toml"'), true);

console.log("Effect plugin boundaries PASS");
