import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';

import '../../config/app_config.dart';
import '../../core/constants/constants.dart';
import '../themes/app_theme.dart';
import '../pages/splash/splash_page.dart';
import '../pages/auth/login_page.dart';
import '../pages/auth/register_page.dart';
import '../pages/auth/forgot_password_page.dart';
import '../pages/home/home_page.dart';
import '../pages/onboarding/onboarding_page.dart';
import '../pages/quiz/quiz_taking_page.dart';
import '../pages/assignment/assignment_detail_page.dart';

/// Main Student App Widget
class StudentApp extends ConsumerWidget {
  final String initialLanguage;
  final ThemeMode initialThemeMode;

  const StudentApp({
    super.key,
    required this.initialLanguage,
    required this.initialThemeMode,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return MaterialApp.router(
      title: AppConfig.appName,
      debugShowCheckedModeBanner: false,
      
      // Theme Configuration
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: initialThemeMode,
      
      // Localization
      locale: Locale(initialLanguage),
      supportedLocales: const [
        Locale('en', 'US'), // English
        Locale('ar', 'SA'), // Arabic
      ],
      
      // Router Configuration
      routerConfig: _router,
    );
  }

  /// App Router Configuration
  static final GoRouter _router = GoRouter(
    initialLocation: '/splash',
    routes: [
      // Splash Screen
      GoRoute(
        path: '/splash',
        name: 'splash',
        builder: (context, state) => const SplashPage(),
      ),
      
      // Onboarding
      GoRoute(
        path: '/onboarding',
        name: 'onboarding',
        builder: (context, state) => const OnboardingPage(),
      ),
      
      // Authentication Routes
      GoRoute(
        path: '/login',
        name: 'login',
        builder: (context, state) => const LoginPage(),
      ),
      GoRoute(
        path: '/register',
        name: 'register',
        builder: (context, state) => const RegisterPage(),
      ),
      GoRoute(
        path: '/forgot-password',
        name: 'forgot-password',
        builder: (context, state) => const ForgotPasswordPage(),
      ),
      
      // Main App Routes
      GoRoute(
        path: '/home',
        name: 'home',
        builder: (context, state) => const HomePage(),
        routes: [
          // Quiz Routes
          GoRoute(
            path: '/quiz/:quizId',
            name: 'quiz-taking',
            builder: (context, state) {
              final quizId = state.pathParameters['quizId']!;
              return QuizTakingPage(quizId: quizId);
            },
          ),
          
          // Assignment Routes
          GoRoute(
            path: '/assignment/:assignmentId',
            name: 'assignment-detail',
            builder: (context, state) {
              final assignmentId = state.pathParameters['assignmentId']!;
              return AssignmentDetailPage(assignmentId: assignmentId);
            },
          ),
        ],
      ),
      
      // Direct Quiz Route (for external access)
      GoRoute(
        path: '/quiz/:quizId',
        name: 'quiz',
        builder: (context, state) {
          final quizId = state.pathParameters['quizId']!;
          return QuizTakingPage(quizId: quizId);
        },
      ),
      
      // Direct Assignment Route (for external access)
      GoRoute(
        path: '/assignment/:assignmentId',
        name: 'assignment',
        builder: (context, state) {
          final assignmentId = state.pathParameters['assignmentId']!;
          return AssignmentDetailPage(assignmentId: assignmentId);
        },
      ),
    ],
    
    // Error handling
    errorBuilder: (context, state) => Scaffold(
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.error_outline,
              size: 64,
              color: Colors.red,
            ),
            const SizedBox(height: 16),
            Text(
              'Page not found: ${state.uri}',
              style: const TextStyle(fontSize: 18),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () => context.go('/home'),
              child: const Text('Go Home'),
            ),
          ],
        ),
      ),
    ),
  );
}