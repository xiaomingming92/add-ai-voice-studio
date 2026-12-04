import { z } from "zod";

import { parameterDefinitionSchema } from "@/core/contracts/schema";
import type { ParameterKindCodec } from "@/core/parameters/types";
import type { ParameterDefinition } from "@/core/parameters/types";

export const MULTI_EFFECT_PARAMETERS: readonly ParameterDefinition[] =
  Object.freeze([
    {
      key: "matrixDensity",
      groupId: "matrix",
      labelKey: "fixture.param.matrixDensity",
      kind: "matrix",
      schemaId: "matrix/v1",
      defaultValue: { rows: [0.2, 0.4, 0.6] },
    },
    {
      key: "gradientStops",
      groupId: "matrix",
      labelKey: "fixture.param.gradientStops",
      kind: "gradient",
      schemaId: "gradient/v1",
      defaultValue: [0, 0.5, 1],
    },
  ]);

export const MATRIX_PARAMETER_CODEC: ParameterKindCodec = {
  kind: "matrix",
  definitionSchema: parameterDefinitionSchema,
  valueSchema: z.object({ rows: z.array(z.number()).min(1) }),
  rendererKey: "matrix-grid",
};

export const GRADIENT_PARAMETER_CODEC: ParameterKindCodec = {
  kind: "gradient",
  definitionSchema: parameterDefinitionSchema,
  valueSchema: z.array(z.number()).min(2),
  rendererKey: "gradient-stops",
};
