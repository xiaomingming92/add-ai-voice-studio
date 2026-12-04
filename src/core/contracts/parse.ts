import type { ZodType, z } from "zod";

export type BoundaryParseErrorCode =
  | "INVALID_PLUGIN_BUNDLE"
  | "INVALID_RUNTIME_COMMAND"
  | "INVALID_PARAMETER_DEFINITION"
  | "INVALID_POLICY_SNAPSHOT"
  | "INVALID_PROJECT_PROFILE";

export interface BoundaryParseIssue {
  path: readonly (string | number)[];
  message: string;
}

export type BoundaryParseResult<T> =
  | { ok: true; value: T }
  | {
      ok: false;
      code: BoundaryParseErrorCode;
      issues: readonly BoundaryParseIssue[];
    };

export function parseBoundary<T>(
  schema: ZodType<T>,
  input: unknown,
  code: BoundaryParseErrorCode,
): BoundaryParseResult<T> {
  const result = schema.safeParse(input);
  if (result.success) {
    return { ok: true, value: result.data };
  }
  return {
    ok: false,
    code,
    issues: result.error.issues.map((issue) => ({
      path: issue.path.map((part) =>
        typeof part === "symbol" ? part.toString() : part,
      ),
      message: issue.message,
    })),
  };
}

export type UnwrapZod<T> = T extends ZodType<infer U> ? U : never;

export type InferredBoundary<T extends z.ZodTypeAny> = z.infer<T>;
