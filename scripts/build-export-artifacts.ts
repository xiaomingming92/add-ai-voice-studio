import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

import { createServer } from "vite";

import { parsePantoneSnapshot } from "@/data/pantone-snapshot";
import { STUDIO_DEFAULT_PALETTE } from "@/data/studio-default-palette";
import pantoneDocument from "@/generated/pantone-palettes.json";
import type {
  ExportArchive,
  ExportArchiveEntry,
  ExportRequest,
  ExportSnapshot,
} from "@/export/export-model";
import { exportPackageDocumentSchema } from "@/export/export-schema";

type UnknownFunction = (...args: unknown[]) => unknown;

const outputDirectory = resolve(
  process.argv[2] ?? "/tmp/add-ai-voice-visual-export",
);
const snapshotDocumentPath = process.argv[3];
const server = await createServer({
  appType: "custom",
  server: { hmr: false, middlewareMode: true },
});

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("EXPORT_ARTIFACT_INVALID_RECORD");
  }
  return value as Record<string, unknown>;
}

function moduleFunction(module: unknown, name: string): UnknownFunction {
  const value = Reflect.get(record(module), name);
  if (typeof value !== "function") {
    throw new Error(`EXPORT_ARTIFACT_MISSING_FUNCTION:${name}`);
  }
  return (...args: unknown[]): unknown => {
    const result: unknown = Reflect.apply(value, undefined, args);
    return result;
  };
}

function archiveEntry(value: unknown): ExportArchiveEntry {
  const entry = record(value);
  const name = entry.name;
  const data = entry.data;
  if (
    typeof name !== "string" ||
    (typeof data !== "string" && !(data instanceof Uint8Array))
  ) {
    throw new Error("EXPORT_ARTIFACT_INVALID_ARCHIVE_ENTRY");
  }
  return { name, data };
}

function archive(value: unknown): ExportArchive {
  const candidate = record(value);
  const filename = candidate.filename;
  const entries = candidate.entries;
  if (typeof filename !== "string" || !Array.isArray(entries)) {
    throw new Error("EXPORT_ARTIFACT_INVALID_ARCHIVE");
  }
  return {
    filename,
    entries: entries.map(archiveEntry),
  };
}

function zipBytes(value: unknown): Uint8Array {
  if (!(value instanceof Uint8Array)) {
    throw new Error("EXPORT_ARTIFACT_INVALID_ZIP");
  }
  return value;
}

function numericParameterValue(value: unknown): number | null {
  if (!value || typeof value !== "object" || !("value" in value)) {
    return null;
  }
  const parameter = Reflect.get(value, "value");
  return typeof parameter === "number" ? parameter : null;
}

try {
  const compositionModule: unknown = await server.ssrLoadModule(
    "/src/plugins/composition.ts",
  );
  const archiveModule: unknown = await server.ssrLoadModule(
    "/src/export/archive.ts",
  );
  const webModule: unknown = await server.ssrLoadModule(
    "/src/export/targets/web.ts",
  );
  const flutterModule: unknown = await server.ssrLoadModule(
    "/src/export/targets/flutter.ts",
  );
  const composition = record(moduleFunction(compositionModule, "createStudioComposition")());
  const initialParameters = record(composition.initialParameters);
  const params = Object.fromEntries(
    Object.entries(initialParameters).flatMap(([key, value]) => {
      const numeric = numericParameterValue(value);
      return numeric === null ? [] : [[key, numeric]];
    }),
  );
  const pantonePalettes = parsePantoneSnapshot(pantoneDocument);
  const palette =
    pantonePalettes.find((item) => item.id === "2022-wellspring") ??
    pantonePalettes[0] ??
    STUDIO_DEFAULT_PALETTE;
  const snapshot: ExportSnapshot = snapshotDocumentPath
    ? exportPackageDocumentSchema.parse(
        JSON.parse(await readFile(resolve(snapshotDocumentPath), "utf8")),
      ).snapshot
    : {
        params,
        palette,
        theme: "light",
      };
  const webRequest: ExportRequest = {
    artifactId: "artifact-default",
    artifactRevision: 0,
    target: "web",
  };
  const flutterRequest: ExportRequest = {
    artifactId: "artifact-default",
    artifactRevision: 0,
    target: "flutter",
  };
  const webPlan = moduleFunction(webModule, "prepareWebExport")(
    snapshot,
    webRequest,
  );
  const flutterPlan = moduleFunction(flutterModule, "prepareFlutterExport")(
    snapshot,
    flutterRequest,
  );
  const buildZip = moduleFunction(archiveModule, "buildZipArchive");
  const archives = [
    archive(
      await Promise.resolve(
        moduleFunction(webModule, "buildWebArchive")(snapshot, webPlan),
      ),
    ),
    archive(
      await Promise.resolve(
        moduleFunction(flutterModule, "buildFlutterArchive")(
          snapshot,
          flutterPlan,
        ),
      ),
    ),
  ];
  await mkdir(outputDirectory, { recursive: true });
  for (const artifact of archives) {
    await writeFile(
      join(outputDirectory, artifact.filename),
      zipBytes(buildZip(artifact.entries)),
    );
  }
  console.log(
    `Exported ${archives.length} artifacts to ${outputDirectory}: ${archives
      .map((artifact) => artifact.filename)
      .join(", ")}`,
  );
} finally {
  await server.close();
}
