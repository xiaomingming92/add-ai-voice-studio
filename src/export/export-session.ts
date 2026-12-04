import type {
  ExportFailure,
  ExportPlan,
  ExportReceipt,
  ExportRequest,
} from "@/export/export-model";

export type ExportSessionStage =
  | "idle"
  | "preflight"
  | "blocked"
  | "planned"
  | "building"
  | "ready"
  | "failed";

export interface ExportSessionState {
  stage: ExportSessionStage;
  request: ExportRequest | null;
  plan: ExportPlan | null;
  receipt: ExportReceipt | null;
  failure: ExportFailure | null;
}

export type ExportSessionEvent =
  | { type: "start"; request: ExportRequest }
  | { type: "block"; failure: ExportFailure }
  | { type: "plan"; plan: ExportPlan }
  | { type: "build" }
  | { type: "ready"; receipt: ExportReceipt }
  | { type: "fail"; failure: ExportFailure }
  | { type: "reset" };

export const INITIAL_EXPORT_SESSION: ExportSessionState = Object.freeze({
  stage: "idle",
  request: null,
  plan: null,
  receipt: null,
  failure: null,
});

export function reduceExportSession(
  state: ExportSessionState,
  event: ExportSessionEvent,
): ExportSessionState {
  if (event.type === "reset") {
    return INITIAL_EXPORT_SESSION;
  }
  if (event.type === "start") {
    return {
      stage: "preflight",
      request: event.request,
      plan: null,
      receipt: null,
      failure: null,
    };
  }
  if (event.type === "block") {
    return {
      ...state,
      stage: "blocked",
      failure: event.failure,
    };
  }
  if (event.type === "plan") {
    return {
      ...state,
      stage: "planned",
      plan: event.plan,
      failure: null,
    };
  }
  if (event.type === "build") {
    return {
      ...state,
      stage: "building",
    };
  }
  if (event.type === "ready") {
    return {
      ...state,
      stage: "ready",
      receipt: event.receipt,
      failure: null,
    };
  }
  return {
    ...state,
    stage: "failed",
    failure: event.failure,
  };
}
