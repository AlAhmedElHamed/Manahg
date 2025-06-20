import 'package:flutter/material.dart';
import '../../presentation/screens/analytics/analytics_dashboard_screen.dart';

/// Route names used throughout the app
class Routes {
  static const String home = '/';
  static const String login = '/login';
  static const String dashboard = '/dashboard';
  static const String analyticsDashboard = '/analytics';
  static const String courses = '/courses';
  static const String users = '/users';
  static const String settings = '/settings';
  
  /// Generate route based on settings
  static Route<dynamic> generateRoute(RouteSettings settings) {
    switch (settings.name) {
      case analyticsDashboard:
        return MaterialPageRoute(
          builder: (_) => const AnalyticsDashboardScreen(),
          settings: settings,
        );
      
      // Add other routes here
      
      default:
        return MaterialPageRoute(
          builder: (_) => Scaffold(
            body: Center(
              child: Text('No route defined for ${settings.name}'),
            ),
          ),
          settings: settings,
        );
    }
  }
}