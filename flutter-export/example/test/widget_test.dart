import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:robot_voice_orb/robot_voice_orb.dart';

void main() {
  testWidgets('renders the exported voice orb', (WidgetTester tester) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(body: Center(child: RobotVoiceOrb(size: 120))),
      ),
    );

    expect(find.byType(RobotVoiceOrb), findsOneWidget);
  });
}
