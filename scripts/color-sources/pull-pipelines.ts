import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";
import { z } from "zod";

import {
  createDraft,
  paletteDraftInputSchema,
  paletteDraftResponseSchema,
  paletteScopeSchema,
} from "@/color-pipeline/contracts.ts";

const pipelineSchema = z.object({
  name: z.string().min(1).max(80),
  sourceId: z.enum(["pantone", "adobe", "ral", "css", "brand", "custom"]),
  scope: paletteScopeSchema,
  command: z.array(z.string().min(1)).min(1),
  cwd: z.string().default("."),
  timeoutMs: z.number().int().positive().max(600_000).default(120_000),
});

const manifestSchema = z.object({
  contractVersion: z.literal(1),
  pipelines: z.array(pipelineSchema).min(1),
});

const { values } = parseArgs({
  options: {
    manifest: { type: "string" },
    pipeline: { type: "string" },
  },
});

if (!values.manifest) {
  console.error(
    "Usage: pnpm color:pull --manifest <color-sources.json> [--pipeline <name>]",
  );
  process.exit(1);
}

function interpolate(value: string, pipeline: z.infer<typeof pipelineSchema>) {
  return value
    .replaceAll("{companyId}", pipeline.scope.companyId)
    .replaceAll("{projectId}", pipeline.scope.projectId)
    .replaceAll("{sourceId}", pipeline.sourceId);
}

function runCommand(
  pipeline: z.infer<typeof pipelineSchema>,
): Promise<string> {
  return new Promise((resolveOutput, reject) => {
    const [program, ...args] = pipeline.command.map((value) =>
      interpolate(value, pipeline),
    );
    const child = spawn(program, args, {
      cwd: resolve(pipeline.cwd),
      env: process.env,
      shell: false,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    let exceededLimit = false;
    const limit = 4 * 1024 * 1024;
    const timer = setTimeout(() => child.kill("SIGTERM"), pipeline.timeoutMs);

    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString("utf8");
      if (stdout.length > limit) {
        exceededLimit = true;
        child.kill("SIGTERM");
      }
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString("utf8");
    });
    child.on("error", reject);
    child.on("close", (code) => {
      clearTimeout(timer);
      if (exceededLimit) {
        reject(new Error(`${pipeline.name}: output exceeded 4 MiB`));
      } else if (code !== 0) {
        reject(
          new Error(
            `${pipeline.name}: command exited with ${code}\n${stderr.slice(-1200)}`,
          ),
        );
      } else {
        resolveOutput(stdout);
      }
    });
  });
}

function parseTemplates(raw: unknown) {
  const single = paletteDraftInputSchema.safeParse(raw);
  if (single.success) {
    return [single.data];
  }
  const multiple = paletteDraftResponseSchema.safeParse(raw);
  if (multiple.success) {
    return multiple.data.templates;
  }
  const issues = [...single.error.issues, ...multiple.error.issues]
    .slice(0, 8)
    .map((issue) => `${issue.path.join(".") || "<root>"}: ${issue.message}`);
  throw new Error(`Draft contract validation failed:\n${issues.join("\n")}`);
}

try {
  const manifest = manifestSchema.parse(
    JSON.parse(await readFile(resolve(values.manifest), "utf8")),
  );
  const selected = values.pipeline
    ? manifest.pipelines.filter((pipeline) => pipeline.name === values.pipeline)
    : manifest.pipelines;
  if (selected.length === 0) {
    throw new Error(`Pipeline "${values.pipeline}" was not found`);
  }

  let written = 0;
  for (const pipeline of selected) {
    const templates = parseTemplates(
      JSON.parse(await runCommand(pipeline)),
    );
    for (const template of templates) {
      const draft = createDraft({ ...template, scope: pipeline.scope });
      const output = resolve(
        `palette-drafts/${draft.scope.companyId}/${draft.scope.projectId}/${draft.sourceId}-${draft.year}-${draft.draftId}.draft.json`,
      );
      await mkdir(dirname(output), { recursive: true });
      await writeFile(output, `${JSON.stringify(draft, null, 2)}\n`, "utf8");
      written += 1;
      console.log(`${pipeline.name}: ${output}`);
    }
  }
  console.log(`Generated ${written} draft file(s). Review before publishing.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
