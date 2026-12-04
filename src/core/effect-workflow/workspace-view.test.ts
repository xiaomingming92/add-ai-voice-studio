import { describe, expect, it } from "vitest";

import { buildWorkspaceViewFromSchema } from "@/core/effect-workflow/workspace-view";

function section(
  id: string,
  order: number,
  parentId?: string,
) {
  return {
    id,
    parentId,
    titleKey: id,
    order,
    kind: "test",
    rendererKey: "test",
    dataSchemaId: "test/v1",
    parameterKeys: [],
    stateIds: [],
    actionIds: [],
    presetIds: [],
  };
}

describe("workspace section hierarchy", () => {
  it("projects parentId/order into a deterministic depth tree", () => {
    const view = buildWorkspaceViewFromSchema({
      workspaceId: "workspace",
      workflowInstanceId: "workflow",
      pluginId: "plugin",
      pluginVersion: "1.0.0",
      viewSchemaVersion: 1,
      workflowRevision: 1,
      sections: [
        section("model", 0),
        section("parameter-child", 1, "parameter-group"),
        section("outline-child", 0, "outline"),
        section("outline", 0, "parameter-group"),
        section("parameter-group", 1, "model"),
        section("theme", 0, "model"),
      ],
      actions: [],
      activeParameterValues: {},
      staleArtifactIds: [],
    });

    expect(
      view.root,
    ).toMatchObject({
      id: "model",
      depth: 1,
      children: [
        {
          id: "theme",
          depth: 2,
          children: [],
        },
        {
          id: "parameter-group",
          depth: 2,
          children: [
            {
              id: "outline",
              depth: 3,
              children: [
                {
                  id: "outline-child",
                  depth: 4,
                },
              ],
            },
            {
              id: "parameter-child",
              depth: 3,
              children: [],
            },
          ],
        },
      ],
    });
    expect(view.sectionsById["outline-child"]).toBe(
      view.root.children[1]?.children[0]?.children[0],
    );
  });
});
