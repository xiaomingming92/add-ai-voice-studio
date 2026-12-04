import 'package:add_ai_voice_visual/add_ai_voice_visual.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

void main() {
  testWidgets('renders every exported state and theme', (
    WidgetTester tester,
  ) async {
    for (final theme in AddAiVoiceVisualTheme.values) {
      for (final mode in AddAiVoiceVisualMode.values) {
        await tester.pumpWidget(
          MaterialApp(
            home: Scaffold(
              body: Center(
                child: AddAiVoiceVisual(
                  mode: mode,
                  theme: theme,
                  size: 120,
                ),
              ),
            ),
          ),
        );
        expect(find.byType(AddAiVoiceVisual), findsOneWidget);
      }
    }
  });

  testWidgets('renders failed state with light theme', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(
          body: Center(
            child: AddAiVoiceVisual(
              mode: AddAiVoiceVisualMode.failed,
              theme: AddAiVoiceVisualTheme.light,
              recognitionResult: AddAiVoiceVisualRecognitionResult.failure,
              size: 120,
            ),
          ),
        ),
      ),
    );

    expect(find.byType(AddAiVoiceVisual), findsOneWidget);
  });

}
