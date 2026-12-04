import 'dart:async';
import 'dart:ui' as ui;

import 'package:material_ui/material_ui.dart';

import 'exported_config.dart';

enum VoiceOrbMode { idle, listening, thinking, error }

enum VoiceOrbTheme { dark, light }

class VoiceOrbPalette {
  const VoiceOrbPalette(this.colors);

  final List<List<double>> colors;
}

const VoiceOrbPalette exportedVoiceOrbPalette = VoiceOrbPalette(
  exportedPalette,
);

class RobotVoiceOrb extends StatefulWidget {
  const RobotVoiceOrb({
    super.key,
    this.mode = VoiceOrbMode.idle,
    this.theme = VoiceOrbTheme.dark,
    this.palette = exportedVoiceOrbPalette,
    this.level = 0,
    this.size = 132,
    this.interactive = false,
    this.onModeChanged,
  });

  final VoiceOrbMode mode;
  final VoiceOrbTheme theme;
  final VoiceOrbPalette palette;
  final double level;
  final double size;
  final bool interactive;
  final ValueChanged<VoiceOrbMode>? onModeChanged;

  @override
  State<RobotVoiceOrb> createState() => _RobotVoiceOrbState();
}

class _RobotVoiceOrbState extends State<RobotVoiceOrb>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ticker;
  late final Stopwatch _clock;
  ui.FragmentProgram? _program;
  VoiceOrbMode? _gestureMode;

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
      'packages/robot_voice_orb/shaders/voice_orb.frag',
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

  void _setGestureMode(VoiceOrbMode? mode) {
    setState(() => _gestureMode = mode);
    if (mode != null) {
      widget.onModeChanged?.call(mode);
    }
  }

  @override
  Widget build(BuildContext context) {
    final mode = _gestureMode ?? widget.mode;
    final orb = RepaintBoundary(
      child: CustomPaint(
        size: Size.square(widget.size),
        painter: _VoiceOrbPainter(
          program: _program,
          repaint: _ticker,
          clock: _clock,
          mode: mode,
          theme: widget.theme,
          palette: widget.palette,
          level: widget.level,
        ),
      ),
    );
    if (!widget.interactive) {
      return orb;
    }
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onLongPressStart: (_) => _setGestureMode(VoiceOrbMode.listening),
      onLongPressEnd: (_) {
        _setGestureMode(VoiceOrbMode.thinking);
        Timer(const Duration(milliseconds: 900), () {
          if (mounted) {
            _setGestureMode(VoiceOrbMode.idle);
          }
        });
      },
      onLongPressCancel: () => _setGestureMode(VoiceOrbMode.idle),
      child: orb,
    );
  }
}

class _VoiceOrbPainter extends CustomPainter {
  _VoiceOrbPainter({
    required this.program,
    required Listenable repaint,
    required this.clock,
    required this.mode,
    required this.theme,
    required this.palette,
    required this.level,
  }) : super(repaint: repaint);

  final ui.FragmentProgram? program;
  final Stopwatch clock;
  final VoiceOrbMode mode;
  final VoiceOrbTheme theme;
  final VoiceOrbPalette palette;
  final double level;

  static const Map<VoiceOrbMode, double> _modeValues = {
    VoiceOrbMode.idle: 0,
    VoiceOrbMode.listening: 1,
    VoiceOrbMode.thinking: 2,
    VoiceOrbMode.error: 3,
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
    setFloat(theme == VoiceOrbTheme.light ? 1 : 0);
    setFloat(level.clamp(0, 1));
    setFloat(exportedContourAmount);
    setFloat(exportedStrandLaneCount);
    setFloat(exportedStrandSpectrumMix);
    setFloat(exportedPathRotation);
    setFloat(exportedPathRotationVariance);
    setFloat(exportedPhaseSpread);
    setFloat(exportedWaveAmplitude);
    for (final color in palette.colors.take(8)) {
      setFloat(color[0]);
      setFloat(color[1]);
      setFloat(color[2]);
    }

    final paint = Paint()..shader = shader;
    canvas.drawRect(Offset.zero & size, paint);
  }

  @override
  bool shouldRepaint(covariant _VoiceOrbPainter oldDelegate) {
    return oldDelegate.program != program ||
        oldDelegate.mode != mode ||
        oldDelegate.theme != theme ||
        oldDelegate.palette != palette ||
        oldDelegate.level != level;
  }
}
