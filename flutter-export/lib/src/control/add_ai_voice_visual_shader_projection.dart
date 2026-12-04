import '../model/add_ai_voice_visual_models.dart';

class AddAiVoiceVisualShaderProjection {
  const AddAiVoiceVisualShaderProjection._();

  static const int uniformFloatCount = 87;

  static List<double> project({
    required double width,
    required double height,
    required double backdropWidth,
    required double backdropHeight,
    required bool backdropReady,
    required double time,
    required double level,
    required double theme,
    required AddAiVoiceVisualThemeAnimation themeAnimation,
    required AddAiVoiceVisualRenderChannels channels,
    required AddAiVoiceVisualStyle style,
    required List<List<double>> colors,
    required List<double> alphas,
  }) {
    final values = <double>[];
    void add(double value) => values.add(value);

    add(width);
    add(height);
    add(time);
    final audio = level.clamp(0, 1).toDouble();
    add(audio);
    add(audio);
    add(audio);
    add(channels.sharedResolved);
    add(channels.waveLayerOpacity);
    add(channels.waveOpacity);
    add(channels.effectScale);
    add(channels.wavePhase);
    add(channels.dotsResolved);
    add(channels.dotsAppear);
    add(theme);
    add(themeAnimation.waveGain);
    add(themeAnimation.bodyAlpha);
    add(themeAnimation.rimGain);
    add(themeAnimation.centerGlow);
    add(themeAnimation.causticGlow);
    add(themeAnimation.highlightThreshold);
    add(themeAnimation.highlightCompression);
    add(channels.errorAmount);
    add(channels.organicPhase);

    add(backdropWidth);
    add(backdropHeight);
    add(width);
    add(height);
    add(width);
    add(height);
    add(0);
    add(0);
    add(style.margin);
    add((width * 0.5 - style.margin).clamp(1, width * 0.5));
    add(style.glassHeight);
    add(style.glassOpacity);
    add(1);
    add(style.glassRefraction);
    add(2.2);
    add(style.glassHighlight);
    add(style.glassShadow);
    add(style.glassCaustic);
    add(style.projectionSoftness);
    add(backdropReady ? 1 : 0);
    add(style.contourAmount);

    add(style.waveAmplitude);
    add(style.waveScale);
    add(style.waveAberration);
    add(style.waveThickness);
    add(style.waveIntensity);
    add(style.strandLaneCount);
    add(style.strandSpectrumMix);
    add(style.phaseSpread);
    add(style.pathRotation);
    add(style.pathRotationVariance);
    add(style.dotGlow);

    for (var index = 0; index < 8; index += 1) {
      final color = index < colors.length ? colors[index] : const <double>[1, 1, 1];
      add(color[0]);
      add(color[1]);
      add(color[2]);
    }
    for (var index = 0; index < 8; index += 1) {
      add(index < alphas.length ? alphas[index] : 1);
    }
    if (values.length != uniformFloatCount) {
      throw StateError(
        'Shader uniform count mismatch: ${values.length} != $uniformFloatCount',
      );
    }
    return values;
  }
}
