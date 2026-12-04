import type { VoicePalette, VoiceTheme } from "@/app/types";

export interface EnginePaletteTransition {
  fromPalette: VoicePalette;
  fromThemeValue: number;
  startedAtMs: number;
  durationMs: number;
}

export interface EngineCompatibilitySnapshot {
  parameters: Readonly<Record<string, number>>;
  theme: VoiceTheme;
  themeValue: number;
  palette: VoicePalette;
  paletteTransition?: EnginePaletteTransition | null;
  backgroundUrl: string;
}

export interface CompatibilityThemeUpdate {
  theme: VoiceTheme;
  themeValue: number;
  palette: VoicePalette;
  backgroundUrl: string;
  transitionDurationMs: number;
}

let currentSnapshot: EngineCompatibilitySnapshot | null = null;

function visualPaletteSignature(palette: VoicePalette) {
  return JSON.stringify({
    dark: palette.dark,
    light: palette.light,
    darkAlpha: palette.darkAlpha,
    lightAlpha: palette.lightAlpha,
  });
}

function publish(snapshot: EngineCompatibilitySnapshot) {
  currentSnapshot = Object.freeze({
    ...snapshot,
    parameters: Object.freeze({ ...snapshot.parameters }),
  });
  if (typeof window !== "undefined") {
    window.VOICE_COMPAT_SNAPSHOT = currentSnapshot;
  }
}

export function installCompatibilitySnapshot(
  snapshot: EngineCompatibilitySnapshot,
): void {
  publish(snapshot);
}

export function readCompatibilitySnapshot(): EngineCompatibilitySnapshot | null {
  return (
    currentSnapshot ??
    (typeof window === "undefined"
      ? null
      : window.VOICE_COMPAT_SNAPSHOT ?? null)
  );
}

export function updateCompatibilityParameters(
  parameters: Readonly<Record<string, number>>,
): void {
  const snapshot = readCompatibilitySnapshot();
  if (snapshot) {
    publish({ ...snapshot, parameters });
  }
}

export function updateCompatibilityTheme(
  input: CompatibilityThemeUpdate,
): void {
  const snapshot = readCompatibilitySnapshot();
  if (snapshot) {
    const {
      transitionDurationMs,
      ...themeUpdate
    } = input;
    const switchedPalette =
      snapshot.themeValue !== input.themeValue ||
      visualPaletteSignature(snapshot.palette) !==
        visualPaletteSignature(input.palette);
    publish({
      ...snapshot,
      ...themeUpdate,
      paletteTransition: switchedPalette
        ? {
            fromPalette: snapshot.palette,
            fromThemeValue: snapshot.themeValue,
            startedAtMs:
              globalThis.performance?.now() ?? Date.now(),
            durationMs: transitionDurationMs,
          }
        : snapshot.paletteTransition ?? null,
    });
  }
}
