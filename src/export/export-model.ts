import type { ExportTarget, VoicePalette } from "@/app/types";
import type { ExportPackageManifest } from "@/export/export-schema";

export type ExportErrorCode =
  | "ARTIFACT_NOT_ACCEPTED"
  | "INVALID_EXPORT_ARTIFACT"
  | "EXPORT_TARGET_NOT_ALLOWED"
  | "EXPORT_BUILD_FAILED"
  | "EXPORT_VERIFY_FAILED";

export interface ExportFailure {
  code: ExportErrorCode;
  message: string;
}

export interface ExportRequest {
  artifactId: string;
  artifactRevision: number;
  target: ExportTarget;
}

export interface ExportPlan {
  request: ExportRequest;
  manifest: ExportPackageManifest;
  filename: string;
  entryNames: readonly string[];
  builderKey: string;
}

export interface ExportArchiveEntry {
  name: string;
  data: string | Uint8Array;
}

export interface ExportArchive {
  filename: string;
  entries: ExportArchiveEntry[];
}

export interface ExportReceipt {
  filename: string;
  target: ExportTarget;
  artifactId: string;
  artifactRevision: number;
  entryCount: number;
  byteLength: number;
  manifestFormat: string;
}

export interface VerifiedExportArchive {
  archive: ExportArchive;
  receipt: ExportReceipt;
}

export interface BuiltExportPackage {
  plan: ExportPlan;
  archive: ExportArchive;
  receipt: ExportReceipt;
}

export type ExportBuildResult =
  | { ok: true; package: BuiltExportPackage }
  | { ok: false; failure: ExportFailure };

export type ExportExecutionResult =
  | { ok: true; receipt: ExportReceipt }
  | { ok: false; failure: ExportFailure };

export type ExportArchiveBuildResult =
  | ExportArchive
  | Promise<ExportArchive>;

export interface ExportTargetBuilder {
  readonly target: ExportTarget;
  readonly builderKey: string;
  prepare(snapshot: ExportSnapshot, request: ExportRequest): ExportPlan;
  build(
    snapshot: ExportSnapshot,
    plan: ExportPlan,
  ): ExportArchiveBuildResult;
}

export interface ExportSnapshot {
  params: Readonly<Record<string, number>>;
  palette: VoicePalette;
  theme: "dark" | "light";
}

export type ExportPreflightResult =
  | {
      ok: true;
      request: ExportRequest;
      snapshot: ExportSnapshot;
      plan: ExportPlan;
      builder: ExportTargetBuilder;
    }
  | { ok: false; failure: ExportFailure };

export type ExportPolicyDecision =
  | {
      ok: true;
      allowedTargets: readonly ExportTarget[];
    }
  | { ok: false; failure: ExportFailure };
