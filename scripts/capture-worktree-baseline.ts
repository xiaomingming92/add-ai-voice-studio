import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

const outputDir = ".codex/evidence/add-ai-voice-visual-studio-effect-workflow-platform";
const targets = [
  "src/core",
  "src/plugins/ai-visual-entity",
  "src/features/devtools/components/DevPanel.tsx",
  "src/features/voice/components/VoiceStage.tsx",
  "src/engine/state.js",
  "src/engine/uniforms.js",
  "src/engine/renderer.js",
  "src/export/exporter.ts",
  "src/app/App.tsx",
  "src/app/AppShell.tsx",
  "src/app/useEffectWorkflowApp.ts",
];

function collectFiles(target: string): string[] {
  if (!existsSync(target)) {
    return [];
  }
  if (!statSync(target).isDirectory()) {
    return [target];
  }
  return readdirSync(target).flatMap((entry) =>
    collectFiles(join(target, entry)),
  );
}

mkdirSync(outputDir, { recursive: true });
const existing = [...new Set(targets.flatMap(collectFiles))].sort();
const patch = execFileSync(
  "git",
  ["diff", "--binary", "--", ...existing],
  { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 },
);
const patchPath = join(outputDir, "dirty-worktree-baseline-latest.patch");
writeFileSync(patchPath, patch);
const files = existing.map((path) => ({
  path,
  sha256: createHash("sha256").update(readFileSync(path)).digest("hex"),
  diffPatchPath: patchPath,
}));
writeFileSync(
  join(outputDir, "dirty-worktree-baseline-latest.json"),
  `${JSON.stringify({
    capturedAt: new Date().toISOString(),
    projectRoot: process.cwd(),
    patchSha256: createHash("sha256").update(patch).digest("hex"),
    files,
  }, null, 2)}\n`,
);

console.log(`Dirty worktree baseline PASS: ${files.length} tracked targets.`);
