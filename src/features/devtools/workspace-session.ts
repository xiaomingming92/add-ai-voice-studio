import type {
  WorkspaceUiSession,
} from "@/core/effect-workflow/workspace-view";

const sessions = new Map<string, WorkspaceUiSession>();

export function loadWorkspaceSession(
  workspaceId: string,
): WorkspaceUiSession {
  return (
    sessions.get(workspaceId) ?? {
      expandedSectionIds: [],
      scrollTop: 0,
      temporaryInputs: {},
    }
  );
}

export function saveWorkspaceSession(
  workspaceId: string,
  session: WorkspaceUiSession,
): void {
  sessions.set(
    workspaceId,
    Object.freeze({
      ...session,
      expandedSectionIds: Object.freeze([...session.expandedSectionIds]),
      temporaryInputs: Object.freeze({ ...session.temporaryInputs }),
    }),
  );
}
