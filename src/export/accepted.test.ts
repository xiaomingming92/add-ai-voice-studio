import { describe, expect, it } from "vitest";

import type { AcceptedArtifactRevision } from "@/core/effect-workflow/types";
import type { EffectExportPort } from "@/plugins/contracts";
import { exportAcceptedArtifact } from "@/export/accepted";

const artifact: AcceptedArtifactRevision = {
  id: "artifact-1",
  artifactType: "effect-preset",
  revision: 1,
  payload: {
    pluginId: "test",
    pluginVersion: "1.0.0",
    workflowRevision: 0,
    parameterValues: {},
    theme: "dark",
    palette: {},
    background: "field.svg",
    schemaVersion: 1,
    projectionFingerprint: "test",
  },
  acceptedAt: "2026-12-04T00:00:00.000Z",
};

describe("accepted artifact export", () => {
  it("rejects export when no artifact has been accepted", async () => {
    const result = await exportAcceptedArtifact(new Map(), null, "web");

    expect(result).toEqual({
      ok: false,
      failure: { code: "ARTIFACT_NOT_ACCEPTED" },
    });
  });

  it("rejects a target not exposed by the active plugin", async () => {
    const web: EffectExportPort = {
      target: "web",
      export: () =>
        Promise.resolve({
          ok: true,
          receipt: { filename: "web.zip" },
        }),
    };
    const result = await exportAcceptedArtifact(
      new Map([["web", web]]),
      artifact,
      "flutter",
    );

    expect(result).toEqual({
      ok: false,
      failure: { code: "UNSUPPORTED_EXPORT_CAPABILITY" },
    });
  });

  it("delegates accepted payload to the plugin exporter", async () => {
    const seen: string[] = [];
    const web: EffectExportPort = {
      target: "web",
      export: (input) => {
        seen.push(input.id);
        return Promise.resolve({
          ok: true,
          receipt: { filename: "web.zip" },
        });
      },
    };
    const result = await exportAcceptedArtifact(
      new Map([["web", web]]),
      artifact,
      "web",
    );

    expect(result).toEqual({
      ok: true,
      receipt: { filename: "web.zip" },
    });
    expect(seen).toEqual(["artifact-1"]);
  });
});
