import type {
  ParameterProjectionBinding,
  ParameterValue,
} from "@/core/parameters/types";

export type ProjectionOutput = Readonly<Record<string, ParameterValue["value"]>>;

export function projectParameters(
  values: Readonly<Record<string, ParameterValue>>,
  bindings: readonly ParameterProjectionBinding[],
): ProjectionOutput {
  const projected: Record<string, ParameterValue["value"]> = {};
  for (const binding of bindings) {
    const value = values[binding.parameterKey];
    if (value) {
      projected[binding.target.key] = value.value;
    }
  }
  return Object.freeze(projected);
}
