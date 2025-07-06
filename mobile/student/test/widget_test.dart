// This is a basic Flutter widget test.
//
// To perform an interaction with a widget in your test, use the WidgetTester
// utility in the flutter_test package. For example, you can send tap and scroll
// gestures. You can also use WidgetTester to find child widgets in the widget
// tree, read text, and verify that the values of widget properties are correct.

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:coursefunnels_student/presentation/app/student_app.dart';

void main() {
  testWidgets('Student app smoke test', (WidgetTester tester) async {
    // Build our app and trigger a frame.
    await tester.pumpWidget(
      const ProviderScope(
        child: StudentApp(
          initialLanguage: 'en',
          initialThemeMode: ThemeMode.system,
        ),
      ),
    );

    // Verify that the app loads successfully
    // Since the app starts with a splash screen, we just verify it doesn't crash
    await tester.pumpAndSettle();
    
    // The test passes if no exceptions are thrown during app initialization
    expect(tester.takeException(), isNull);
  });
}
