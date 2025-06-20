import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../data/models/analytics_model.dart';
import '../../data/repositories/analytics_repository.dart';
import '../../core/errors/failures.dart';

// Provider for the analytics repository
final analyticsRepositoryProvider = Provider<AnalyticsRepository>((ref) {
  throw UnimplementedError('analyticsRepositoryProvider has not been initialized');
});

// State for analytics dashboard
class AnalyticsDashboardState {
  final bool isLoading;
  final Failure? failure;
  final AnalyticsDashboardModel? dashboardData;
  final AnalyticsFilterOptions filterOptions;

  AnalyticsDashboardState({
    this.isLoading = false,
    this.failure,
    this.dashboardData,
    AnalyticsFilterOptions? filterOptions,
  }) : filterOptions = filterOptions ?? AnalyticsFilterOptions();

  AnalyticsDashboardState copyWith({
    bool? isLoading,
    Failure? failure,
    AnalyticsDashboardModel? dashboardData,
    AnalyticsFilterOptions? filterOptions,
  }) {
    return AnalyticsDashboardState(
      isLoading: isLoading ?? this.isLoading,
      failure: failure,
      dashboardData: dashboardData ?? this.dashboardData,
      filterOptions: filterOptions ?? this.filterOptions,
    );
  }
}

// Provider for analytics dashboard state
class AnalyticsDashboardNotifier extends StateNotifier<AnalyticsDashboardState> {
  final AnalyticsRepository _repository;

  AnalyticsDashboardNotifier(this._repository) : super(AnalyticsDashboardState());

  /// Fetches the analytics dashboard data with current filter options
  Future<void> fetchDashboardData() async {
    state = state.copyWith(isLoading: true, failure: null);

    final result = await _repository.getAnalyticsDashboard(
      filterOptions: state.filterOptions,
    );

    result.fold(
      (failure) => state = state.copyWith(isLoading: false, failure: failure),
      (dashboardData) => state = state.copyWith(
        isLoading: false,
        dashboardData: dashboardData,
      ),
    );
  }

  /// Updates filter options and refetches data
  Future<void> updateFilters(AnalyticsFilterOptions newFilters) async {
    state = state.copyWith(filterOptions: newFilters);
    await fetchDashboardData();
  }

  /// Sets the time range filter and refetches data
  Future<void> setTimeRange(String timeRange) async {
    final newFilters = state.filterOptions.copyWith(timeRange: timeRange);
    await updateFilters(newFilters);
  }

  /// Sets the date range filter and refetches data
  Future<void> setDateRange(DateTime startDate, DateTime endDate) async {
    final newFilters = state.filterOptions.copyWith(
      startDate: startDate,
      endDate: endDate,
    );
    await updateFilters(newFilters);
  }

  /// Sets the school IDs filter and refetches data
  Future<void> setSchoolIds(List<String> schoolIds) async {
    final newFilters = state.filterOptions.copyWith(schoolIds: schoolIds);
    await updateFilters(newFilters);
  }

  /// Sets the course IDs filter and refetches data
  Future<void> setCourseIds(List<String> courseIds) async {
    final newFilters = state.filterOptions.copyWith(courseIds: courseIds);
    await updateFilters(newFilters);
  }

  /// Sets the country filter and refetches data
  Future<void> setCountry(String? country) async {
    final newFilters = state.filterOptions.copyWith(country: country);
    await updateFilters(newFilters);
  }

  /// Resets all filters to default values and refetches data
  Future<void> resetFilters() async {
    await updateFilters(AnalyticsFilterOptions());
  }
}

final analyticsDashboardProvider = StateNotifierProvider<AnalyticsDashboardNotifier, AnalyticsDashboardState>(
  (ref) => AnalyticsDashboardNotifier(ref.watch(analyticsRepositoryProvider)),
);

// Providers for specific sections of the dashboard
final userEngagementProvider = Provider<UserEngagementMetrics?>(
  (ref) => ref.watch(analyticsDashboardProvider).dashboardData?.userEngagement,
);

final revenueMetricsProvider = Provider<RevenueMetrics?>(
  (ref) => ref.watch(analyticsDashboardProvider).dashboardData?.revenue,
);

final courseMetricsProvider = Provider<CourseMetrics?>(
  (ref) => ref.watch(analyticsDashboardProvider).dashboardData?.courses,
);

final kpiMetricsProvider = Provider<List<KpiMetric>?>(
  (ref) => ref.watch(analyticsDashboardProvider).dashboardData?.kpis,
);