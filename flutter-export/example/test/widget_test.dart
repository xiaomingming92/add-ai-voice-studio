import 'package:add_ai_voice_visual/add_ai_voice_visual.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

void main() {
  testWidgets('renders the exported visual entity', (WidgetTester tester) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(body: Center(child: AddAiVoiceVisual(size: 120))),
      ),
    );

    expect(find.byType(AddAiVoiceVisual), findsOneWidget);
  });
}
