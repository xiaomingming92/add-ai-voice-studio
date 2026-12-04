import type { VoicePalette, VoiceTheme } from "@/app/types";

export interface EngineCompatibilitySnapshot {
  parameters: Readonly<Record<string, number>>;
  theme: VoiceTheme;
  themeValue: number;
  palette: VoicePalette;
  backgroundUrl: string;
}

export interface CompatibilityThemeUpdate {
  theme: VoiceTheme;
  themeValue: number;
  palette: VoicePalette;
  backgroundUrl: string;
}

let currentSnapshot: EngineCompatibilitySnapshot | null = null;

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
    publish({ ...snapshot, ...input });
  }
}
