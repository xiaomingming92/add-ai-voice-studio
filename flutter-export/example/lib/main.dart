import 'package:add_ai_voice_visual/add_ai_voice_visual.dart';
import 'package:material_ui/material_ui.dart';

void main() {
  runApp(const MaterialApp(home: AiVisualEntityExample()));
}

class AiVisualEntityExample extends StatefulWidget {
  const AiVisualEntityExample({super.key});

  @override
  State<AiVisualEntityExample> createState() => _AiVisualEntityExampleState();
}

class _AiVisualEntityExampleState extends State<AiVisualEntityExample> {
  AddAiVoiceVisualTheme theme = AddAiVoiceVisualTheme.dark;

  @override
  Widget build(BuildContext context) {
    final dark = theme == AddAiVoiceVisualTheme.dark;
    return Scaffold(
      backgroundColor: dark ? const Color(0xFF07100B) : const Color(0xFFE8EDE4),
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            AddAiVoiceVisual(
              theme: theme,
              size: 180,
              interactive: true,
              level: 0.18,
            ),
            const SizedBox(height: 24),
            FilledButton(
              onPressed: () => setState(() {
                theme = dark
                    ? AddAiVoiceVisualTheme.light
                    : AddAiVoiceVisualTheme.dark;
              }),
              child: const Text('Switch theme'),
            ),
          ],
        ),
      ),
    );
  }
}
