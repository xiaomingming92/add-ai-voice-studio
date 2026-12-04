import 'src/model/add_ai_voice_visual_models.dart';

// Generated from accepted artifact snapshot.
const double exportedThemeValue = 0.0;

const AddAiVoiceVisualStyle defaultAddAiVoiceVisualStyle =
    AddAiVoiceVisualStyle(
      visualEntityDiameter: 92.0000,
      visualEntityBottom: 88.0000,
      margin: 16.0000,
      breathAmount: 0.0380,
      breathSpeed: 1.4000,
      pressScale: 0.0180,
      glassRefraction: -44.0000,
      glassHeight: 16.0000,
      glassHighlight: 0.7800,
      glassShadow: 0.3400,
      glassCaustic: 1.2000,
      projectionSoftness: 4.2000,
      contourAmount: 0.0460,
      contourSpeed: 0.3200,
      contourAudioBoost: 4.0000,
      strandLaneCount: 7.0000,
      strandSpectrumMix: 0.0000,
      waveScale: 0.9000,
      waveAmplitude: 0.2200,
      waveThickness: 3.0000,
      waveIntensity: 2.0000,
      waveAberration: 2.6000,
      phaseSpread: 0.7200,
      pathRotation: 0.7200,
      pathRotationVariance: 0.5500,
      dotGlow: 0.0550,
      audioGain: 0.4800,
      holdMs: 300.0000,
      thinkingMs: 1000.0000,
      successMs: 900.0000,
      errorMs: 1800.0000,
      cancelMs: 600.0000,
      errorShake: 3.0000,
    );

const List<List<double>> exportedDarkPalette = <List<double>>[
  <double>[0.000, 0.612, 0.871],
  <double>[1.000, 0.404, 0.122],
  <double>[0.373, 0.145, 0.624],
  <double>[0.267, 0.839, 0.173],
  <double>[0.855, 0.094, 0.514],
  <double>[0.000, 0.565, 0.855],
  <double>[0.700, 0.700, 0.700],
  <double>[0.200, 0.200, 0.200],
];
const List<List<double>> exportedLightPalette = <List<double>>[
  <double>[0.000, 0.612, 0.871],
  <double>[1.000, 0.404, 0.122],
  <double>[0.373, 0.145, 0.624],
  <double>[0.267, 0.839, 0.173],
  <double>[0.855, 0.094, 0.514],
  <double>[0.000, 0.565, 0.855],
  <double>[0.700, 0.700, 0.700],
  <double>[0.200, 0.200, 0.200],
];
const List<double> exportedDarkPaletteAlpha = <double>[1, 1, 1, 1, 1, 1, 1, 1];
const List<double> exportedLightPaletteAlpha = <double>[1, 1, 1, 1, 1, 1, 1, 1];

const AddAiVoiceVisualAnimationPolicy exportedAnimationPolicy =
    AddAiVoiceVisualAnimationPolicy(
      substepHz: 120.000000,
      maxFrameDt: 0.050000,
      phaseWrap: 62.831853,
      contourWrap: 6283.185307,
      waveSpeedBase: -2.500000,
      waveSpeedAudio: -12.000000,
      motions: <AddAiVoiceVisualMotionKind, AddAiVoiceVisualMotionProfile>{
        AddAiVoiceVisualMotionKind.wave: AddAiVoiceVisualMotionProfile(
          response: 0.314000,
          dampingRatio: 1.000000,
        ),
        AddAiVoiceVisualMotionKind.dots: AddAiVoiceVisualMotionProfile(
          response: 0.500000,
          dampingRatio: 0.850000,
        ),
        AddAiVoiceVisualMotionKind.scale: AddAiVoiceVisualMotionProfile(
          response: 0.500000,
          dampingRatio: 1.000000,
        ),
        AddAiVoiceVisualMotionKind.press: AddAiVoiceVisualMotionProfile(
          response: 0.200000,
          dampingRatio: 1.000000,
        ),
        AddAiVoiceVisualMotionKind.error: AddAiVoiceVisualMotionProfile(
          response: 0.180000,
          dampingRatio: 0.900000,
        ),
      },
      states: <AddAiVoiceVisualMode, AddAiVoiceVisualStateTarget>{
        AddAiVoiceVisualMode.idle: AddAiVoiceVisualStateTarget(
          wave: 1.000000,
          dots: -1.000000,
          scale: 1.000000,
          error: 0.000000,
          waveResponse: 0.314000,
        ),
        AddAiVoiceVisualMode.holding: AddAiVoiceVisualStateTarget(
          wave: 0.940000,
          dots: -1.000000,
          scale: 0.985000,
          error: 0.000000,
          waveResponse: 0.314000,
        ),
        AddAiVoiceVisualMode.listening: AddAiVoiceVisualStateTarget(
          wave: 1.000000,
          dots: -1.000000,
          scale: 1.000000,
          error: 0.000000,
          waveResponse: 0.314000,
        ),
        AddAiVoiceVisualMode.recognizing: AddAiVoiceVisualStateTarget(
          wave: 0.000000,
          dots: 1.000000,
          scale: 0.666667,
          error: 0.000000,
          waveResponse: 0.300000,
        ),
        AddAiVoiceVisualMode.success: AddAiVoiceVisualStateTarget(
          wave: 0.620000,
          dots: -1.000000,
          scale: 1.035000,
          error: 0.000000,
          waveResponse: 0.314000,
        ),
        AddAiVoiceVisualMode.failed: AddAiVoiceVisualStateTarget(
          wave: 0.720000,
          dots: -1.000000,
          scale: 0.940000,
          error: 1.000000,
          waveResponse: 0.314000,
        ),
        AddAiVoiceVisualMode.cancelled: AddAiVoiceVisualStateTarget(
          wave: 0.420000,
          dots: -1.000000,
          scale: 0.960000,
          error: 0.000000,
          waveResponse: 0.314000,
        ),
      },
    );
