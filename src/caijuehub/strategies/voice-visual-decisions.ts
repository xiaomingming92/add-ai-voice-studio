// CAIJUE GENERATED FILE — edit rules TOML, then run pnpm caijue:generate.

// >>> CAIJUE GENERATED START >>>
// generated from src/caijuehub/voice-visual-rules.toml
export const VOICE_VISUAL_RULES = {
  "workspace": {
    "default_expanded_section_ids": [
      "theme",
      "color-template",
      "outline",
      "strand",
      "state-preview",
      "visual-params"
    ],
    "max_state_buttons": 64,
    "auto_open_state_preview": true
  },
  "states": {
    "canonical": [
      "idle",
      "holding",
      "listening",
      "recognizing",
      "success",
      "failed",
      "cancelled"
    ],
    "allow_force_all": true
  },
  "presets": {
    "outline_default": "organic",
    "strands_default": "multi-lane"
  },
  "compatibility": {
    "max_parameter_count": 128,
    "forbid_frame_global_reads": true
  },
  "palette": {
    "slot_count": 8,
    "history_limit": 200,
    "autoplay_min_filled": 2,
    "autoplay_interval_ms": 6500,
    "transition_duration_ms": 1450,
    "require_overwrite_confirmation": true,
    "import_rules": {
      "max_file_bytes": 256000,
      "max_name_length": 80,
      "max_description_length": 500,
      "allowed_themes": [
        "light",
        "dark"
      ],
      "allowed_kinds": [
        "add-ai-voice-visual.palette-scheme"
      ]
    }
  },
  "animation": {
    "substep_hz": 120,
    "max_frame_dt": 0.05,
    "phase_wrap": 62.831853,
    "contour_wrap": 6283.185307,
    "wave_speed_base": -2.5,
    "wave_speed_audio": -12,
    "motions": {
      "wave": {
        "response": 0.314,
        "damping_ratio": 1
      },
      "dots": {
        "response": 0.5,
        "damping_ratio": 0.85
      },
      "scale": {
        "response": 0.5,
        "damping_ratio": 1
      },
      "press": {
        "response": 0.2,
        "damping_ratio": 1
      },
      "error": {
        "response": 0.18,
        "damping_ratio": 0.9
      }
    },
    "states": {
      "idle": {
        "wave": 1,
        "dots": -1,
        "scale": 1,
        "error": 0,
        "wave_response": 0.314
      },
      "holding": {
        "wave": 0.94,
        "dots": -1,
        "scale": 0.985,
        "error": 0,
        "wave_response": 0.314
      },
      "listening": {
        "wave": 1,
        "dots": -1,
        "scale": 1,
        "error": 0,
        "wave_response": 0.314
      },
      "recognizing": {
        "wave": 0,
        "dots": 1,
        "scale": 0.666667,
        "error": 0,
        "wave_response": 0.3
      },
      "success": {
        "wave": 0.62,
        "dots": -1,
        "scale": 1.035,
        "error": 0,
        "wave_response": 0.314
      },
      "failed": {
        "wave": 0.72,
        "dots": -1,
        "scale": 0.94,
        "error": 1,
        "wave_response": 0.314
      },
      "cancelled": {
        "wave": 0.42,
        "dots": -1,
        "scale": 0.96,
        "error": 0,
        "wave_response": 0.314
      }
    }
  },
  "exports": {
    "allowed_targets": [
      "web",
      "flutter"
    ]
  }
} as const
// <<< CAIJUE GENERATED END <<<

// >>> USER CODE >>>
export interface VoiceVisualMotionProfile {
  response: number;
  dampingRatio: number;
}

export interface VoiceVisualStateAnimation {
  wave: number;
  dots: number;
  scale: number;
  error: number;
  waveResponse: number;
}

export interface VoiceVisualMotionPolicySet {
  wave: VoiceVisualMotionProfile;
  dots: VoiceVisualMotionProfile;
  scale: VoiceVisualMotionProfile;
  press: VoiceVisualMotionProfile;
  error: VoiceVisualMotionProfile;
}

export interface VoiceVisualAnimationPolicy {
  substepHz: number;
  maxFrameDt: number;
  phaseWrap: number;
  contourWrap: number;
  waveSpeedBase: number;
  waveSpeedAudio: number;
  motions: VoiceVisualMotionPolicySet;
  states: Readonly<Record<string, VoiceVisualStateAnimation>>;
}

export type VoiceVisualPaletteTheme = "light" | "dark";

export interface VoiceVisualPaletteImportPolicy {
  maxFileBytes: number;
  maxNameLength: number;
  maxDescriptionLength: number;
  allowedThemes: readonly VoiceVisualPaletteTheme[];
  allowedKinds: readonly string[];
}

export interface VoiceVisualPalettePolicy {
  slotCount: number;
  historyLimit: number;
  autoplayMinFilled: number;
  autoplayIntervalMs: number;
  transitionDurationMs: number;
  requireOverwriteConfirmation: boolean;
  import: VoiceVisualPaletteImportPolicy;
}

export interface VoiceVisualPolicy {
  defaultExpandedSectionIds: readonly string[];
  maxStateButtons: number;
  autoOpenStatePreview: boolean;
  canonicalStates: readonly string[];
  allowForceAllStates: boolean;
  outlineDefault: string;
  strandsDefault: string;
  maxParameterCount: number;
  forbidFrameGlobalReads: boolean;
  allowedExportTargets: readonly string[];
  palette: VoiceVisualPalettePolicy;
  animation: VoiceVisualAnimationPolicy;
}

export function resolveVoiceVisualPolicy(): VoiceVisualPolicy {
  const animation = VOICE_VISUAL_RULES.animation;
  const states = Object.fromEntries(
    Object.entries(animation.states).map(([stateId, state]) => [
      stateId,
      Object.freeze({
        wave: state.wave,
        dots: state.dots,
        scale: state.scale,
        error: state.error,
        waveResponse: state.wave_response,
      }),
    ]),
  );
  return {
    defaultExpandedSectionIds:
      VOICE_VISUAL_RULES.workspace.default_expanded_section_ids,
    maxStateButtons: VOICE_VISUAL_RULES.workspace.max_state_buttons,
    autoOpenStatePreview:
      VOICE_VISUAL_RULES.workspace.auto_open_state_preview,
    canonicalStates: VOICE_VISUAL_RULES.states.canonical,
    allowForceAllStates: VOICE_VISUAL_RULES.states.allow_force_all,
    outlineDefault: VOICE_VISUAL_RULES.presets.outline_default,
    strandsDefault: VOICE_VISUAL_RULES.presets.strands_default,
    maxParameterCount: VOICE_VISUAL_RULES.compatibility.max_parameter_count,
    forbidFrameGlobalReads:
      VOICE_VISUAL_RULES.compatibility.forbid_frame_global_reads,
    allowedExportTargets: VOICE_VISUAL_RULES.exports.allowed_targets,
    palette: {
      slotCount: VOICE_VISUAL_RULES.palette.slot_count,
      historyLimit: VOICE_VISUAL_RULES.palette.history_limit,
      autoplayMinFilled:
        VOICE_VISUAL_RULES.palette.autoplay_min_filled,
      autoplayIntervalMs:
        VOICE_VISUAL_RULES.palette.autoplay_interval_ms,
      transitionDurationMs:
        VOICE_VISUAL_RULES.palette.transition_duration_ms,
      requireOverwriteConfirmation:
        VOICE_VISUAL_RULES.palette.require_overwrite_confirmation,
      import: {
        maxFileBytes:
          VOICE_VISUAL_RULES.palette.import_rules.max_file_bytes,
        maxNameLength:
          VOICE_VISUAL_RULES.palette.import_rules.max_name_length,
        maxDescriptionLength:
          VOICE_VISUAL_RULES.palette.import_rules
            .max_description_length,
        allowedThemes:
          VOICE_VISUAL_RULES.palette.import_rules.allowed_themes,
        allowedKinds:
          VOICE_VISUAL_RULES.palette.import_rules.allowed_kinds,
      },
    },
    animation: {
      substepHz: animation.substep_hz,
      maxFrameDt: animation.max_frame_dt,
      phaseWrap: animation.phase_wrap,
      contourWrap: animation.contour_wrap,
      waveSpeedBase: animation.wave_speed_base,
      waveSpeedAudio: animation.wave_speed_audio,
      motions: {
        wave: {
          response: animation.motions.wave.response,
          dampingRatio: animation.motions.wave.damping_ratio,
        },
        dots: {
          response: animation.motions.dots.response,
          dampingRatio: animation.motions.dots.damping_ratio,
        },
        scale: {
          response: animation.motions.scale.response,
          dampingRatio: animation.motions.scale.damping_ratio,
        },
        press: {
          response: animation.motions.press.response,
          dampingRatio: animation.motions.press.damping_ratio,
        },
        error: {
          response: animation.motions.error.response,
          dampingRatio: animation.motions.error.damping_ratio,
        },
      },
      states: Object.freeze(states),
    },
  };
}
// <<< USER CODE <<<
