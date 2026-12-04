import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
function walk(directory: string, prefix = "src"): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const absolute = join(directory, entry);
    const relative = `${prefix}/${entry}`;
    return statSync(absolute).isDirectory()
      ? walk(absolute, relative)
      : [relative];
  });
}

const sourceFiles = walk(join(root, "src"))
  .filter((file) => /\.(ts|tsx)$/.test(file))
  .filter((file) => !file.includes("/generated/"))
  .map((file) => file.replaceAll("\\", "/"))
  .sort();
const failures: string[] = [];

for (const file of sourceFiles) {
  const source = readFileSync(join(root, file), "utf8");
  if (
    /(?:from\s+|import\s*\(\s*|import\s+)["'](?:\.\.?\/)/.test(source)
  ) {
    failures.push(`${file}: relative local import; use a centralized alias`);
  }
  if (/\bas\s+any\b/.test(source)) {
    failures.push(`${file}: explicit any cast`);
  }
  if (source.includes("@ts-ignore")) {
    failures.push(`${file}: @ts-ignore is forbidden`);
  }
  if (file.startsWith("src/core/")) {
    const reverseImport =
      /from\s+["']@\/(app|features|plugins|engine|export|theme|color-pipeline|color-sources|caijuehub)\//.exec(
        source,
      );
    if (reverseImport) {
      failures.push(
        `${file}: core reverse dependency on ${reverseImport[1]}`,
      );
    }
  }
}

const shell = [
  readFileSync(join(root, "src/app/App.tsx"), "utf8"),
  readFileSync(join(root, "src/app/AppShell.tsx"), "utf8"),
  readFileSync(join(root, "src/app/useEffectWorkflowApp.ts"), "utf8"),
].join("\n");
if (/plugins\/(visualEntity|fixtures)\//.test(shell)) {
  failures.push("App/AppShell/hook imports a concrete plugin");
}
if (shell.includes("window.VOICE_PARAMS")) {
  failures.push("App/AppShell/hook retains the legacy parameter source");
}

const requiredZodBoundaries = [
  "src/plugins/composition.ts",
  "src/plugins/registry.ts",
  "src/core/effect-workflow/runtime.ts",
  "src/core/effect-workflow/project-profile.ts",
  "src/data/pantone-snapshot.ts",
  "src/plugins/ai-visual-entity/exporter.ts",
  "src/features/voice/ai-visual-entity-param-presets.ts",
  "src/features/devtools/components/color/ColorTemplateSection.tsx",
];
for (const file of requiredZodBoundaries) {
  const source = readFileSync(join(root, file), "utf8");
  if (!/(safeParse|parseBoundary|\.parse\()/.test(source)) {
    failures.push(`${file}: missing runtime boundary validation`);
  }
}

const workspaceView = readFileSync(
  join(root, "src/core/effect-workflow/workspace-view.ts"),
  "utf8",
);
if (
  !workspaceView.includes("root: WorkspaceSectionNode") ||
  !workspaceView.includes(
    "sectionsById: Readonly<Record<string, WorkspaceSectionNode>>",
  )
) {
  failures.push(
    "WorkspaceView must expose one root and a read-only sectionsById index",
  );
}

const requiredSplitComponents = [
  "src/app/preview/PreviewDeviceFrame.tsx",
  "src/features/devtools/components/WorkspaceSectionRenderers.tsx",
];
for (const file of requiredSplitComponents) {
  if (!sourceFiles.includes(file)) {
    failures.push(`${file}: required component split missing`);
  }
}

interface TsCompilerOptionsShape {
  paths?: Record<string, string[]>;
}

interface TsConfigShape {
  compilerOptions?: TsCompilerOptionsShape;
}

const tsconfig = JSON.parse(
  readFileSync(join(root, "tsconfig.json"), "utf8"),
) as TsConfigShape;
if (
  !tsconfig.compilerOptions?.paths?.["@/*"] ||
  !tsconfig.compilerOptions?.paths?.["@scripts/*"] ||
  !tsconfig.compilerOptions?.paths?.["@root/*"]
) {
  failures.push("tsconfig.json: @/ or @scripts/ alias missing");
}

const sharedAlias = readFileSync(join(root, "vite.shared.ts"), "utf8");
if (
  !sharedAlias.includes('find: "@"') ||
  !sharedAlias.includes('find: "@scripts"') ||
  !sharedAlias.includes('find: "@root"')
) {
  failures.push("vite.shared.ts: aliases are incomplete");
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(
  `Source architecture PASS: ${sourceFiles.length} source files, aliases centralized, boundaries validated.`,
);
