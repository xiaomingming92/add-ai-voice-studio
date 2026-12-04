/*
[PROTOCOL]: 变更时更新此头部，然后检查 README.md
INPUT: Browser URL query string, palette snapshot, and app defaults.
OUTPUT: Theme, palette, URL and audio bootstrap values.
POS: Product bootstrap only; plugin parameters come from the active PluginBundle.
*/
(function () {
  const PALETTE_DEFS = window.VOICE_PANTONE_SNAPSHOT;
  if (!Array.isArray(PALETTE_DEFS)) {
    throw new Error("Missing Pantone snapshot. Run pnpm pantone:sync.");
  }

  const toRgb = (hex) => [
    Number.parseInt(hex.slice(1, 3), 16) / 255,
    Number.parseInt(hex.slice(3, 5), 16) / 255,
    Number.parseInt(hex.slice(5, 7), 16) / 255,
  ];
  const toAlpha = (hex) =>
    hex.length === 9 ? Number.parseInt(hex.slice(7, 9), 16) / 255 : 1;
  const palettes = PALETTE_DEFS.map((palette) => {
    const colors = palette.colors.map((color) => ({
      ...color,
      rgb: toRgb(color.hex),
      alpha: toAlpha(color.hex),
    }));
    return {
      id: palette.id,
      sourceId: "pantone",
      year: palette.year || 2026,
      label: palette.label,
      source:
        palette.source ||
        "PANTONE 11-4201 Cloud Dancer · COLOR OF THE YEAR 2026",
      colors,
      dark: colors.map((color) => color.rgb),
      light: colors.map((color) => color.rgb),
      darkAlpha: colors.map((color) => color.alpha),
      lightAlpha: colors.map((color) => color.alpha),
    };
  });
  const uniqueRecommendations = [];
  const recommendationKeys = new Set();
  palettes.forEach((palette) => {
    palette.colors.forEach((color) => {
      if (!recommendationKeys.has(color.hex)) {
        recommendationKeys.add(color.hex);
        uniqueRecommendations.push(color);
      }
    });
  });

  const query = new URLSearchParams(window.location.search);
  const requestedTheme = query.get("theme") || "";
  const requestedPalette = query.get("palette") || "";
  const studioDefaultPalette = window.VOICE_STUDIO_DEFAULT_PALETTE;
  if (studioDefaultPalette) {
    palettes.unshift(studioDefaultPalette);
  }
  window.VOICE_COLOR_PALETTES = palettes;
  window.VOICE_PANTONE_RECOMMENDATIONS = uniqueRecommendations;
  window.VOICE_PANTONE_YEARS = [
    ...new Set(palettes.map((palette) => palette.year)),
  ].sort((a, b) => b - a);
  window.VOICE_PANTONE_2026_RECOMMENDATIONS = uniqueRecommendations;
  window.VOICE_CURRENT_PALETTE =
    palettes.find((palette) => palette.id === requestedPalette) ||
    palettes.find((palette) => palette.id === "2022-wellspring") ||
    palettes[0];
  window.VOICE_DEV = query.get("dev") === "1";
  window.VOICE_AUDIO_MODE = query.get("audio") === "mic" ? "mic" : "demo";
  window.VOICE_DEFAULT_BG =
    window.VOICE_DEFAULT_BG || "./assets/field-canvas.svg";
  window.VOICE_LIGHT_BG =
    window.VOICE_LIGHT_BG || "./assets/field-canvas-light.svg";
  window.VOICE_INITIAL_THEME = ["dark", "light"].includes(requestedTheme)
    ? requestedTheme
    : "light";
  window.VOICE_THEME_VALUE =
    window.VOICE_INITIAL_THEME === "light" ? 1 : 0;
})();
