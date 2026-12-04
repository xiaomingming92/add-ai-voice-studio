import type { ColorSourceId } from "@/app/types";
import type {
  ColorSourcePullContext,
  ColorSourceAdapter,
} from "@/color-sources/types";
import type { ColorSourceDescriptor } from "@/color-pipeline/contracts";

export class ColorSourceRegistry {
  private readonly adapters = new Map<ColorSourceId, ColorSourceAdapter>();
  private readonly descriptors = new Map<ColorSourceId, ColorSourceDescriptor>();

  constructor(descriptors: ColorSourceDescriptor[] = []) {
    for (const descriptor of descriptors) {
      this.descriptors.set(descriptor.id, descriptor);
    }
  }

  register(adapter: ColorSourceAdapter) {
    this.adapters.set(adapter.descriptor.id, adapter);
    this.descriptors.set(adapter.descriptor.id, adapter.descriptor);
  }

  get(sourceId: ColorSourceId): ColorSourceAdapter {
    const adapter = this.adapters.get(sourceId);
    if (!adapter) {
      throw new Error(`No color source adapter registered for "${sourceId}"`);
    }
    return adapter;
  }

  list() {
    return [...this.descriptors.values()];
  }

  pull(sourceId: ColorSourceId, context: ColorSourcePullContext) {
    return this.get(sourceId).pull(context);
  }
}
