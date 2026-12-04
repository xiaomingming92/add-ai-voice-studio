import { z } from "zod";

export const renderTargetSchema = z.enum([
  "webgl2-multi-pass",
  "flutter-single-pass",
]);

export const renderPassIdSchema = z.enum([
  "background",
  "wave",
  "dots",
  "compose",
  "glass",
]);

export const renderPassTargetSchema = z.enum(["scene", "effect", "canvas"]);

export const renderPassAlphaSchema = z.enum([
  "opaque",
  "premultiplied",
  "straight",
]);

export const renderPassContractSchema = z.object({
  id: renderPassIdSchema,
  outputTarget: renderPassTargetSchema,
  outputAlpha: renderPassAlphaSchema,
  responsibility: z.string().min(1),
});

const renderBudgetSchema = z.object({
  maxFragmentPasses: z.number().int().positive(),
  maxSteadyStateDrawCalls: z.number().int().positive(),
  maxDevicePixelRatio: z.number().min(1).max(4),
  maxWaveLanes: z.number().int().positive(),
  maxDotPoints: z.number().int().positive(),
});

const publicComponentIdentitySchema = z.object({
  productName: z.literal("Add AI Voice Visual"),
  webElement: z.literal("add-ai-voice-visual"),
  webBundle: z.literal("add-ai-voice-visual.js"),
  webExportData: z.literal("add-ai-voice-visual-export.json"),
  webArchive: z.literal("add-ai-voice-visual-web.zip"),
  webModeEvent: z.literal("add-ai-voice-visual:mode-change"),
  webThemeEvent: z.literal("add-ai-voice-visual:theme-change"),
  flutterPackage: z.literal("add_ai_voice_visual"),
  flutterLibrary: z.literal(
    "package:add_ai_voice_visual/add_ai_voice_visual.dart",
  ),
  flutterWidget: z.literal("AddAiVoiceVisual"),
  flutterModeEnum: z.literal("AddAiVoiceVisualMode"),
  flutterThemeEnum: z.literal("AddAiVoiceVisualTheme"),
  flutterShader: z.literal("shaders/add_ai_voice_visual.frag"),
  flutterArchive: z.literal("add-ai-voice-visual-flutter.zip"),
});

const publicModeSchema = z.enum([
  "idle",
  "holding",
  "listening",
  "recognizing",
  "success",
  "failed",
  "cancelled",
]);

const publicThemeSchema = z.enum(["dark", "light"]);

const publicApiSchema = z.object({
  modes: z.tuple([
    publicModeSchema,
    publicModeSchema,
    publicModeSchema,
    publicModeSchema,
    publicModeSchema,
    publicModeSchema,
    publicModeSchema,
  ]),
  themes: z.tuple([publicThemeSchema, publicThemeSchema]),
  webAttributes: z.array(z.string().min(1)).min(5),
  webMethods: z.tuple([
    z.literal("setMode"),
    z.literal("getMode"),
    z.literal("setTheme"),
    z.literal("getTheme"),
  ]),
  flutterProperties: z.array(z.string().min(1)).min(7),
});

const exportedParameterKeySchema = z.enum([
  "visualEntityDiameter",
  "visualEntityBottom",
  "margin",
  "breathAmount",
  "breathSpeed",
  "pressScale",
  "glassRefraction",
  "glassHeight",
  "glassOpacity",
  "glassHighlight",
  "glassShadow",
  "glassCaustic",
  "projectionSoftness",
  "contourAmount",
  "contourSpeed",
  "contourAudioBoost",
  "strandLaneCount",
  "strandSpectrumMix",
  "waveScale",
  "waveAmplitude",
  "waveThickness",
  "waveIntensity",
  "waveAberration",
  "phaseSpread",
  "pathRotation",
  "pathRotationVariance",
  "dotGlow",
  "audioGain",
  "holdMs",
  "thinkingMs",
  "successMs",
  "errorMs",
  "cancelMs",
  "errorShake",
]);

const exportContractSchema = z.object({
  format: z.literal("add-ai-voice-visual-runtime/v1"),
  capabilityParity: z.literal("required"),
  architectureParity: z.literal("not-required"),
  visualParity: z.object({
    mode: z.literal("required-within-tolerance"),
    webExport: z.literal("deterministic-same-renderer"),
    flutterMinimumAlphaIou: z.number().min(0.9).max(1),
    flutterMinimumSsim: z.number().min(0.9).max(1),
    flutterMaximumMeanDeltaE: z.number().positive(),
    flutterMaximumP95DeltaE: z.number().positive(),
  }),
  capabilities: z.tuple([
    z.literal("seven-states"),
    z.literal("dark-light-themes"),
    z.literal("eight-color-slots"),
    z.literal("glass-and-contour"),
    z.literal("audio-reactive-strands"),
    z.literal("recognizing-dots"),
    z.literal("failed-feedback"),
    z.literal("interactive-size-and-audio"),
  ]),
  studioOnly: z.tuple([
    z.literal("parameter-editor"),
    z.literal("template-management"),
    z.literal("color-source-pipeline"),
    z.literal("device-preview-and-task-ui"),
  ]),
  parameterKeys: z.array(exportedParameterKeySchema).length(34),
});

export const renderImplementationContractSchema = z
  .object({
    contractId: z.literal("add-ai-voice-visual.render/v1"),
    schemaVersion: z.literal(1),
    implementationPolicy: z.literal("clean-room"),
    sourceDocument: z.literal(
      "docs/add-ai-voice-visual-studio/knowledge/02-规范/contract-render-implementation.md",
    ),
    publicIdentity: publicComponentIdentitySchema,
    publicApi: publicApiSchema,
    exportContract: exportContractSchema,
    targets: z.array(renderTargetSchema).length(2),
    passOrder: z.array(renderPassIdSchema).length(5),
    passes: z.array(renderPassContractSchema).length(5),
    requiredWebglFiles: z.array(z.string().min(1)).min(6),
    requiredFlutterFiles: z.array(z.string().min(1)).min(2),
    budgets: renderBudgetSchema,
    forbiddenSourceMarkers: z.array(z.string().min(1)).min(1),
  })
  .superRefine((contract, context) => {
    if (new Set(contract.targets).size !== contract.targets.length) {
      context.addIssue({
        code: "custom",
        path: ["targets"],
        message: "Render targets must be unique",
      });
    }
    if (new Set(contract.passOrder).size !== contract.passOrder.length) {
      context.addIssue({
        code: "custom",
        path: ["passOrder"],
        message: "Render pass order must not contain duplicates",
      });
    }
    if (new Set(contract.publicApi.modes).size !== 7) {
      context.addIssue({
        code: "custom",
        path: ["publicApi", "modes"],
        message: "All seven public modes must be unique",
      });
    }
    if (new Set(contract.publicApi.themes).size !== 2) {
      context.addIssue({
        code: "custom",
        path: ["publicApi", "themes"],
        message: "Public themes must be unique",
      });
    }
    const passIds = contract.passes.map((pass) => pass.id);
    if (
      passIds.length !== contract.passOrder.length ||
      passIds.some((passId, index) => passId !== contract.passOrder[index])
    ) {
      context.addIssue({
        code: "custom",
        path: ["passes"],
        message: "Pass contracts must follow passOrder",
      });
    }
  });

export type RenderImplementationContract = z.infer<
  typeof renderImplementationContractSchema
>;

export const AI_VISUAL_ENTITY_RENDER_IMPLEMENTATION_CONTRACT = Object.freeze({
  contractId: "add-ai-voice-visual.render/v1",
  schemaVersion: 1,
  implementationPolicy: "clean-room",
  sourceDocument:
    "docs/add-ai-voice-visual-studio/knowledge/02-规范/contract-render-implementation.md",
  publicIdentity: {
    productName: "Add AI Voice Visual",
    webElement: "add-ai-voice-visual",
    webBundle: "add-ai-voice-visual.js",
    webExportData: "add-ai-voice-visual-export.json",
    webArchive: "add-ai-voice-visual-web.zip",
    webModeEvent: "add-ai-voice-visual:mode-change",
    webThemeEvent: "add-ai-voice-visual:theme-change",
    flutterPackage: "add_ai_voice_visual",
    flutterLibrary: "package:add_ai_voice_visual/add_ai_voice_visual.dart",
    flutterWidget: "AddAiVoiceVisual",
    flutterModeEnum: "AddAiVoiceVisualMode",
    flutterThemeEnum: "AddAiVoiceVisualTheme",
    flutterShader: "shaders/add_ai_voice_visual.frag",
    flutterArchive: "add-ai-voice-visual-flutter.zip",
  },
  publicApi: {
    modes: [
      "idle",
      "holding",
      "listening",
      "recognizing",
      "success",
      "failed",
      "cancelled",
    ],
    themes: ["dark", "light"],
    webAttributes: [
      "mode",
      "theme",
      "size",
      "audio",
      "interactive",
      "dark-background",
      "light-background",
    ],
    webMethods: ["setMode", "getMode", "setTheme", "getTheme"],
    flutterProperties: [
      "mode",
      "theme",
      "style",
      "palette",
      "level",
      "size",
      "interactive",
      "recognitionResult",
      "onModeChanged",
    ],
  },
  exportContract: {
    format: "add-ai-voice-visual-runtime/v1",
    capabilityParity: "required",
    architectureParity: "not-required",
    visualParity: {
      mode: "required-within-tolerance",
      webExport: "deterministic-same-renderer",
      flutterMinimumAlphaIou: 0.97,
      flutterMinimumSsim: 0.95,
      flutterMaximumMeanDeltaE: 4,
      flutterMaximumP95DeltaE: 8,
    },
    capabilities: [
      "seven-states",
      "dark-light-themes",
      "eight-color-slots",
      "glass-and-contour",
      "audio-reactive-strands",
      "recognizing-dots",
      "failed-feedback",
      "interactive-size-and-audio",
    ],
    studioOnly: [
      "parameter-editor",
      "template-management",
      "color-source-pipeline",
      "device-preview-and-task-ui",
    ],
    parameterKeys: [
      "visualEntityDiameter",
      "visualEntityBottom",
      "margin",
      "breathAmount",
      "breathSpeed",
      "pressScale",
      "glassRefraction",
      "glassHeight",
      "glassOpacity",
      "glassHighlight",
      "glassShadow",
      "glassCaustic",
      "projectionSoftness",
      "contourAmount",
      "contourSpeed",
      "contourAudioBoost",
      "strandLaneCount",
      "strandSpectrumMix",
      "waveScale",
      "waveAmplitude",
      "waveThickness",
      "waveIntensity",
      "waveAberration",
      "phaseSpread",
      "pathRotation",
      "pathRotationVariance",
      "dotGlow",
      "audioGain",
      "holdMs",
      "thinkingMs",
      "successMs",
      "errorMs",
      "cancelMs",
      "errorShake",
    ],
  },
  targets: ["webgl2-multi-pass", "flutter-single-pass"],
  passOrder: ["background", "wave", "dots", "compose", "glass"],
  passes: [
    {
      id: "background",
      outputTarget: "scene",
      outputAlpha: "opaque",
      responsibility: "Cover-fit the background or render the local fallback.",
    },
    {
      id: "wave",
      outputTarget: "effect",
      outputAlpha: "premultiplied",
      responsibility: "Render up to seven audio-reactive color lanes.",
    },
    {
      id: "dots",
      outputTarget: "effect",
      outputAlpha: "premultiplied",
      responsibility: "Render six paired-dot groups for recognizing states.",
    },
    {
      id: "compose",
      outputTarget: "scene",
      outputAlpha: "premultiplied",
      responsibility: "Composite the effect field over the scene inside the visualEntity.",
    },
    {
      id: "glass",
      outputTarget: "canvas",
      outputAlpha: "straight",
      responsibility: "Apply contour, refraction, lighting, shadow and caustics.",
    },
  ],
  requiredWebglFiles: [
    "src/engine/shaders/screen.vert.glsl",
    "src/engine/shaders/background.frag.glsl",
    "src/engine/shaders/wave.frag.glsl",
    "src/engine/shaders/dots.frag.glsl",
    "src/engine/shaders/compose.frag.glsl",
    "src/engine/shaders/glass.frag.glsl",
    "src/engine/shaders/core/background.glsl",
    "src/engine/shaders/core/math.glsl",
    "src/engine/shaders/core/palette.glsl",
    "src/engine/shaders/core/wave.glsl",
    "src/engine/shaders/core/dots.glsl",
    "src/engine/shaders/core/glass.glsl",
    "src/engine/shaders/generated/background.frag.glsl",
    "src/engine/shaders/generated/wave.frag.glsl",
    "src/engine/shaders/generated/dots.frag.glsl",
    "src/engine/shaders/generated/compose.frag.glsl",
    "src/engine/shaders/generated/glass.frag.glsl",
  ],
  requiredFlutterFiles: [
    "src/engine/shaders/flutter/add_ai_voice_visual.frag",
    "flutter-export/shaders/add_ai_voice_visual.frag",
    "flutter-export/lib/add_ai_voice_visual.dart",
    "flutter-export/lib/src/model/add_ai_voice_visual_models.dart",
    "flutter-export/lib/src/control/add_ai_voice_visual_interaction.dart",
    "flutter-export/lib/src/control/add_ai_voice_visual_shader_projection.dart",
    "flutter-export/lib/src/algorithm/add_ai_voice_visual_motion.dart",
  ],
  budgets: {
    maxFragmentPasses: 5,
    maxSteadyStateDrawCalls: 5,
    maxDevicePixelRatio: 2,
    maxWaveLanes: 7,
    maxDotPoints: 12,
  },
  forbiddenSourceMarkers: [
    "shadertoy",
    "xiaolin.work/shaders",
    "attributed glass",
    "adapted shader",
    "参考源码",
  ],
} satisfies RenderImplementationContract);
