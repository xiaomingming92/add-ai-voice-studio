import type { ReactNode } from "react";
import type { ZodType } from "zod";

export type ParameterValueData =
  | number
  | boolean
  | string
  | readonly number[]
  | Readonly<Record<string, unknown>>;

export interface ParameterValue {
  kind: string;
  value: ParameterValueData;
}

export interface ParameterDefinition {
  key: string;
  groupId: string;
  labelKey: string;
  kind: string;
  schemaId: string;
  defaultValue: ParameterValueData;
  constraints?: Readonly<Record<string, unknown>>;
}

export interface ParameterKindCodec {
  kind: string;
  definitionSchema: ZodType<ParameterDefinition>;
  valueSchema: ZodType<ParameterValueData>;
  rendererKey: string;
}

export interface ParameterValueRenderer {
  readonly rendererKey: string;
  render(definition: ParameterDefinition, value: ParameterValue): ReactNode;
}

export interface ParameterProjectionTarget {
  kind: "uniform" | "css-var" | "react-prop";
  key: string;
}

export interface ParameterProjectionBinding {
  parameterKey: string;
  target: ParameterProjectionTarget;
  transform?: string;
}

export type ParameterResetScope =
  | { kind: "all" }
  | { kind: "group"; groupId: string }
  | { kind: "section"; sectionId: string };

export type ParameterResolution =
  | {
      ok: true;
      values: Readonly<Record<string, ParameterValue>>;
    }
  | {
      ok: false;
      code: "UNKNOWN_PARAMETER_KIND" | "INVALID_PARAMETER_VALUE";
      parameterKey: string;
    };
