import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

const root = process.cwd();
const shaderRoot = join(root, "src/engine/shaders");
const prototypeRuntimeRoot = join(shaderRoot, "prototype-runtime");
const generatedRoot = join(shaderRoot, "generated");
const passNames = [
  "background",
  "wave",
  "dots",
  "compose",
  "glass",
] as const;
const includePattern = /^\s*\/\/ @include\s+(.+?)\s*$/gm;
const checkOnly = process.argv.includes("--check");

function resolveIncludes(source: string, sourcePath: string): string {
  return source.replace(includePattern, (_, includePath: string) => {
    const target = join(dirname(sourcePath), includePath);
    const included = readFileSync(target, "utf8").trim();
    return resolveIncludes(included, target);
  });
}

function buildShader(sourcePath: string): string {
  return `${resolveIncludes(readFileSync(sourcePath, "utf8"), sourcePath).trim()}\n`;
}

function writeGenerated(path: string, source: string) {
  mkdirSync(dirname(path), { recursive: true });
  if (checkOnly) {
    let current: string;
    try {
      current = readFileSync(path, "utf8");
    } catch {
      throw new Error(`generated shader is missing: ${relative(root, path)}`);
    }
    if (current !== source) {
      throw new Error(
        `generated shader is stale: ${relative(root, path)}; run pnpm shader:generate`,
      );
    }
    return;
  }
  writeFileSync(path, source);
  console.log(`shader generated: ${relative(root, path)}`);
}

for (const name of passNames) {
  const sourcePath = join(prototypeRuntimeRoot, `${name}.frag.glsl`);
  writeGenerated(
    join(generatedRoot, `${name}.frag.glsl`),
    buildShader(sourcePath),
  );
}

writeGenerated(
  join(root, "flutter-export/shaders/add_ai_voice_visual.frag"),
  buildShader(join(shaderRoot, "flutter/add_ai_voice_visual.frag")),
);

if (checkOnly) {
  console.log("Shader generation check passed.");
}
