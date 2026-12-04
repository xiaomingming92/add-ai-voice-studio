enum AddAiVoiceVisualMode {
  idle,
  holding,
  listening,
  recognizing,
  success,
  failed,
  cancelled,
}

enum AddAiVoiceVisualTheme { dark, light }

enum AddAiVoiceVisualRecognitionResult { success, failure }

enum AddAiVoiceVisualMotionKind { wave, dots, scale, press, error }

class AddAiVoiceVisualPalette {
  const AddAiVoiceVisualPalette({
    required this.dark,
    required this.light,
    required this.darkAlphas,
    required this.lightAlphas,
  });

  final List<List<double>> dark;
  final List<List<double>> light;
  final List<double> darkAlphas;
  final List<double> lightAlphas;

  List<List<double>> colorsFor(AddAiVoiceVisualTheme theme) {
    return theme == AddAiVoiceVisualTheme.light ? light : dark;
  }

  List<double> alphasFor(AddAiVoiceVisualTheme theme) {
    return theme == AddAiVoiceVisualTheme.light ? lightAlphas : darkAlphas;
  }
}

class AddAiVoiceVisualThemeAnimation {
  const AddAiVoiceVisualThemeAnimation({
    required this.waveGain,
    required this.bodyAlpha,
    required this.rimGain,
    required this.centerGlow,
    required this.causticGlow,
    required this.highlightThreshold,
    required this.highlightCompression,
  });

  final double waveGain;
  final double bodyAlpha;
  final double rimGain;
  final double centerGlow;
  final double causticGlow;
  final double highlightThreshold;
  final double highlightCompression;
}

class AddAiVoiceVisualStyle {
  const AddAiVoiceVisualStyle({
    required this.visualEntityDiameter,
    required this.visualEntityBottom,
    required this.margin,
    required this.breathAmount,
    required this.breathSpeed,
    required this.pressScale,
    required this.glassRefraction,
    required this.glassHeight,
    required this.glassOpacity,
    required this.glassHighlight,
    required this.glassShadow,
    required this.glassCaustic,
    required this.projectionSoftness,
    required this.contourAmount,
    required this.contourSpeed,
    required this.contourAudioBoost,
    required this.strandLaneCount,
    required this.strandSpectrumMix,
    required this.waveScale,
    required this.waveAmplitude,
    required this.waveThickness,
    required this.waveIntensity,
    required this.waveAberration,
    required this.phaseSpread,
    required this.pathRotation,
    required this.pathRotationVariance,
    required this.dotGlow,
    required this.audioGain,
    required this.holdMs,
    required this.thinkingMs,
    required this.successMs,
    required this.errorMs,
    required this.cancelMs,
    required this.errorShake,
  });

  final double visualEntityDiameter;
  final double visualEntityBottom;
  final double margin;
  final double breathAmount;
  final double breathSpeed;
  final double pressScale;
  final double glassRefraction;
  final double glassHeight;
  final double glassOpacity;
  final double glassHighlight;
  final double glassShadow;
  final double glassCaustic;
  final double projectionSoftness;
  final double contourAmount;
  final double contourSpeed;
  final double contourAudioBoost;
  final double strandLaneCount;
  final double strandSpectrumMix;
  final double waveScale;
  final double waveAmplitude;
  final double waveThickness;
  final double waveIntensity;
  final double waveAberration;
  final double phaseSpread;
  final double pathRotation;
  final double pathRotationVariance;
  final double dotGlow;
  final double audioGain;
  final double holdMs;
  final double thinkingMs;
  final double successMs;
  final double errorMs;
  final double cancelMs;
  final double errorShake;
}

class AddAiVoiceVisualMotionProfile {
  const AddAiVoiceVisualMotionProfile({
    required this.response,
    required this.dampingRatio,
  });

  final double response;
  final double dampingRatio;
}

class AddAiVoiceVisualStateTarget {
  const AddAiVoiceVisualStateTarget({
    required this.wave,
    required this.dots,
    required this.scale,
    required this.error,
    required this.waveResponse,
  });

  final double wave;
  final double dots;
  final double scale;
  final double error;
  final double waveResponse;
}

class AddAiVoiceVisualAnimationPolicy {
  const AddAiVoiceVisualAnimationPolicy({
    required this.substepHz,
    required this.maxFrameDt,
    required this.phaseWrap,
    required this.contourWrap,
    required this.waveSpeedBase,
    required this.waveSpeedAudio,
    required this.motions,
    required this.states,
  });

  final double substepHz;
  final double maxFrameDt;
  final double phaseWrap;
  final double contourWrap;
  final double waveSpeedBase;
  final double waveSpeedAudio;
  final Map<AddAiVoiceVisualMotionKind, AddAiVoiceVisualMotionProfile>
  motions;
  final Map<AddAiVoiceVisualMode, AddAiVoiceVisualStateTarget> states;
}

class AddAiVoiceVisualRenderChannels {
  const AddAiVoiceVisualRenderChannels({
    required this.waveOpacity,
    required this.waveLayerOpacity,
    required this.wavePhase,
    required this.dotsResolved,
    required this.effectScale,
    required this.sharedResolved,
    required this.dotsAppear,
    required this.press,
    required this.errorAmount,
    required this.organicPhase,
  });

  static const AddAiVoiceVisualRenderChannels initial =
      AddAiVoiceVisualRenderChannels(
        waveOpacity: 1,
        waveLayerOpacity: 0.98,
        wavePhase: 0,
        dotsResolved: -1,
        effectScale: 1,
        sharedResolved: 1,
        dotsAppear: 0,
        press: 0,
        errorAmount: 0,
        organicPhase: 0,
      );

  final double waveOpacity;
  final double waveLayerOpacity;
  final double wavePhase;
  final double dotsResolved;
  final double effectScale;
  final double sharedResolved;
  final double dotsAppear;
  final double press;
  final double errorAmount;
  final double organicPhase;
}
