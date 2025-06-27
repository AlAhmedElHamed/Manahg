import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../providers/auth_provider.dart';
import '../pages/auth/login_page.dart';
import '../pages/auth/register_page.dart';
import '../pages/auth/forgot_password_page.dart';
import '../pages/home/home_page.dart';
import '../pages/courses/courses_page.dart';
import '../pages/courses/course_detail_page.dart';
import '../pages/courses/create_course_page.dart';
import '../pages/students/students_page.dart';
import '../pages/students/student_detail_page.dart';
import '../pages/students/enrollment_management_page.dart';
import '../pages/analytics/analytics_page.dart';
import '../pages/profile/profile_page.dart';
import '../pages/settings/settings_page.dart';
import '../pages/splash/splash_page.dart';

// Route names
class AppRoutes {
  static const String splash = '/splash';
  static const String login = '/login';
  static const String register = '/register';
  static const String forgotPassword = '/forgot-password';
  static const String home = '/home';
  static const String courses = '/courses';
  static const String courseDetail = '/courses/:courseId';
  static const String createCourse = '/courses/create';
  static const String editCourse = '/courses/:courseId/edit';
  static const String students = '/students';
  static const String studentDetail = '/students/:studentId';
  static const String enrollmentManagement = '/students/enrollment';
  static const String analytics = '/analytics';
  static const String profile = '/profile';
  static const String settings = '/settings';
}

// Router provider
final routerProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authProvider);
  
  return GoRouter(
    initialLocation: AppRoutes.splash,
    debugLogDiagnostics: true,
    redirect: (context, state) {
      final isAuthenticated = authState.isAuthenticated;
      final isLoading = authState.isLoading;
      
      // Show splash while loading
      if (isLoading) {
        return AppRoutes.splash;
      }
      
      // Define public routes that don't require authentication
      final publicRoutes = [
        AppRoutes.login,
        AppRoutes.register,
        AppRoutes.forgotPassword,
        AppRoutes.splash,
      ];
      
      final isPublicRoute = publicRoutes.contains(state.location);
      
      // If not authenticated and trying to access private route
      if (!isAuthenticated && !isPublicRoute) {
        return AppRoutes.login;
      }
      
      // If authenticated and trying to access auth routes
      if (isAuthenticated && isPublicRoute && state.location != AppRoutes.splash) {
        return AppRoutes.home;
      }
      
      // No redirect needed
      return null;
    },
    routes: [
      // Splash route
      GoRoute(
        path: AppRoutes.splash,
        name: 'splash',
        builder: (context, state) => const SplashPage(),
      ),
      
      // Authentication routes
      GoRoute(
        path: AppRoutes.login,
        name: 'login',
        builder: (context, state) => const LoginPage(),
      ),
      GoRoute(
        path: AppRoutes.register,
        name: 'register',
        builder: (context, state) => const RegisterPage(),
      ),
      GoRoute(
        path: AppRoutes.forgotPassword,
        name: 'forgot-password',
        builder: (context, state) => const ForgotPasswordPage(),
      ),
      
      // Main app routes
      GoRoute(
        path: AppRoutes.home,
        name: 'home',
        builder: (context, state) => const HomePage(),
      ),
      
      // Courses routes
      GoRoute(
        path: AppRoutes.courses,
        name: 'courses',
        builder: (context, state) => const CoursesPage(),
        routes: [
          GoRoute(
            path: 'create',
            name: 'create-course',
            builder: (context, state) => const CreateCoursePage(),
          ),
          GoRoute(
            path: ':courseId',
            name: 'course-detail',
            builder: (context, state) {
              final courseId = state.pathParameters['courseId']!;
              return CourseDetailPage(courseId: courseId);
            },
            routes: [
              GoRoute(
                path: 'edit',
                name: 'edit-course',
                builder: (context, state) {
                  final courseId = state.pathParameters['courseId']!;
                  return CreateCoursePage(courseId: courseId);
                },
              ),
            ],
          ),
        ],
      ),
      
      // Students routes
      GoRoute(
        path: AppRoutes.students,
        name: 'students',
        builder: (context, state) => const StudentsPage(),
        routes: [
          GoRoute(
            path: 'enrollment',
            name: 'enrollment-management',
            builder: (context, state) {
              final courseId = state.uri.queryParameters['courseId'];
              final studentId = state.uri.queryParameters['studentId'];
              return EnrollmentManagementPage(
                courseId: courseId,
                studentId: studentId,
              );
            },
          ),
          GoRoute(
            path: ':studentId',
            name: 'student-detail',
            builder: (context, state) {
              final studentId = state.pathParameters['studentId']!;
              return StudentDetailPage(studentId: studentId);
            },
          ),
        ],
      ),
      
      // Analytics route
      GoRoute(
        path: AppRoutes.analytics,
        name: 'analytics',
        builder: (context, state) => const AnalyticsPage(),
      ),
      
      // Profile route
      GoRoute(
        path: AppRoutes.profile,
        name: 'profile',
        builder: (context, state) => const ProfilePage(),
      ),
      
      // Settings route
      GoRoute(
        path: AppRoutes.settings,
        name: 'settings',
        builder: (context, state) => const SettingsPage(),
      ),
    ],
    
    // Error page
    errorBuilder: (context, state) => Scaffold(
      appBar: AppBar(
        title: const Text('Page Not Found'),
      ),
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
              'Page Not Found',
              style: Theme.of(context).textTheme.headlineMedium,
            ),
            const SizedBox(height: 8),
            Text(
              'The page you are looking for does not exist.',
              style: Theme.of(context).textTheme.bodyMedium,
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () => context.go(AppRoutes.home),
              child: const Text('Go Home'),
            ),
          ],
        ),
      ),
    ),
  );
});

// Navigation helper extension
extension AppRouterExtension on GoRouter {
  void pushLogin() => push(AppRoutes.login);
  void pushRegister() => push(AppRoutes.register);
  void pushForgotPassword() => push(AppRoutes.forgotPassword);
  void goHome() => go(AppRoutes.home);
  void pushCourses() => push(AppRoutes.courses);
  void pushCreateCourse() => push(AppRoutes.createCourse);
  void pushCourseDetail(String courseId) => push('/courses/$courseId');
  void pushEditCourse(String courseId) => push('/courses/$courseId/edit');
  void pushStudents() => push(AppRoutes.students);
  void pushStudentDetail(String studentId) => push('/students/$studentId');
  void pushAnalytics() => push(AppRoutes.analytics);
  void pushProfile() => push(AppRoutes.profile);
  void pushSettings() => push(AppRoutes.settings);
}

// Context extension for easier navigation
extension BuildContextExtension on BuildContext {
  void pushLogin() => GoRouter.of(this).pushLogin();
  void pushRegister() => GoRouter.of(this).pushRegister();
  void pushForgotPassword() => GoRouter.of(this).pushForgotPassword();
  void goHome() => GoRouter.of(this).goHome();
  void pushCourses() => GoRouter.of(this).pushCourses();
  void pushCreateCourse() => GoRouter.of(this).pushCreateCourse();
  void pushCourseDetail(String courseId) => GoRouter.of(this).pushCourseDetail(courseId);
  void pushEditCourse(String courseId) => GoRouter.of(this).pushEditCourse(courseId);
  void pushStudents() => GoRouter.of(this).pushStudents();
  void pushStudentDetail(String studentId) => GoRouter.of(this).pushStudentDetail(studentId);
  void pushAnalytics() => GoRouter.of(this).pushAnalytics();
  void pushProfile() => GoRouter.of(this).pushProfile();
  void pushSettings() => GoRouter.of(this).pushSettings();
}