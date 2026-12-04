import { describe, expect, it } from "vitest";

import { buildWorkspaceViewFromSchema } from "@/core/effect-workflow/workspace-view";
import { ORB_PLUGIN_BUNDLE } from "@/plugins/orb/manifest";
import { ORB_PARAMETERS } from "@/plugins/orb/parameters";

describe("Orb workspace manifest", () => {
  it("starts the orb center at the 88px bottom baseline", () => {
    expect(
      ORB_PARAMETERS.find((parameter) => parameter.key === "orbBottom")
        ?.defaultValue,
    ).toBe(88);
  });

  it("keeps parameters under appearance and timing under state preview", () => {
    const view = buildWorkspaceViewFromSchema({
      workspaceId: "workspace",
      workflowInstanceId: "workflow",
      pluginId: ORB_PLUGIN_BUNDLE.manifest.id,
      pluginVersion: ORB_PLUGIN_BUNDLE.manifest.version,
      viewSchemaVersion: ORB_PLUGIN_BUNDLE.manifest.schemaVersion,
      workflowRevision: 1,
      sections: ORB_PLUGIN_BUNDLE.workspaceSections,
      actions: ORB_PLUGIN_BUNDLE.workspaceActions,
      activeParameterValues: {},
      staleArtifactIds: [],
    });
    const model = view.root;
    const parameters = model.children.find(
      (section) => section.id === "appearance-motion-parameters",
    );
    const statePreview = model.children.find(
      (section) => section.id === "state-preview",
    );
    const outline = parameters?.children.find(
      (section) => section.id === "outline-group",
    );
    const strands = parameters?.children.find(
      (section) => section.id === "strands-group",
    );

    expect(model.depth).toBe(1);
    expect(parameters?.depth).toBe(2);
    expect(parameters?.children.map((section) => section.id)).toEqual([
      "actions",
      "outline-group",
      "glass",
      "strands-group",
    ]);
    expect(outline?.children.map((section) => section.id)).toEqual([
      "outline-presets",
      "layout",
    ]);
    expect(strands?.children.map((section) => section.id)).toEqual([
      "strand-presets",
      "strands",
    ]);
    expect(statePreview?.children.map((section) => section.id)).toEqual([
      "timing",
    ]);
  });
});
