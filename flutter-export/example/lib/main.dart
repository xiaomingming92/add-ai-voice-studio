import 'package:material_ui/material_ui.dart';
import 'package:robot_voice_orb/robot_voice_orb.dart';

void main() {
  runApp(const MaterialApp(home: OrbExample()));
}

class OrbExample extends StatefulWidget {
  const OrbExample({super.key});

  @override
  State<OrbExample> createState() => _OrbExampleState();
}

class _OrbExampleState extends State<OrbExample> {
  VoiceOrbTheme theme = VoiceOrbTheme.dark;

  @override
  Widget build(BuildContext context) {
    final dark = theme == VoiceOrbTheme.dark;
    return Scaffold(
      backgroundColor: dark ? const Color(0xFF07100B) : const Color(0xFFE8EDE4),
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            RobotVoiceOrb(
              theme: theme,
              size: 180,
              interactive: true,
              level: 0.18,
            ),
            const SizedBox(height: 24),
            FilledButton(
              onPressed: () => setState(() {
                theme = dark ? VoiceOrbTheme.light : VoiceOrbTheme.dark;
              }),
              child: const Text('Switch theme'),
            ),
          ],
        ),
      ),
    );
  }
}
