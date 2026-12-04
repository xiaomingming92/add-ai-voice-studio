import 'package:add_ai_voice_visual/exported_config.dart';
import 'package:add_ai_voice_visual/src/algorithm/add_ai_voice_visual_motion.dart';
import 'package:add_ai_voice_visual/src/control/add_ai_voice_visual_interaction.dart';
import 'package:add_ai_voice_visual/src/control/add_ai_voice_visual_shader_projection.dart';
import 'package:add_ai_voice_visual/src/model/add_ai_voice_visual_models.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('interaction control owns transient states and returns to host mode', () {
    final interaction = AddAiVoiceVisualInteractionModel(
      AddAiVoiceVisualMode.idle,
    );

    expect(interaction.pointerDown(), isTrue);
    expect(interaction.currentMode, AddAiVoiceVisualMode.holding);
    expect(interaction.holdThresholdReached(), isTrue);
    expect(interaction.currentMode, AddAiVoiceVisualMode.listening);
    expect(interaction.pointerUp(), isTrue);
    expect(interaction.currentMode, AddAiVoiceVisualMode.recognizing);
    expect(interaction.recognitionSucceeded(), isTrue);
    expect(interaction.currentMode, AddAiVoiceVisualMode.success);
    expect(interaction.settle(), isTrue);
    expect(interaction.currentMode, AddAiVoiceVisualMode.idle);
  });

  test('host mode change clears a stale gesture state', () {
    final interaction = AddAiVoiceVisualInteractionModel(
      AddAiVoiceVisualMode.idle,
    );
    interaction.pointerDown();
    interaction.holdThresholdReached();

    expect(
      interaction.syncHostMode(AddAiVoiceVisualMode.failed),
      isTrue,
    );
    expect(interaction.currentMode, AddAiVoiceVisualMode.failed);
    expect(interaction.pressed, isFalse);
  });

  test('motion algorithm produces all seven state projections', () {
    for (final mode in AddAiVoiceVisualMode.values) {
      final motion = AddAiVoiceVisualMotionEngine(exportedAnimationPolicy)
        ..select(mode);
      final channels = motion.step(0.2, 0.25);
      expect(channels.effectScale.isFinite, isTrue);
      expect(channels.wavePhase.isFinite, isTrue);
      expect(channels.organicPhase.isFinite, isTrue);
    }
  });

  test('shader projection includes all parameters, palette and alpha', () {
    final values = AddAiVoiceVisualShaderProjection.project(
      width: 180,
      height: 180,
      backdropWidth: 430,
      backdropHeight: 900,
      backdropReady: true,
      time: 2,
      level: 0.4,
      theme: 1,
      themeAnimation: exportedLightThemeAnimation,
      channels: AddAiVoiceVisualRenderChannels.initial,
      style: defaultAddAiVoiceVisualStyle,
      colors: exportedLightPalette,
      alphas: exportedLightPaletteAlpha,
    );

    expect(values, hasLength(AddAiVoiceVisualShaderProjection.uniformFloatCount));
    expect(exportedLightPalette, hasLength(8));
    expect(exportedLightPaletteAlpha, hasLength(8));
  });
}
