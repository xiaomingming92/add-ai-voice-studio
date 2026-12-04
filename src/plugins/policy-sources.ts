import type { EffectPolicySnapshot } from "@/core/effect-workflow/policy";

export type PolicySourceKind = EffectPolicySnapshot["source"];

export interface PolicySourceDescriptor {
  source: PolicySourceKind;
  namespace: string;
  version: number;
}

export interface PolicySource {
  readonly descriptor: PolicySourceDescriptor;
  load(): Promise<EffectPolicySnapshot>;
}

export class PolicySourceRegistry {
  private readonly sources = new Map<string, PolicySource>();

  register(source: PolicySource): void {
    const key = `${source.descriptor.namespace}@${source.descriptor.version}:${source.descriptor.source}`;
    if (this.sources.has(key)) {
      throw new Error(`Duplicate policy source: ${key}`);
    }
    this.sources.set(key, source);
  }

  async load(
    namespace: string,
    version: number,
    source: PolicySourceKind,
  ): Promise<EffectPolicySnapshot> {
    const key = `${namespace}@${version}:${source}`;
    const policySource = this.sources.get(key);
    if (!policySource) {
      throw new Error(`Policy source not found: ${key}`);
    }
    return policySource.load();
  }
}
