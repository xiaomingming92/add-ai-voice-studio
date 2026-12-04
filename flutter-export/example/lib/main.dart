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
  AddAiVoiceVisualTheme theme = AddAiVoiceVisualTheme.light;
  AddAiVoiceVisualMode mode = AddAiVoiceVisualMode.idle;
  AddAiVoiceVisualRecognitionResult recognitionResult =
      AddAiVoiceVisualRecognitionResult.success;
  AddAiVoiceVisualMode lastGestureMode = AddAiVoiceVisualMode.idle;

  @override
  Widget build(BuildContext context) {
    final dark = theme == AddAiVoiceVisualTheme.dark;
    return Scaffold(
      backgroundColor: dark ? const Color(0xFF07100B) : const Color(0xFFE8EDE4),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(32),
          child: Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                AddAiVoiceVisual(
                  mode: mode,
                  theme: theme,
                  size: 220,
                  interactive: true,
                  recognitionResult: recognitionResult,
                  level: 0.18,
                  onModeChanged: (next) {
                    setState(() => lastGestureMode = next);
                  },
                ),
                const SizedBox(height: 24),
                Text(
                  'Gesture: ${lastGestureMode.name}',
                  style: TextStyle(color: dark ? Colors.white : Colors.black),
                ),
                const SizedBox(height: 16),
                Wrap(
                  alignment: WrapAlignment.center,
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    for (final state in AddAiVoiceVisualMode.values)
                      ChoiceChip(
                        label: Text(state.name),
                        selected: mode == state,
                        onSelected: (_) => setState(() => mode = state),
                      ),
                  ],
                ),
                const SizedBox(height: 16),
                Wrap(
                  alignment: WrapAlignment.center,
                  spacing: 12,
                  runSpacing: 8,
                  children: [
                    FilledButton(
                      onPressed: () => setState(() {
                        theme = dark
                            ? AddAiVoiceVisualTheme.light
                            : AddAiVoiceVisualTheme.dark;
                      }),
                      child: const Text('Switch theme'),
                    ),
                    FilledButton(
                      onPressed: () => setState(() {
                        recognitionResult =
                            recognitionResult ==
                                AddAiVoiceVisualRecognitionResult.success
                            ? AddAiVoiceVisualRecognitionResult.failure
                            : AddAiVoiceVisualRecognitionResult.success;
                      }),
                      child: Text('Result: ${recognitionResult.name}'),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
