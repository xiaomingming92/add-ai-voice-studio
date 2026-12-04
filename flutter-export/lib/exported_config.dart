import 'src/model/add_ai_voice_visual_models.dart';

// Generated from accepted artifact snapshot.
const double exportedThemeValue = 1;
const AddAiVoiceVisualThemeAnimation exportedDarkThemeAnimation = AddAiVoiceVisualThemeAnimation(
  waveGain: 0.7200,
  bodyAlpha: 1.0000,
  rimGain: 1.0000,
  centerGlow: 0.2400,
  causticGlow: 0.2200,
  highlightThreshold: 0.8800,
  highlightCompression: 1.5000,
);
const AddAiVoiceVisualThemeAnimation exportedLightThemeAnimation = AddAiVoiceVisualThemeAnimation(
  waveGain: 0.4400,
  bodyAlpha: 0.3400,
  rimGain: 0.2200,
  centerGlow: 0.0150,
  causticGlow: 0.0400,
  highlightThreshold: 0.6600,
  highlightCompression: 2.8000,
);
const AddAiVoiceVisualStyle defaultAddAiVoiceVisualStyle = AddAiVoiceVisualStyle(
  visualEntityDiameter: 92.0000,
  visualEntityBottom: 88.0000,
  margin: 18.0000,
  breathAmount: 0.0300,
  breathSpeed: 1.4000,
  pressScale: 0.0180,
  glassRefraction: -56.0000,
  glassHeight: 18.0000,
  glassOpacity: 0.7200,
  glassHighlight: 0.7200,
  glassShadow: 0.2800,
  glassCaustic: 1.2000,
  projectionSoftness: 6.0000,
  contourAmount: 0.0650,
  contourSpeed: 0.2400,
  contourAudioBoost: 3.2000,
  strandLaneCount: 6.0000,
  strandSpectrumMix: 0.2200,
  waveScale: 0.9200,
  waveAmplitude: 0.1800,
  waveThickness: 3.0000,
  waveIntensity: 2.0000,
  waveAberration: 2.4000,
  phaseSpread: 0.6800,
  pathRotation: 0.6200,
  pathRotationVariance: 0.4500,
  dotGlow: 0.0550,
  audioGain: 0.4600,
  holdMs: 300.0000,
  thinkingMs: 1000.0000,
  successMs: 900.0000,
  errorMs: 1800.0000,
  cancelMs: 600.0000,
  errorShake: 3.0000,
);

const List<List<double>> exportedDarkPalette = <List<double>>[
  <double>[0.7176, 0.8157, 0.9176],
  <double>[0.9412, 0.9373, 0.9216],
  <double>[0.4314, 0.6627, 0.8235],
  <double>[0.6667, 0.6706, 0.7686],
  <double>[0.6510, 0.6980, 0.6627],
  <double>[0.2863, 0.4784, 0.7176],
  <double>[0.3647, 0.7765, 0.7647],
  <double>[0.8941, 0.8000, 0.5098],
];
const List<List<double>> exportedLightPalette = <List<double>>[
  <double>[0.7176, 0.8157, 0.9176],
  <double>[0.9412, 0.9373, 0.9216],
  <double>[0.4314, 0.6627, 0.8235],
  <double>[0.6667, 0.6706, 0.7686],
  <double>[0.6510, 0.6980, 0.6627],
  <double>[0.2863, 0.4784, 0.7176],
  <double>[0.3647, 0.7765, 0.7647],
  <double>[0.8941, 0.8000, 0.5098],
];
const List<double> exportedDarkPaletteAlpha = <double>[1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000];
const List<double> exportedLightPaletteAlpha = <double>[1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000, 1.000];

const AddAiVoiceVisualAnimationPolicy exportedAnimationPolicy = AddAiVoiceVisualAnimationPolicy(
  substepHz: 120.000000,
  maxFrameDt: 0.050000,
  phaseWrap: 62.831853,
  contourWrap: 6283.185307,
  waveSpeedBase: -2.500000,
  waveSpeedAudio: -12.000000,
  motions: <AddAiVoiceVisualMotionKind, AddAiVoiceVisualMotionProfile>{
    AddAiVoiceVisualMotionKind.wave: AddAiVoiceVisualMotionProfile(response: 0.314000, dampingRatio: 1.000000),
    AddAiVoiceVisualMotionKind.dots: AddAiVoiceVisualMotionProfile(response: 0.500000, dampingRatio: 0.850000),
    AddAiVoiceVisualMotionKind.scale: AddAiVoiceVisualMotionProfile(response: 0.500000, dampingRatio: 1.000000),
    AddAiVoiceVisualMotionKind.press: AddAiVoiceVisualMotionProfile(response: 0.200000, dampingRatio: 1.000000),
    AddAiVoiceVisualMotionKind.error: AddAiVoiceVisualMotionProfile(response: 0.180000, dampingRatio: 0.900000),
  },
  states: <AddAiVoiceVisualMode, AddAiVoiceVisualStateTarget>{
    AddAiVoiceVisualMode.idle: AddAiVoiceVisualStateTarget(wave: 1.000000, dots: -1.000000, scale: 1.000000, error: 0.000000, waveResponse: 0.314000),
    AddAiVoiceVisualMode.holding: AddAiVoiceVisualStateTarget(wave: 0.940000, dots: -1.000000, scale: 0.985000, error: 0.000000, waveResponse: 0.314000),
    AddAiVoiceVisualMode.listening: AddAiVoiceVisualStateTarget(wave: 1.000000, dots: -1.000000, scale: 1.000000, error: 0.000000, waveResponse: 0.314000),
    AddAiVoiceVisualMode.recognizing: AddAiVoiceVisualStateTarget(wave: 0.000000, dots: 1.000000, scale: 0.666667, error: 0.000000, waveResponse: 0.300000),
    AddAiVoiceVisualMode.success: AddAiVoiceVisualStateTarget(wave: 0.620000, dots: -1.000000, scale: 1.035000, error: 0.000000, waveResponse: 0.314000),
    AddAiVoiceVisualMode.failed: AddAiVoiceVisualStateTarget(wave: 0.720000, dots: -1.000000, scale: 0.940000, error: 1.000000, waveResponse: 0.314000),
    AddAiVoiceVisualMode.cancelled: AddAiVoiceVisualStateTarget(wave: 0.420000, dots: -1.000000, scale: 0.960000, error: 0.000000, waveResponse: 0.314000),
  },
);
