import type { ParameterValueData } from "@/core/parameters/types";
import type { VoiceVisualAnimationPolicy } from "@/caijuehub/strategies/voice-visual-decisions";

/** Runtime state ids are plugin-defined; AiVisualEntity's seven ids are data, not a core union. */
export type VoiceMode = string;

export type VoiceTheme = "dark" | "light";

export type VoiceParams = Record<string, ParameterValueData>;

export type ColorSourceId =
  | "pantone"
  | "adobe"
  | "ral"
  | "css"
  | "brand"
  | "custom";

export type PaletteLifecycleStatus =
  | "draft"
  | "reviewed"
  | "published";

export interface PaletteScope {
  companyId: string;
  projectId: string;
  label?: string;
}

export interface VoiceParamItem {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  def: number;
}

export interface VoiceParamGroup {
  id: string;
  title: string;
  items: VoiceParamItem[];
}

export interface PaletteColor {
  name: string;
  code?: string;
  hex: string;
  rgb: [number, number, number];
  alpha: number;
}

export interface VoicePalette {
  id: string;
  sourceId: ColorSourceId;
  scope?: PaletteScope;
  year: number;
  label: string;
  source: string;
  colors: PaletteColor[];
  dark: [number, number, number][];
  light: [number, number, number][];
  darkAlpha: number[];
  lightAlpha: number[];
}

export interface AudioBands {
  low: number;
  mid: number;
  high: number;
}

export interface RenderChannels {
  waveOpacity: number;
  waveLayerOpacity: number;
  wavePhase: number;
  dotsResolved: number;
  effectScale: number;
  sharedResolved: number;
  dotsAppear: number;
  press: number;
  errorAmount: number;
  organicPhase: number;
  contourSpeed: number;
  audio?: AudioBands;
}

export interface AiVisualEntityStateApi {
  mode: VoiceMode;
  select(mode: VoiceMode): boolean;
  force(mode: VoiceMode): boolean;
  configure(options: AiVisualEntityMotionControls): void;
  setPressed(pressed: boolean): void;
  step(dt: number, bands: AudioBands): RenderChannels;
}

export interface AiVisualEntityMotionControls {
  audioGain?: number;
  contourSpeed?: number;
  contourAudioBoost?: number;
}

export interface AiVisualEntityStateOptions extends AiVisualEntityMotionControls {
  animationPolicy: VoiceVisualAnimationPolicy;
}

export interface AiVisualEntityAudioMeterApi {
  start(): Promise<void>;
  stop(): void;
  sample(): AudioBands;
}

export interface AiVisualEntityRendererApi {
  init(): Promise<void>;
  setBackground(url: string): void;
  setFrame(channels: RenderChannels, time: number): void;
  render(): void;
}

export interface ExportSnapshot {
  params: VoiceParams;
  palette: VoicePalette;
  theme: VoiceTheme;
}

export interface VoiceModeCopy {
  title: string;
  hint: string;
  live: string;
}

export type Nullable<T> = T | null;

export type MaybePromise<T> = T | Promise<T>;

export type ExportTarget = "web" | "flutter";

export type ActiveExport = ExportTarget | null;

export interface ShaderSources {
  vertex: string;
  fragments: Record<string, string>;
}

export interface VoiceAppApi {
  forceMode(mode: VoiceMode): void;
  showError(message?: string): void;
  openTaskSheet(): void;
  closeTaskSheet(): void;
  setTheme(theme: VoiceTheme): void;
  setPalette(paletteId: string): void;
  setPaletteColor(index: number, hex: string): void;
  getTheme(): VoiceTheme;
  getPalette(): VoicePalette;
}

export interface AppThemeSnapshot {
  mode: VoiceTheme;
  paletteId: string;
}

export interface AiVisualEntityThemeSnapshot {
  mode: VoiceTheme;
  paletteId: string;
  palette: VoicePalette;
  themeValue: number;
  backgroundUrl: string;
}

export interface ThemeStoreInit {
  mode: VoiceTheme;
  paletteId: string;
  palettes: VoicePalette[];
  backgrounds: ThemeBackgrounds;
}

export interface ThemeBackgrounds {
  dark: string;
  light: string;
}

export type ParameterResetScope = "all" | `group:${string}`;
