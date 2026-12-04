import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";

import {
  createDraft,
  paletteDraftInputSchema,
} from "@/color-pipeline/contracts.ts";

const { values } = parseArgs({
  options: {
    url: { type: "string" },
    input: { type: "string" },
    output: { type: "string" },
    company: { type: "string" },
    project: { type: "string" },
  },
});

if (!values.url && !values.input) {
  console.error(
    "Usage: pnpm color:draft --url <endpoint> --company <id> --project <id>",
  );
  console.error(
    "   or: pnpm color:draft --input <raw.json> [--output <draft.json>]",
  );
  process.exit(1);
}

async function loadRawInput() {
  if (values.input) {
    return readRaw(JSON.parse(await readFile(resolve(values.input), "utf8")));
  }

  const headers: Record<string, string> = {
    accept: "application/json",
  };
  if (process.env.COLOR_SOURCE_TOKEN) {
    headers.authorization = `Bearer ${process.env.COLOR_SOURCE_TOKEN}`;
  }
  const response = await fetch(values.url!, { headers });
  if (!response.ok) {
    throw new Error(`Color source request failed: HTTP ${response.status}`);
  }
  return readRaw(await response.json());
}

function readRaw(input: unknown) {
  if (!values.company && !values.project) {
    return input;
  }
  if (!values.company || !values.project) {
    throw new Error("--company and --project must be provided together");
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return input;
  }
  return {
    ...input,
    scope: {
      companyId: values.company,
      projectId: values.project,
    },
  };
}

try {
  const raw = await loadRawInput();
  const parsed = paletteDraftInputSchema.safeParse(raw);
  if (!parsed.success) {
    console.error("Draft contract validation failed:");
    for (const issue of parsed.error.issues) {
      console.error(`- ${issue.path.join(".") || "<root>"}: ${issue.message}`);
    }
    process.exit(1);
  }

  const draft = createDraft(parsed.data);
  const output = resolve(
    values.output ??
      `palette-drafts/${draft.scope.companyId}/${draft.scope.projectId}/${draft.sourceId}-${draft.year}-${draft.draftId}.draft.json`,
  );
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, `${JSON.stringify(draft, null, 2)}\n`, "utf8");
  console.log(`Draft written: ${output}`);
  console.log("Next: review the draft in the custom color pipeline manager.");
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
