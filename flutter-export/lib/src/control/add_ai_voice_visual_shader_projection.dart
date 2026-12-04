import '../model/add_ai_voice_visual_models.dart';

class AddAiVoiceVisualShaderProjection {
  const AddAiVoiceVisualShaderProjection._();

  static const int uniformFloatCount = 71;

  static List<double> project({
    required double width,
    required double height,
    required double time,
    required double level,
    required double theme,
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
    add(level.clamp(0, 1));
    add(theme);
    add(channels.press);
    add(channels.waveOpacity);
    add(channels.waveLayerOpacity);
    add(channels.wavePhase);
    add(channels.dotsResolved);
    add(channels.effectScale);
    add(channels.sharedResolved);
    add(channels.dotsAppear);
    add(channels.errorAmount);
    add(channels.organicPhase);

    add(style.margin);
    add(style.breathAmount);
    add(style.breathSpeed);
    add(style.pressScale);
    add(style.glassRefraction);
    add(style.glassHeight);
    add(style.glassHighlight);
    add(style.glassShadow);
    add(style.glassCaustic);
    add(style.projectionSoftness);
    add(style.contourAmount);
    add(style.strandLaneCount);
    add(style.strandSpectrumMix);
    add(style.waveScale);
    add(style.waveAmplitude);
    add(style.waveThickness);
    add(style.waveIntensity);
    add(style.waveAberration);
    add(style.phaseSpread);
    add(style.pathRotation);
    add(style.pathRotationVariance);
    add(style.dotGlow);
    add(style.audioGain);
    add(style.errorShake);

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
