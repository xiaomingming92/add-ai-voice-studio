import type {
  ShaderSources,
  VoiceAppApi,
  AiVisualEntityAudioMeterApi,
  AiVisualEntityRendererApi,
  AiVisualEntityStateApi,
  AiVisualEntityStateOptions,
  VoicePalette,
  VoiceTheme,
} from "@/app/types";
import type { VoiceVisualAnimationPolicy } from "@/caijuehub/strategies/voice-visual-decisions";
import type { EngineCompatibilitySnapshot } from "@/engine/compat";

declare global {
  interface Window {
    VOICE_COMPAT_SNAPSHOT: EngineCompatibilitySnapshot | null;
    VOICE_COLOR_PALETTES: VoicePalette[];
    VOICE_PANTONE_SNAPSHOT: VoicePalette[];
    VOICE_PANTONE_RECOMMENDATIONS: VoicePalette["colors"];
    VOICE_PANTONE_YEARS: number[];
    VOICE_PANTONE_2026_RECOMMENDATIONS: VoicePalette["colors"];
    VOICE_STUDIO_DEFAULT_PALETTE: VoicePalette;
    VOICE_CURRENT_PALETTE: VoicePalette;
    VOICE_DEV: boolean;
    VOICE_AUDIO_MODE: "demo" | "mic";
    VOICE_DEFAULT_BG: string;
    VOICE_LIGHT_BG: string;
    VOICE_INITIAL_THEME: VoiceTheme;
    VOICE_THEME_VALUE: number;
    VOICE_SHADER_SOURCES: ShaderSources;
    VOICE_TRANSPARENT_OUTSIDE: boolean;
    VOICE_VISUAL_ANIMATION_POLICY: VoiceVisualAnimationPolicy;
    VOICE_APP?: VoiceAppApi;
    AiVisualEntityRenderer: new (canvas: HTMLCanvasElement) => AiVisualEntityRendererApi;
    AiVisualEntityState: new (options: AiVisualEntityStateOptions) => AiVisualEntityStateApi;
    AiVisualEntityAudioMeter: new () => AiVisualEntityAudioMeterApi;
  }
}

export {};
