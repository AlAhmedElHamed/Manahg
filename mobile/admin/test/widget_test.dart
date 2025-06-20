// This is a basic Flutter widget test.
//
// To perform an interaction with a widget in your test, use the WidgetTester
// utility in the flutter_test package. For example, you can send tap and scroll
// gestures. You can also use WidgetTester to find child widgets in the widget
// tree, read text, and verify that the values of widget properties are correct.

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:provider/provider.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:admin_app/main.dart';
import 'package:admin_app/presentation/providers/auth_provider.dart';
import 'package:admin_app/data/models/user_model.dart';

// Mock dependencies for testing
class MockAuthProvider extends ChangeNotifier implements AuthProvider {
  @override
  bool get isAuthenticated => _isAuthenticated;
  bool _isAuthenticated = false;
  
  @override
  bool get isLoading => _isLoading;
  bool _isLoading = true;
  
  @override
  UserModel? get currentUser => null;
  
  @override
  String? get errorMessage => null;
  
  @override
  Future<void> checkAuthStatus() async {
    // Mock implementation
    _isLoading = false;
    notifyListeners();
  }
  
  @override
  Future<void> login({required String email, required String password, bool rememberMe = false}) async {
    // Mock implementation
    return;
  }
  
  @override
  Future<void> logout() async {
    // Mock implementation
    return;
  }
  
  // Implement other required methods with mock behavior
  @override
  dynamic noSuchMethod(Invocation invocation) => super.noSuchMethod(invocation);
}

void main() {
  testWidgets('App initializes with splash screen', (WidgetTester tester) async {
    // Skip font loading to avoid asset errors
    tester.binding.platformDispatcher.textScaleFactorTestValue = 1.0;
    
    // Create a mock auth provider
    final mockAuthProvider = MockAuthProvider();
    
    // Build our app and trigger a frame with the mock provider
    await tester.pumpWidget(
      MultiProvider(
        providers: [
          ChangeNotifierProvider<AuthProvider>.value(value: mockAuthProvider),
        ],
        child: MaterialApp(
        home: const AuthWrapper(),
        // Use basic fonts to avoid loading custom fonts
        theme: ThemeData(
          textTheme: GoogleFonts.tajawalTextTheme(
            ThemeData.light().textTheme,
          ),
          fontFamily: GoogleFonts.tajawal().fontFamily,
          useMaterial3: true,
        ),
      ),
      ),
    );

    // Initially should show splash screen
    expect(find.byType(SplashScreen), findsOneWidget);
    
    // Simulate auth check completion
    mockAuthProvider._isLoading = false;
    mockAuthProvider.notifyListeners();
    await tester.pump();
    
    // Should now show login page since isAuthenticated is false
    expect(find.byType(SplashScreen), findsNothing);
  });
}
