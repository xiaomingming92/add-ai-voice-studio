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
  "exports": {
    "allowed_targets": [
      "web",
      "flutter"
    ]
  }
} as const
// <<< CAIJUE GENERATED END <<<

// >>> USER CODE >>>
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
}

export function resolveVoiceVisualPolicy(): VoiceVisualPolicy {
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
  };
}
// <<< USER CODE <<<
