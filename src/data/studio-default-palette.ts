import type { PaletteColor, VoicePalette } from "@/app/types";

const COLOR_SPECS = [
  ["Peach Pop", "#FFC9A8"],
  ["Mango Fizz", "#FFC55C"],
  ["Coral Crush", "#FF8877"],
  ["Rose Soda", "#FFA9C6"],
  ["Sky Spark", "#A9D8F5"],
  ["Lilac Pop", "#CDB7FF"],
  ["Cream Glow", "#FFF1DD"],
  ["Apricot Spark", "#FFAA7A"],
] as const;

function toRgb(hex: string): [number, number, number] {
  return [
    Number.parseInt(hex.slice(1, 3), 16) / 255,
    Number.parseInt(hex.slice(3, 5), 16) / 255,
    Number.parseInt(hex.slice(5, 7), 16) / 255,
  ];
}

const colors: PaletteColor[] = COLOR_SPECS.map(([name, hex]) => ({
  name,
  hex,
  rgb: toRgb(hex),
  alpha: 1,
}));

export const STUDIO_DEFAULT_PALETTE: VoicePalette = {
  id: "sunrise-pop",
  sourceId: "custom",
  year: 2026,
  label: "Sunrise Pop · 日出汽水",
  source: "Studio original warm palette",
  colors,
  dark: colors.map((color) => [...color.rgb]),
  light: colors.map((color) => [...color.rgb]),
  darkAlpha: colors.map((color) => color.alpha),
  lightAlpha: colors.map((color) => color.alpha),
};
