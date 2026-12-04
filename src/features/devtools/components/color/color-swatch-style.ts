import type { CSSProperties } from "react";

export interface ColorSwatchStyle extends CSSProperties {
  "--swatch-color": string;
}

export function colorSwatchStyle(hex: string): ColorSwatchStyle {
  return { "--swatch-color": hex };
}
