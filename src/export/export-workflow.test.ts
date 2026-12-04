import { describe, expect, it } from "vitest";

import type { AcceptedArtifactRevision } from "@/core/effect-workflow/types";
import { AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT } from "@/core/contracts/render-contract";
import type { PluginExportCapability } from "@/plugins/contracts";
import { buildZipArchive } from "@/export/archive";
import { buildExportPackage } from "@/export/exporter";
import { resolveExportPolicy } from "@/export/export-policy";
import { preflightExport } from "@/export/export-preflight";
import {
  INITIAL_EXPORT_SESSION,
  reduceExportSession,
} from "@/export/export-session";
import { FLUTTER_EXPORT_TARGET } from "@/export/targets/flutter";
import { WEB_EXPORT_TARGET } from "@/export/targets/web";

const capabilities: readonly PluginExportCapability[] = Object.freeze([
  { target: "web", exporterKey: "test.web" },
  { target: "flutter", exporterKey: "test.flutter" },
]);

function palette() {
  return {
    id: "test",
    sourceId: "custom" as const,
    year: 2026,
    label: "Test",
    source: "Test",
    colors: Array.from({ length: 8 }, (_, index) => ({
      name: `Color ${index}`,
      hex: "#112233",
      rgb: [0.1, 0.2, 0.3] as [number, number, number],
      alpha: 1,
    })),
    dark: Array.from(
      { length: 8 },
      () => [0.1, 0.2, 0.3] as [number, number, number],
    ),
    light: Array.from(
      { length: 8 },
      () => [0.8, 0.7, 0.6] as [number, number, number],
    ),
    darkAlpha: Array.from({ length: 8 }, () => 0.8),
    lightAlpha: Array.from({ length: 8 }, () => 0.6),
  };
}

function artifact(): AcceptedArtifactRevision {
  const parameterValues = Object.fromEntries(
    AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT.exportContract.parameterKeys.map(
      (key) => [key, { kind: "number", value: 1 }],
    ),
  );
  parameterValues.visualEntityBottom = { kind: "number", value: 88 };
  return {
    id: "accepted-1",
    artifactType: "effect-preset",
    revision: 4,
    payload: {
      pluginId: "ai-visual-entity",
      pluginVersion: "1.0.0",
      workflowRevision: 2,
      parameterValues,
      theme: "light",
      palette: palette(),
      background: "field.svg",
      schemaVersion: 1,
      projectionFingerprint: "fingerprint",
    },
    acceptedAt: "2026-12-04T00:00:00.000Z",
  };
}

describe("export workflow six-piece integration", () => {
  it("resolves targets from Caijuehub and plugin capability", () => {
    const policy = resolveExportPolicy(capabilities);

    expect(policy.ok).toBe(true);
    if (policy.ok) {
      expect(policy.allowedTargets).toEqual(["web", "flutter"]);
    }
  });

  it("blocks export without an accepted artifact", () => {
    const result = preflightExport(
      null,
      "web",
      ["web", "flutter"],
      [WEB_EXPORT_TARGET, FLUTTER_EXPORT_TARGET],
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failure.code).toBe("ARTIFACT_NOT_ACCEPTED");
    }
  });

  it("builds a verified Web package without downloading", async () => {
    const result = await buildExportPackage(
      artifact(),
      "web",
      capabilities,
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.package.receipt).toMatchObject({
        filename: "add-ai-voice-visual-web.zip",
        target: "web",
        artifactId: "accepted-1",
        artifactRevision: 4,
        entryCount: 4,
      });
      expect(new TextDecoder().decode(
        buildZipArchive(result.package.archive.entries).slice(0, 2),
      )).toBe("PK");
    }
  });

  it("transitions export interaction state without side effects", () => {
    const planned = reduceExportSession(INITIAL_EXPORT_SESSION, {
      type: "start",
      request: {
        artifactId: "accepted-1",
        artifactRevision: 4,
        target: "web",
      },
    });
    expect(planned.stage).toBe("preflight");

    const building = reduceExportSession(planned, { type: "build" });
    expect(building.stage).toBe("building");

    const failed = reduceExportSession(building, {
      type: "fail",
      failure: { code: "EXPORT_BUILD_FAILED", message: "failed" },
    });
    expect(failed.stage).toBe("failed");
  });
});
