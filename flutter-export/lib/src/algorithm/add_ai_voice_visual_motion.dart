import 'dart:math' as math;

import '../model/add_ai_voice_visual_models.dart';

class _DampedChannel {
  _DampedChannel({
    required double value,
    required AddAiVoiceVisualMotionProfile profile,
    required this.fixedStep,
    required this.maxFrameStep,
  }) : value = value,
       target = value,
       response = profile.response,
       dampingRatio = profile.dampingRatio;

  double value;
  double velocity = 0;
  double target;
  double response;
  double dampingRatio;
  final double fixedStep;
  final double maxFrameStep;

  void tune(double nextResponse, double nextDampingRatio) {
    response = math.max(nextResponse, 0.0001);
    dampingRatio = math.max(nextDampingRatio, 0);
  }

  void moveTo(double nextTarget) {
    target = nextTarget;
  }

  double advance(double duration) {
    var remaining = duration.clamp(0, maxFrameStep);
    if (remaining <= 0) {
      return value;
    }
    while (remaining > 0) {
      final step = math.min(remaining, fixedStep);
      final angularFrequency = math.pi * 2 / response;
      final springForce =
          (target - value) * angularFrequency * angularFrequency;
      final dampingForce = velocity * 2 * dampingRatio * angularFrequency;
      velocity += (springForce - dampingForce) * step;
      value += velocity * step;
      remaining -= step;
    }
    return value;
  }
}

class AddAiVoiceVisualMotionEngine {
  AddAiVoiceVisualMotionEngine(this.policy)
    : _mode = AddAiVoiceVisualMode.idle {
    final idle = policy.states[AddAiVoiceVisualMode.idle];
    if (idle == null) {
      throw StateError('Missing idle animation target');
    }
    _wave = _channel(policy, AddAiVoiceVisualMotionKind.wave, idle);
    _dots = _channel(policy, AddAiVoiceVisualMotionKind.dots, idle);
    _scale = _channel(policy, AddAiVoiceVisualMotionKind.scale, idle);
    _press = _channel(
      policy,
      AddAiVoiceVisualMotionKind.press,
      null,
      initialValue: 0,
    );
    _error = _channel(policy, AddAiVoiceVisualMotionKind.error, idle);
  }

  final AddAiVoiceVisualAnimationPolicy policy;
  late final _DampedChannel _wave;
  late final _DampedChannel _dots;
  late final _DampedChannel _scale;
  late final _DampedChannel _press;
  late final _DampedChannel _error;
  AddAiVoiceVisualMode _mode;
  double _audioGain = 0.48;
  double _wavePhase = 0;
  double _organicPhase = 0;
  AddAiVoiceVisualRenderChannels _channels =
      AddAiVoiceVisualRenderChannels.initial;

  static _DampedChannel _channel(
    AddAiVoiceVisualAnimationPolicy policy,
    AddAiVoiceVisualMotionKind kind,
    AddAiVoiceVisualStateTarget? target, {
    double? initialValue,
  }) {
    final value = initialValue ?? _targetValue(target!, kind);
    final profile = policy.motions[kind];
    if (profile == null) {
      throw StateError('Missing motion profile for $kind');
    }
    return _DampedChannel(
      value: value,
      profile: profile,
      fixedStep: 1 / policy.substepHz,
      maxFrameStep: policy.maxFrameDt,
    );
  }

  static double _targetValue(
    AddAiVoiceVisualStateTarget target,
    AddAiVoiceVisualMotionKind kind,
  ) {
    return switch (kind) {
      AddAiVoiceVisualMotionKind.wave => target.wave,
      AddAiVoiceVisualMotionKind.dots => target.dots,
      AddAiVoiceVisualMotionKind.scale => target.scale,
      AddAiVoiceVisualMotionKind.press => 0,
      AddAiVoiceVisualMotionKind.error => target.error,
    };
  }

  static double _clampUnit(double value) {
    return value.clamp(0, 1);
  }

  void configure({
    required double audioGain,
    required double contourSpeed,
    required double contourAudioBoost,
  }) {
    _audioGain = audioGain;
    _contourSpeed = contourSpeed;
    _contourAudioBoost = contourAudioBoost;
  }

  double _contourSpeed = 0.32;
  double _contourAudioBoost = 4;

  void select(AddAiVoiceVisualMode mode) {
    final target = policy.states[mode];
    if (target == null) {
      return;
    }
    if (mode != _mode) {
      _mode = mode;
      final waveProfile = policy.motions[AddAiVoiceVisualMotionKind.wave];
      if (waveProfile != null) {
        _wave.tune(target.waveResponse, waveProfile.dampingRatio);
      }
    }
    _wave.moveTo(target.wave);
    _dots.moveTo(target.dots);
    _scale.moveTo(target.scale);
    _error.moveTo(target.error);
  }

  void setPressed(bool pressed) {
    _press.moveTo(pressed ? 1 : 0);
  }

  AddAiVoiceVisualRenderChannels step(double duration, double level) {
    if (duration <= 0) {
      return _channels;
    }
    final wave = _wave.advance(duration);
    final dots = _dots.advance(duration);
    final scale = _scale.advance(duration);
    final press = _press.advance(duration);
    final error = _error.advance(duration);
    final audio = _clampUnit(level * _audioGain);
    _wavePhase =
        (_wavePhase -
            (policy.waveSpeedBase + audio * policy.waveSpeedAudio.abs()) *
                duration) %
        policy.phaseWrap;
    if (_wavePhase < 0) {
      _wavePhase += policy.phaseWrap;
    }
    final contourSpeed =
        _contourSpeed * (0.75 + audio * _contourAudioBoost);
    _organicPhase = (_organicPhase + contourSpeed * duration) % policy.contourWrap;
    _channels = AddAiVoiceVisualRenderChannels(
      waveOpacity: wave,
      waveLayerOpacity: 0.98 * _clampUnit(wave),
      wavePhase: _wavePhase,
      dotsResolved: dots,
      effectScale: scale,
      sharedResolved: math.max(
        0,
        math.max(math.min(1, wave), math.min(1, dots)),
      ),
      dotsAppear: _clampUnit(dots),
      press: press,
      errorAmount: _clampUnit(error),
      organicPhase: _organicPhase,
    );
    return _channels;
  }
}
