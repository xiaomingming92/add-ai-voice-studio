import { COLOR_SOURCES } from "@/color-pipeline/contracts";
import { ColorSourceRegistry } from "@/color-sources/registry";
import { UnconfiguredColorSourceAdapter } from "@/color-sources/types";

const SETUP_HINTS = {
  pantone: "Configure an authorized Pantone catalog endpoint or import JSON.",
  adobe: "Configure Adobe Color API credentials or import an exported palette.",
  ral: "Configure a RAL catalog source or import JSON.",
  css: "Load the CSS named-color catalog adapter.",
  brand: "Configure the tenant brand catalog.",
} as const;

export function createDefaultColorSourceRegistry() {
  const registry = new ColorSourceRegistry(COLOR_SOURCES);
  for (const descriptor of COLOR_SOURCES) {
    if (descriptor.id === "custom") {
      continue;
    }
    registry.register(
      new UnconfiguredColorSourceAdapter(
        descriptor,
        SETUP_HINTS[descriptor.id],
      ),
    );
  }
  return registry;
}
