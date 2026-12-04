import 'dart:async';
import 'dart:ui' as ui;

import 'package:flutter/scheduler.dart';
import 'package:material_ui/material_ui.dart';

import 'exported_config.dart';
import 'src/algorithm/add_ai_voice_visual_motion.dart';
import 'src/control/add_ai_voice_visual_interaction.dart';
import 'src/control/add_ai_voice_visual_shader_projection.dart';
import 'src/model/add_ai_voice_visual_models.dart';

export 'src/model/add_ai_voice_visual_models.dart';

const AddAiVoiceVisualPalette exportedAddAiVoiceVisualPalette =
    AddAiVoiceVisualPalette(
      dark: exportedDarkPalette,
      light: exportedLightPalette,
      darkAlphas: exportedDarkPaletteAlpha,
      lightAlphas: exportedLightPaletteAlpha,
    );

class AddAiVoiceVisual extends StatefulWidget {
  const AddAiVoiceVisual({
    super.key,
    this.mode = AddAiVoiceVisualMode.idle,
    this.theme,
    this.style = defaultAddAiVoiceVisualStyle,
    this.palette = exportedAddAiVoiceVisualPalette,
    this.level = 0,
    this.size,
    this.background,
    this.interactive = false,
    this.recognitionResult = AddAiVoiceVisualRecognitionResult.success,
    this.onModeChanged,
  });

  final AddAiVoiceVisualMode mode;
  final AddAiVoiceVisualTheme? theme;
  final AddAiVoiceVisualStyle style;
  final AddAiVoiceVisualPalette palette;
  final double level;
  final double? size;
  final ui.Image? background;
  final bool interactive;
  final AddAiVoiceVisualRecognitionResult recognitionResult;
  final ValueChanged<AddAiVoiceVisualMode>? onModeChanged;

  @override
  State<AddAiVoiceVisual> createState() => _AddAiVoiceVisualState();
}

class _AddAiVoiceVisualState extends State<AddAiVoiceVisual>
    with SingleTickerProviderStateMixin {
  late final Ticker _ticker;
  late final _PaintClock _paintClock;
  late final Stopwatch _clock;
  late final _FrameClock _frameClock;
  late final AddAiVoiceVisualInteractionModel _interaction;
  late final AddAiVoiceVisualMotionEngine _motion;
  ui.FragmentProgram? _program;
  late final ui.Image _fallbackBackdrop;
  Duration? _lastPaintElapsed;
  Timer? _holdTimer;
  Timer? _transitionTimer;

  @override
  void initState() {
    super.initState();
    _fallbackBackdrop = _createFallbackBackdrop();
    _clock = Stopwatch();
    _frameClock = _FrameClock();
    _interaction = AddAiVoiceVisualInteractionModel(widget.mode);
    _motion = AddAiVoiceVisualMotionEngine(exportedAnimationPolicy)
      ..configure(
        audioGain: widget.style.audioGain,
        contourSpeed: widget.style.contourSpeed,
        contourAudioBoost: widget.style.contourAudioBoost,
      )
      ..select(widget.mode);
    _paintClock = _PaintClock();
    _ticker = createTicker(_handleTick);
    _loadShader();
  }

  void _handleTick(Duration elapsed) {
    final last = _lastPaintElapsed;
    if (last != null &&
        elapsed - last < const Duration(milliseconds: 16)) {
      return;
    }
    _lastPaintElapsed = elapsed;
    _paintClock.pulse();
  }

  @override
  void didUpdateWidget(covariant AddAiVoiceVisual oldWidget) {
    super.didUpdateWidget(oldWidget);
    _motion.configure(
      audioGain: widget.style.audioGain,
      contourSpeed: widget.style.contourSpeed,
      contourAudioBoost: widget.style.contourAudioBoost,
    );
    if (widget.mode != oldWidget.mode) {
      _clearTimers();
      _interaction.syncHostMode(widget.mode);
      _motion.select(_interaction.currentMode);
    }
  }

  Future<void> _loadShader() async {
    try {
      final program = await ui.FragmentProgram.fromAsset(
        'packages/add_ai_voice_visual/shaders/add_ai_voice_visual.frag',
      );
      if (!mounted) {
        return;
      }
      setState(() => _program = program);
      _frameClock.reset();
      _clock.start();
      _lastPaintElapsed = null;
      _ticker.start();
    } catch (_) {
      if (mounted) {
        setState(() => _program = null);
      }
    }
  }

  @override
  void dispose() {
    _clearTimers();
    _ticker.dispose();
    _paintClock.dispose();
    _clock.stop();
    _fallbackBackdrop.dispose();
    super.dispose();
  }

  AddAiVoiceVisualTheme _resolvedTheme() {
    return widget.theme ??
        (exportedThemeValue >= 0.5
            ? AddAiVoiceVisualTheme.light
            : AddAiVoiceVisualTheme.dark);
  }

  ui.Image _createFallbackBackdrop() {
    final recorder = ui.PictureRecorder();
    final canvas = Canvas(recorder);
    canvas.drawRect(
      const Rect.fromLTWH(0, 0, 1, 1),
      Paint()..color = const Color(0xFF08110D),
    );
    return recorder.endRecording().toImageSync(1, 1);
  }

  void _clearTimers() {
    _holdTimer?.cancel();
    _transitionTimer?.cancel();
  }

  void _scheduleTransition(int milliseconds, VoidCallback callback) {
    _transitionTimer?.cancel();
    _transitionTimer = Timer(Duration(milliseconds: milliseconds), () {
      if (mounted) {
        callback();
      }
    });
  }

  void _commitInteractionChange(bool changed) {
    if (!changed) {
      return;
    }
    final mode = _interaction.currentMode;
    setState(() {});
    _motion
      ..setPressed(_interaction.pressed)
      ..select(mode);
    widget.onModeChanged?.call(mode);
  }

  void _handlePointerDown(PointerDownEvent _) {
    if (!widget.interactive) {
      return;
    }
    _clearTimers();
    _commitInteractionChange(_interaction.pointerDown());
    _holdTimer = Timer(
      Duration(
        milliseconds: widget.style.holdMs.round().clamp(180, 700),
      ),
      () {
        _commitInteractionChange(_interaction.holdThresholdReached());
      },
    );
  }

  void _handlePointerUp(PointerUpEvent _) {
    if (!widget.interactive) {
      return;
    }
    _holdTimer?.cancel();
    _commitInteractionChange(_interaction.pointerUp());
    if (_interaction.currentMode != AddAiVoiceVisualMode.recognizing) {
      return;
    }
    _scheduleTransition(
      widget.style.thinkingMs.round().clamp(500, 2500),
      () {
        final succeeded =
            widget.recognitionResult ==
            AddAiVoiceVisualRecognitionResult.success;
        _commitInteractionChange(
          succeeded
              ? _interaction.recognitionSucceeded()
              : _interaction.recognitionFailed(),
        );
        _scheduleTransition(
          (succeeded ? widget.style.successMs : widget.style.errorMs)
              .round()
              .clamp(300, 3000),
          () => _commitInteractionChange(_interaction.settle()),
        );
      },
    );
  }

  void _handlePointerCancel(PointerCancelEvent _) {
    if (!widget.interactive) {
      return;
    }
    _clearTimers();
    _commitInteractionChange(_interaction.cancel());
    _scheduleTransition(
      widget.style.cancelMs.round().clamp(300, 1500),
      () => _commitInteractionChange(_interaction.settle()),
    );
  }

  @override
  Widget build(BuildContext context) {
    final mode = _interaction.currentMode;
    final theme = _resolvedTheme();
    final visualEntitySize = (widget.size ?? widget.style.visualEntityDiameter)
        .clamp(72, 1024)
        .toDouble();
    final surfaceSize = visualEntitySize + widget.style.margin * 2;
    final visualEntity = RepaintBoundary(
      child: CustomPaint(
        isComplex: true,
        willChange: true,
        size: Size.square(surfaceSize),
        painter: _AiVisualEntityPainter(
          program: _program,
          repaint: _paintClock,
          clock: _clock,
          frameClock: _frameClock,
          mode: mode,
          theme: theme,
          style: widget.style,
          palette: widget.palette,
          level: widget.level,
          backdrop: widget.background,
          fallbackBackdrop: _fallbackBackdrop,
          pressed: _interaction.pressed,
          motion: _motion,
        ),
      ),
    );
    if (!widget.interactive) {
      return visualEntity;
    }
    return Listener(
      behavior: HitTestBehavior.opaque,
      onPointerDown: _handlePointerDown,
      onPointerUp: _handlePointerUp,
      onPointerCancel: _handlePointerCancel,
      child: visualEntity,
    );
  }
}

class _PaintClock extends ChangeNotifier {
  void pulse() {
    notifyListeners();
  }
}

class _FrameClock {
  int? _lastMicros;

  void reset() {
    _lastMicros = null;
  }

  double deltaSeconds(int micros) {
    final previous = _lastMicros;
    _lastMicros = micros;
    if (previous == null || micros <= previous) {
      return 0;
    }
    return (micros - previous) / Duration.microsecondsPerSecond;
  }
}

class _AiVisualEntityPainter extends CustomPainter {
  _AiVisualEntityPainter({
    required this.program,
    required Listenable repaint,
    required this.clock,
    required this.frameClock,
    required this.mode,
    required this.theme,
    required this.style,
    required this.palette,
    required this.level,
    required this.backdrop,
    required this.fallbackBackdrop,
    required this.pressed,
    required this.motion,
  }) : super(repaint: repaint);

  final ui.FragmentProgram? program;
  final Stopwatch clock;
  final _FrameClock frameClock;
  final AddAiVoiceVisualMode mode;
  final AddAiVoiceVisualTheme theme;
  final AddAiVoiceVisualStyle style;
  final AddAiVoiceVisualPalette palette;
  final double level;
  final ui.Image? backdrop;
  final ui.Image fallbackBackdrop;
  final bool pressed;
  final AddAiVoiceVisualMotionEngine motion;

  @override
  void paint(Canvas canvas, Size size) {
    final currentProgram = program;
    if (currentProgram == null || size.isEmpty) {
      return;
    }
    motion
      ..configure(
        audioGain: style.audioGain,
        contourSpeed: style.contourSpeed,
        contourAudioBoost: style.contourAudioBoost,
      )
      ..setPressed(pressed)
      ..select(mode);
    final elapsedMicros = clock.elapsedMicroseconds;
    final channels = motion.step(
      frameClock.deltaSeconds(elapsedMicros),
      level,
    );
    final activeBackdrop = backdrop ?? fallbackBackdrop;
    final uniforms = AddAiVoiceVisualShaderProjection.project(
      width: size.width,
      height: size.height,
      backdropWidth: activeBackdrop.width.toDouble(),
      backdropHeight: activeBackdrop.height.toDouble(),
      backdropReady: backdrop != null,
      time: elapsedMicros / Duration.microsecondsPerSecond,
      level: level,
      theme: theme == AddAiVoiceVisualTheme.light ? 1 : 0,
      themeAnimation: theme == AddAiVoiceVisualTheme.light
          ? exportedLightThemeAnimation
          : exportedDarkThemeAnimation,
      channels: channels,
      style: style,
      colors: palette.colorsFor(theme),
      alphas: palette.alphasFor(theme),
    );
    final shader = currentProgram.fragmentShader();
    shader.setImageSampler(0, activeBackdrop);
    for (var index = 0; index < uniforms.length; index += 1) {
      shader.setFloat(index, uniforms[index]);
    }
    final paint = Paint()..shader = shader;
    canvas.drawRect(Offset.zero & size, paint);
  }

  @override
  bool shouldRepaint(covariant _AiVisualEntityPainter oldDelegate) {
    return oldDelegate.program != program ||
        oldDelegate.mode != mode ||
        oldDelegate.theme != theme ||
        oldDelegate.style != style ||
        oldDelegate.palette != palette ||
        oldDelegate.level != level ||
        oldDelegate.backdrop != backdrop ||
        oldDelegate.pressed != pressed;
  }
}
