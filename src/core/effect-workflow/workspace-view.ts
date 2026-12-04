import type { WorkflowRevision } from "@/core/business-workflow/types";
import type {
  ParameterValue,
  ParameterValueData,
} from "@/core/parameters/types";

export type WorkspaceSectionKind = string;

export interface WorkspaceSectionView {
  id: string;
  parentId?: string;
  order: number;
  titleKey: string;
  kind: WorkspaceSectionKind;
  rendererKey: string;
  dataSchemaId: string;
  parameterKeys: readonly string[];
  stateIds: readonly string[];
  actionIds: readonly string[];
  presetIds: readonly string[];
  staleReasons: readonly string[];
}

export type WorkspaceSectionDepth = 1 | 2 | 3 | 4;
export type WorkspaceSectionParentId = string | undefined;
const NEXT_SECTION_DEPTH: Readonly<Record<WorkspaceSectionDepth, WorkspaceSectionDepth>> =
  Object.freeze({ 1: 2, 2: 3, 3: 4, 4: 4 });

export interface WorkspaceSectionNode extends WorkspaceSectionView {
  depth: WorkspaceSectionDepth;
  children: readonly WorkspaceSectionNode[];
}

export interface WorkspaceActionView {
  id: string;
  titleKey: string;
  commandType: string;
  payloadSchemaId: string;
  requiredRevision: WorkflowRevision;
  enabled: boolean;
  reasonCode: string | null;
}

export interface WorkspaceView {
  workspaceId: string;
  workflowInstanceId: string;
  pluginId: string;
  pluginVersion: string;
  viewSchemaVersion: number;
  workflowRevision: WorkflowRevision;
  root: WorkspaceSectionNode;
  sectionsById: Readonly<Record<string, WorkspaceSectionNode>>;
  actions: readonly WorkspaceActionView[];
  activeParameterValues: Readonly<Record<string, ParameterValue>>;
}

export interface WorkspaceUiSession {
  expandedSectionIds: readonly string[];
  scrollTop: number;
  temporaryInputs: Readonly<Record<string, ParameterValueData>>;
}

export interface WorkspaceProjectionInput {
  workspaceId: string;
  workflowInstanceId: string;
  pluginId: string;
  pluginVersion: string;
  viewSchemaVersion: number;
  workflowRevision: WorkflowRevision;
  sections: readonly WorkspaceSectionView[];
  actions: readonly WorkspaceActionView[];
  activeParameterValues: Readonly<Record<string, ParameterValue>>;
}

export interface WorkspaceSectionSchemaLike {
  id: string;
  parentId?: string;
  titleKey: string;
  order: number;
  kind: WorkspaceSectionKind;
  rendererKey: string;
  dataSchemaId: string;
  parameterKeys: readonly string[];
  stateIds: readonly string[];
  actionIds: readonly string[];
  presetIds?: readonly string[];
}

export interface WorkspaceActionSchemaLike {
  id: string;
  titleKey: string;
  commandType: string;
  payloadSchemaId: string;
}

export interface BuildWorkspaceViewFromSchemaInput {
  workspaceId: string;
  workflowInstanceId: string;
  pluginId: string;
  pluginVersion: string;
  viewSchemaVersion: number;
  workflowRevision: WorkflowRevision;
  sections: readonly WorkspaceSectionSchemaLike[];
  actions: readonly WorkspaceActionSchemaLike[];
  activeParameterValues: Readonly<Record<string, ParameterValue>>;
  staleArtifactIds: readonly string[];
}

function flattenSectionNodes(
  root: WorkspaceSectionNode,
): readonly WorkspaceSectionNode[] {
  return [
    root,
    ...root.children.flatMap((child) => flattenSectionNodes(child)),
  ];
}

export function buildWorkspaceView(
  input: WorkspaceProjectionInput,
): WorkspaceView {
  const sections = [...input.sections]
    .sort((left, right) => left.order - right.order)
    .map((section) =>
      Object.freeze({
        ...section,
        parameterKeys: Object.freeze([...section.parameterKeys]),
        stateIds: Object.freeze([...section.stateIds]),
        actionIds: Object.freeze([...section.actionIds]),
        presetIds: Object.freeze([...(section.presetIds ?? [])]),
        staleReasons: Object.freeze([...section.staleReasons]),
      }),
    );
  const childrenByParent = new Map<
    WorkspaceSectionParentId,
    WorkspaceSectionView[]
  >();
  for (const section of sections) {
    const siblings = childrenByParent.get(section.parentId) ?? [];
    siblings.push(section);
    childrenByParent.set(section.parentId, siblings);
  }
  const buildNodes = (
    parentId: WorkspaceSectionParentId,
    depth: WorkspaceSectionDepth,
  ): readonly WorkspaceSectionNode[] =>
    Object.freeze(
      (childrenByParent.get(parentId) ?? [])
        .slice()
        .sort((left, right) => left.order - right.order)
        .map((section) =>
          Object.freeze({
            ...section,
            depth,
            children:
              depth === 4
                ? Object.freeze([])
                : buildNodes(section.id, NEXT_SECTION_DEPTH[depth]),
          }),
        ),
    );
  const roots = buildNodes(undefined, 1);
  const root = roots[0];
  if (!root || roots.length !== 1) {
    throw new Error("WORKSPACE_SECTION_ROOT_INVALID");
  }
  const sectionsById = Object.freeze(
    Object.fromEntries(
      flattenSectionNodes(root).map((section) => [section.id, section]),
    ),
  );
  return Object.freeze({
    ...input,
    root,
    sectionsById,
    actions: Object.freeze(
      input.actions.map((action) => Object.freeze({ ...action })),
    ),
    activeParameterValues: Object.freeze({ ...input.activeParameterValues }),
  });
}

export function buildWorkspaceViewFromSchema(
  input: BuildWorkspaceViewFromSchemaInput,
): WorkspaceView {
  const actionIds = new Set(input.actions.map((action) => action.id));
  return buildWorkspaceView({
    workspaceId: input.workspaceId,
    workflowInstanceId: input.workflowInstanceId,
    pluginId: input.pluginId,
    pluginVersion: input.pluginVersion,
    viewSchemaVersion: input.viewSchemaVersion,
    workflowRevision: input.workflowRevision,
    sections: input.sections.map((section) => ({
      ...section,
      presetIds: section.presetIds ?? [],
      staleReasons: section.actionIds.some((id) => !actionIds.has(id))
        ? ["ACTION_REFERENCE_MISSING"]
        : input.staleArtifactIds,
    })),
    actions: input.actions.map((action) => ({
      id: action.id,
      titleKey: action.titleKey,
      commandType: action.commandType,
      payloadSchemaId: action.payloadSchemaId,
      requiredRevision: input.workflowRevision,
      enabled: true,
      reasonCode: null,
    })),
    activeParameterValues: input.activeParameterValues,
  });
}
