import { makeAutoObservable } from "mobx";

import type {
  AppThemeSnapshot,
  Nullable,
  OrbThemeSnapshot,
  PaletteColor,
  ThemeBackgrounds,
  ThemeStoreInit,
  VoicePalette,
  VoiceTheme,
} from "../app/types";

function rgbFromHex(hex: string): [number, number, number] {
  return [
    Number.parseInt(hex.slice(1, 3), 16) / 255,
    Number.parseInt(hex.slice(3, 5), 16) / 255,
    Number.parseInt(hex.slice(5, 7), 16) / 255,
  ];
}

export class ThemeStore {
  appMode: VoiceTheme;
  orbMode: VoiceTheme;
  paletteId: string;
  customColors: Nullable<string>[] = Array.from({ length: 8 }, () => null);

  private readonly palettes: VoicePalette[];
  private readonly backgrounds: ThemeBackgrounds;

  constructor(init: ThemeStoreInit) {
    this.appMode = init.mode;
    this.orbMode = init.mode;
    this.paletteId =
      init.palettes.find((palette) => palette.id === init.paletteId)?.id ??
      init.palettes[0].id;
    this.palettes = init.palettes;
    this.backgrounds = init.backgrounds;
    makeAutoObservable(this, {}, { autoBind: true });
  }

  get basePalette(): VoicePalette {
    return (
      this.palettes.find((palette) => palette.id === this.paletteId) ??
      this.palettes[0]
    );
  }

  get palette(): VoicePalette {
    const source = this.basePalette;
    const colors: PaletteColor[] = source.colors.map((color, index) => {
      const customHex = this.customColors[index];
      if (!customHex) {
        return { ...color, rgb: [...color.rgb] };
      }
      return {
        name: `Custom ${index + 1}`,
        code: customHex,
        hex: customHex,
        rgb: rgbFromHex(customHex),
      };
    });
    return {
      ...source,
      colors,
      dark: colors.map((color) => [...color.rgb]),
      light: colors.map((color) => [...color.rgb]),
    };
  }

  get hasCustomColorOverrides(): boolean {
    return this.customColors.some((color) => color !== null);
  }

  get appTheme(): AppThemeSnapshot {
    return {
      mode: this.appMode,
      paletteId: this.paletteId,
    };
  }

  get orbTheme(): OrbThemeSnapshot {
    return {
      mode: this.orbMode,
      paletteId: this.paletteId,
      palette: this.palette,
      themeValue: this.orbMode === "light" ? 1 : 0,
      backgroundUrl:
        this.orbMode === "light"
          ? this.backgrounds.light
          : this.backgrounds.dark,
    };
  }

  setLinkedMode(mode: VoiceTheme) {
    this.appMode = mode;
    this.orbMode = mode;
  }

  setAppMode(mode: VoiceTheme) {
    this.appMode = mode;
  }

  setOrbMode(mode: VoiceTheme) {
    this.orbMode = mode;
  }

  setPalette(paletteId: string) {
    if (this.palettes.some((palette) => palette.id === paletteId)) {
      this.paletteId = paletteId;
      this.customColors = Array.from({ length: 8 }, () => null);
    }
  }

  setOrbColor(index: number, hex: string) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) {
      return;
    }
    const safeIndex = Math.max(0, Math.min(7, index));
    this.customColors[safeIndex] = hex.toUpperCase();
  }

  clearCustomColors() {
    this.customColors = Array.from({ length: 8 }, () => null);
  }

  reset() {
    this.appMode = "dark";
    this.orbMode = "dark";
    this.paletteId = this.palettes[0].id;
    this.customColors = Array.from({ length: 8 }, () => null);
  }
}
