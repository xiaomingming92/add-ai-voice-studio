import { makeAutoObservable } from "mobx";

import type {
  AppThemeSnapshot,
  Nullable,
  AiVisualEntityThemeSnapshot,
  PaletteColor,
  ThemeBackgrounds,
  ThemeStoreInit,
  VoicePalette,
  VoiceTheme,
} from "@/app/types";

function rgbFromHex(hex: string): [number, number, number] {
  return [
    Number.parseInt(hex.slice(1, 3), 16) / 255,
    Number.parseInt(hex.slice(3, 5), 16) / 255,
    Number.parseInt(hex.slice(5, 7), 16) / 255,
  ];
}

function alphaFromHex(hex: string) {
  return hex.length === 9 ? Number.parseInt(hex.slice(7, 9), 16) / 255 : 1;
}

function copyRgb(
  rgb: [number, number, number],
): [number, number, number] {
  return [rgb[0], rgb[1], rgb[2]];
}

export class ThemeStore {
  appMode: VoiceTheme;
  visualEntityMode: VoiceTheme;
  paletteId: string;
  customColors: Nullable<string>[] = Array.from({ length: 8 }, () => null);

  private palettes: VoicePalette[];
  private readonly backgrounds: ThemeBackgrounds;

  constructor(init: ThemeStoreInit) {
    this.appMode = init.mode;
    this.visualEntityMode = init.mode;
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

  get availablePalettes(): VoicePalette[] {
    return this.palettes;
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
        alpha: alphaFromHex(customHex),
      };
    });
    const dark = source.dark.map((color, index) => {
      const customHex = this.customColors[index];
      return customHex ? rgbFromHex(customHex) : copyRgb(color);
    });
    const light = source.light.map((color, index) => {
      const customHex = this.customColors[index];
      return customHex ? rgbFromHex(customHex) : copyRgb(color);
    });
    const darkAlpha = source.darkAlpha.map((alpha, index) => {
      const customHex = this.customColors[index];
      return customHex ? alphaFromHex(customHex) : alpha;
    });
    const lightAlpha = source.lightAlpha.map((alpha, index) => {
      const customHex = this.customColors[index];
      return customHex ? alphaFromHex(customHex) : alpha;
    });
    return {
      ...source,
      colors,
      dark,
      light,
      darkAlpha,
      lightAlpha,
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

  get visualEntityTheme(): AiVisualEntityThemeSnapshot {
    return {
      mode: this.visualEntityMode,
      paletteId: this.paletteId,
      palette: this.palette,
      themeValue: this.visualEntityMode === "light" ? 1 : 0,
      backgroundUrl:
        this.visualEntityMode === "light"
          ? this.backgrounds.light
          : this.backgrounds.dark,
    };
  }

  setLinkedMode(mode: VoiceTheme) {
    this.appMode = mode;
    this.visualEntityMode = mode;
  }

  setAppMode(mode: VoiceTheme) {
    this.appMode = mode;
  }

  setAiVisualEntityMode(mode: VoiceTheme) {
    this.visualEntityMode = mode;
  }

  setPalette(paletteId: string) {
    if (this.palettes.some((palette) => palette.id === paletteId)) {
      this.paletteId = paletteId;
      this.customColors = Array.from({ length: 8 }, () => null);
    }
  }

  upsertPalette(palette: VoicePalette) {
    const index = this.palettes.findIndex((item) => item.id === palette.id);
    if (index === -1) {
      this.palettes = [...this.palettes, palette];
    } else {
      this.palettes = this.palettes.map((item, itemIndex) =>
        itemIndex === index ? palette : item,
      );
    }
  }

  setAiVisualEntityColor(index: number, hex: string) {
    if (!/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(hex)) {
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
    this.visualEntityMode = "dark";
    this.paletteId = this.palettes[0].id;
    this.customColors = Array.from({ length: 8 }, () => null);
  }
}
