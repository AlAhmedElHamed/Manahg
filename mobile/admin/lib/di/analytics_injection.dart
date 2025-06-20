import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../data/services/analytics_service.dart';
import '../data/repositories/analytics_repository.dart';
import '../presentation/providers/analytics_provider.dart';
import '../core/network/api_client.dart';

/// Sets up dependency injection for the analytics feature
void setupAnalyticsInjection(ProviderContainer container, ApiClient apiClient) {
  // Create and register the analytics service
  final analyticsService = AnalyticsService(apiClient);
  
  // Create and register the analytics repository
  final analyticsRepository = AnalyticsRepository(analyticsService);
  
  // Override the repository provider with our instance
  container.read(analyticsRepositoryProvider.notifier).state = analyticsRepository;
}