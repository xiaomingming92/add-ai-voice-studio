import 'dart:async';
import 'dart:ui' as ui;

import 'package:material_ui/material_ui.dart';

import 'exported_config.dart';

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

class AddAiVoiceVisualPalette {
  const AddAiVoiceVisualPalette(this.colors, [this.alphas = const <double>[]]);

  final List<List<double>> colors;
  final List<double> alphas;
}

const AddAiVoiceVisualPalette exportedAddAiVoiceVisualPalette =
    AddAiVoiceVisualPalette(exportedPalette, exportedPaletteAlpha);

class AddAiVoiceVisual extends StatefulWidget {
  const AddAiVoiceVisual({
    super.key,
    this.mode = AddAiVoiceVisualMode.idle,
    this.theme,
    this.style = defaultAddAiVoiceVisualStyle,
    this.palette = exportedAddAiVoiceVisualPalette,
    this.level = 0,
    this.size = 132,
    this.interactive = false,
    this.onModeChanged,
  });

  final AddAiVoiceVisualMode mode;
  final AddAiVoiceVisualTheme? theme;
  final AddAiVoiceVisualStyle style;
  final AddAiVoiceVisualPalette palette;
  final double level;
  final double size;
  final bool interactive;
  final ValueChanged<AddAiVoiceVisualMode>? onModeChanged;

  @override
  State<AddAiVoiceVisual> createState() => _AddAiVoiceVisualState();
}

class _AddAiVoiceVisualState extends State<AddAiVoiceVisual>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ticker;
  late final Stopwatch _clock;
  ui.FragmentProgram? _program;
  AddAiVoiceVisualMode? _gestureMode;

  @override
  void initState() {
    super.initState();
    _clock = Stopwatch()..start();
    _ticker = AnimationController(
      vsync: this,
      duration: const Duration(hours: 1),
    )..repeat();
    _loadShader();
  }

  Future<void> _loadShader() async {
    final program = await ui.FragmentProgram.fromAsset(
      'packages/add_ai_voice_visual/shaders/add_ai_voice_visual.frag',
    );
    if (mounted) {
      setState(() => _program = program);
    }
  }

  @override
  void dispose() {
    _ticker.dispose();
    _clock.stop();
    super.dispose();
  }

  void _setGestureMode(AddAiVoiceVisualMode? mode) {
    setState(() => _gestureMode = mode);
    if (mode != null) {
      widget.onModeChanged?.call(mode);
    }
  }

  @override
  Widget build(BuildContext context) {
    final mode = _gestureMode ?? widget.mode;
    final theme =
        widget.theme ??
        (exportedThemeValue >= 0.5
            ? AddAiVoiceVisualTheme.light
            : AddAiVoiceVisualTheme.dark);
    final visualEntity = RepaintBoundary(
      child: CustomPaint(
        size: Size.square(widget.size),
        painter: _AiVisualEntityPainter(
          program: _program,
          repaint: _ticker,
          clock: _clock,
          mode: mode,
          theme: theme,
          style: widget.style,
          palette: widget.palette,
          level: widget.level,
        ),
      ),
    );
    if (!widget.interactive) {
      return visualEntity;
    }
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onLongPressStart: (_) => _setGestureMode(AddAiVoiceVisualMode.listening),
      onLongPressEnd: (_) {
        _setGestureMode(AddAiVoiceVisualMode.recognizing);
        Timer(const Duration(milliseconds: 900), () {
          if (mounted) {
            _setGestureMode(AddAiVoiceVisualMode.idle);
          }
        });
      },
      onLongPressCancel: () => _setGestureMode(AddAiVoiceVisualMode.idle),
      child: visualEntity,
    );
  }
}

class _AiVisualEntityPainter extends CustomPainter {
  _AiVisualEntityPainter({
    required this.program,
    required Listenable repaint,
    required this.clock,
    required this.mode,
    required this.theme,
    required this.style,
    required this.palette,
    required this.level,
  }) : super(repaint: repaint);

  final ui.FragmentProgram? program;
  final Stopwatch clock;
  final AddAiVoiceVisualMode mode;
  final AddAiVoiceVisualTheme theme;
  final AddAiVoiceVisualStyle style;
  final AddAiVoiceVisualPalette palette;
  final double level;

  static const Map<AddAiVoiceVisualMode, double> _modeValues = {
    AddAiVoiceVisualMode.idle: 0,
    AddAiVoiceVisualMode.holding: 1,
    AddAiVoiceVisualMode.listening: 2,
    AddAiVoiceVisualMode.recognizing: 3,
    AddAiVoiceVisualMode.success: 4,
    AddAiVoiceVisualMode.failed: 5,
    AddAiVoiceVisualMode.cancelled: 6,
  };

  @override
  void paint(Canvas canvas, Size size) {
    final currentProgram = program;
    if (currentProgram == null || size.isEmpty) {
      return;
    }
    final shader = currentProgram.fragmentShader();
    var index = 0;
    void setFloat(double value) => shader.setFloat(index++, value);

    setFloat(size.width);
    setFloat(size.height);
    setFloat(clock.elapsedMicroseconds / 1000000);
    setFloat(_modeValues[mode] ?? 0);
    setFloat(theme == AddAiVoiceVisualTheme.light ? 1 : 0);
    setFloat(level.clamp(0, 1));
    setFloat(style.contourAmount);
    setFloat(style.strandLaneCount);
    setFloat(style.strandSpectrumMix);
    setFloat(style.pathRotation);
    setFloat(style.pathRotationVariance);
    setFloat(style.phaseSpread);
    setFloat(style.waveAmplitude);
    for (final color in palette.colors.take(8)) {
      setFloat(color[0]);
      setFloat(color[1]);
      setFloat(color[2]);
    }
    for (var index = 0; index < 8; index += 1) {
      setFloat(index < palette.alphas.length ? palette.alphas[index] : 1);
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
        oldDelegate.level != level;
  }
}
