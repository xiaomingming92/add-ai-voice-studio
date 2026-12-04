import type { ColorSourceDescriptor } from "@/color-pipeline/contracts";

export interface ColorSourcePullContext {
  year?: number;
  collectionId?: string;
  signal?: AbortSignal;
}

export interface ColorSourceAdapter {
  readonly descriptor: ColorSourceDescriptor;
  pull(context: ColorSourcePullContext): Promise<unknown>;
}

export class UnconfiguredColorSourceAdapter implements ColorSourceAdapter {
  constructor(
    readonly descriptor: ColorSourceDescriptor,
    private readonly setupHint: string,
  ) {}

  pull(): Promise<unknown> {
    return Promise.reject(
      new Error(
        `${this.descriptor.label} adapter is not configured. ${this.setupHint}`,
      ),
    );
  }
}
