import type {
  ShaderSources,
  VoiceAppApi,
  VoiceOrbAudioMeterApi,
  VoiceOrbRendererApi,
  VoiceOrbStateApi,
  VoicePalette,
  VoiceParamGroup,
  VoiceParams,
  VoiceTheme,
} from "./app/types";

declare global {
  interface Window {
    VOICE_PARAM_GROUPS: VoiceParamGroup[];
    VOICE_PARAMS: VoiceParams;
    VOICE_COLOR_PALETTES: VoicePalette[];
    VOICE_PANTONE_RECOMMENDATIONS: VoicePalette["colors"];
    VOICE_PANTONE_YEARS: number[];
    VOICE_PANTONE_2026_RECOMMENDATIONS: VoicePalette["colors"];
    VOICE_CURRENT_PALETTE: VoicePalette;
    VOICE_DEV: boolean;
    VOICE_AUDIO_MODE: "demo" | "mic";
    VOICE_DEFAULT_BG: string;
    VOICE_LIGHT_BG: string;
    VOICE_INITIAL_THEME: VoiceTheme;
    VOICE_THEME_VALUE: number;
    VOICE_SHADER_SOURCES: ShaderSources;
    VOICE_TRANSPARENT_OUTSIDE: boolean;
    VOICE_APP?: VoiceAppApi;
    VoiceOrbRenderer: new (canvas: HTMLCanvasElement) => VoiceOrbRendererApi;
    VoiceOrbState: new () => VoiceOrbStateApi;
    VoiceOrbAudioMeter: new () => VoiceOrbAudioMeterApi;
  }
}

export {};
