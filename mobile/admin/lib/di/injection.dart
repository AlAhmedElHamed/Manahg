import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/network/api_client.dart';
import 'analytics_injection.dart';

/// Sets up all dependency injections for the app
void setupInjection(ProviderContainer container) {
  // Create the API client
  final apiClient = ApiClient();
  
  // Setup feature-specific injections
  setupAnalyticsInjection(container, apiClient);
  
  // Add other feature injections here
  // setupUserInjection(container, apiClient);
  // setupCourseInjection(container, apiClient);
  // etc.
}