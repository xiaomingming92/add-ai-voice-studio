import { readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { parse } from "smol-toml";
import { z } from "zod";

const governanceSchema = z.object({
  doc: z.string().min(1).optional(),
  section: z.string().min(1).optional(),
  key_point: z.string().min(1).optional(),
});
const caijueEntrySchema = z.object({
  id: z.string().min(1),
  rules: z.string().min(1).optional(),
  line_type: z.string().min(1).optional(),
  implementation: z.string().min(1),
  governance: z.array(governanceSchema).optional(),
});
const caijueIndexSchema = z.object({
  caijue: z.array(caijueEntrySchema).default([]),
});
const rulesSchema = z.record(z.string(), z.unknown());
type CaijueEntry = z.infer<typeof caijueEntrySchema>;

const projectRoot = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const hubDir = join(projectRoot, "src/caijuehub");
const index = caijueIndexSchema.parse(
  parse(await readFile(join(hubDir, "caijue.toml"), "utf8")),
);

const generatedStart = "// >>> CAIJUE GENERATED START >>>";
const generatedEnd = "// <<< CAIJUE GENERATED END <<<";
const userStart = "// >>> USER CODE >>>";
const userEnd = "// <<< USER CODE <<<";

function generatedBlock(rules: Record<string, unknown>, entry: CaijueEntry) {
  return [
    generatedStart,
    `// generated from src/caijuehub/${entry.rules ?? "unknown-rules.toml"}`,
    `export const VOICE_VISUAL_RULES = ${JSON.stringify(rules, null, 2)} as const`,
    generatedEnd,
  ].join("\n");
}

for (const entry of index.caijue ?? []) {
  if (entry.line_type !== "custom" || !entry.rules) {
    continue;
  }
  for (const governance of entry.governance ?? []) {
    if (!governance.doc || !governance.section || !governance.key_point) {
      throw new Error(`CAIJUE_GOVERNANCE_INCOMPLETE: ${entry.id}`);
    }
  }
  const implementationPath = entry.implementation.split("::")[0];
  if (!implementationPath) {
    throw new Error(`CAIJUE_IMPLEMENTATION_MISSING: ${entry.id}`);
  }
  const rules = rulesSchema.parse(
    parse(await readFile(join(hubDir, entry.rules), "utf8")),
  );
  const target = join(projectRoot, implementationPath);
  const current = await readFile(target, "utf8");
  const beforeUser = current.slice(0, current.indexOf(userStart));
  const userCode = current.slice(current.indexOf(userStart));
  if (!beforeUser || !userCode.includes(userEnd)) {
    throw new Error(`CAIJUE_USER_CODE_BOUNDARY_INVALID: ${entry.id}`);
  }
  const next = `${[
    "// CAIJUE GENERATED FILE — edit rules TOML, then run pnpm caijue:generate.",
    "",
    generatedBlock(rules, entry),
  ].join("\n")}\n\n${userCode}`;
  const temporary = `${target}.tmp`;
  await writeFile(temporary, next, "utf8");
  await rename(temporary, target);
  console.log(
    `Generated ${relative(projectRoot, target)} from ${relative(projectRoot, join(hubDir, entry.rules))}`,
  );
}
