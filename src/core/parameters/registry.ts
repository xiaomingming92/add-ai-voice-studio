import { z } from "zod";

import { parameterDefinitionSchema } from "@/core/contracts/schema";
import type {
  ParameterDefinition,
  ParameterKindCodec,
  ParameterValueData,
  ParameterValueRenderer,
} from "@/core/parameters/types";

function defineCodec(
  kind: string,
  valueSchema: z.ZodType<ParameterValueData>,
  rendererKey: string,
): ParameterKindCodec {
  return {
    kind,
    definitionSchema: parameterDefinitionSchema,
    valueSchema,
    rendererKey,
  };
}

export function createBuiltinParameterCodecs(): readonly ParameterKindCodec[] {
  return Object.freeze([
    defineCodec("number", z.number().finite(), "number"),
    defineCodec("boolean", z.boolean(), "boolean"),
    defineCodec("enum", z.string(), "enum"),
    defineCodec("color", z.string(), "color"),
    defineCodec("vector", z.array(z.number()), "vector"),
    defineCodec("curve", z.array(z.number()), "curve"),
  ]);
}

export class ParameterRegistry {
  private readonly codecs = new Map<string, ParameterKindCodec>();
  private readonly definitions = new Map<string, ParameterDefinition>();
  private readonly renderers = new Map<string, ParameterValueRenderer>();

  constructor(codecs: readonly ParameterKindCodec[] = []) {
    for (const codec of codecs) {
      this.registerKind(codec);
    }
  }

  registerKind(codec: ParameterKindCodec): void {
    if (this.codecs.has(codec.kind)) {
      throw new Error(`Duplicate parameter kind: ${codec.kind}`);
    }
    this.codecs.set(codec.kind, codec);
  }

  register(definition: ParameterDefinition): void {
    if (this.definitions.has(definition.key)) {
      throw new Error(`Duplicate parameter key: ${definition.key}`);
    }
    const codec = this.getCodec(definition.kind);
    if (!codec) {
      throw new Error(`Unknown parameter kind: ${definition.kind}`);
    }
    const parsed = codec.definitionSchema.safeParse(definition);
    if (!parsed.success) {
      throw new Error(`Invalid parameter definition: ${definition.key}`);
    }
    this.definitions.set(definition.key, {
      ...definition,
      constraints: definition.constraints
        ? Object.freeze({ ...definition.constraints })
        : undefined,
    });
  }

  registerRenderer(rendererKey: string, renderer: ParameterValueRenderer): void {
    if (this.renderers.has(rendererKey)) {
      throw new Error(`Duplicate parameter renderer: ${rendererKey}`);
    }
    this.renderers.set(rendererKey, renderer);
  }

  getCodec(kind: string): ParameterKindCodec | null {
    return this.codecs.get(kind) ?? null;
  }

  getDefinition(key: string): ParameterDefinition | null {
    return this.definitions.get(key) ?? null;
  }

  getRenderer(rendererKey: string): ParameterValueRenderer | null {
    return this.renderers.get(rendererKey) ?? null;
  }

  listDefinitions(): readonly ParameterDefinition[] {
    return [...this.definitions.values()];
  }

  listKinds(): readonly string[] {
    return [...this.codecs.keys()];
  }
}
