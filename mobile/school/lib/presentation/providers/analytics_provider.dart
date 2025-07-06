import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../data/models/analytics_models.dart';
import '../../data/repositories/analytics_repository.dart';
import '../../core/errors/exceptions.dart';
import '../../core/di/injection_container.dart';

// Analytics repository provider
final analyticsRepositoryProvider = Provider<AnalyticsRepository>((ref) {
  return sl<AnalyticsRepository>();
});

// Analytics state provider
final analyticsProvider = StateNotifierProvider<AnalyticsNotifier, AnalyticsState>((ref) {
  return AnalyticsNotifier(ref.read(analyticsRepositoryProvider));
});

// Specific providers for easier access
final analyticsOverviewProvider = Provider<AnalyticsOverview?>((ref) {
  return ref.watch(analyticsProvider).analyticsOverview;
});

final studentAnalyticsProvider = Provider<List<StudentAnalytics>>((ref) {
  return ref.watch(analyticsProvider).studentAnalytics;
});

final courseAnalyticsProvider = Provider<List<CourseAnalytics>>((ref) {
  return ref.watch(analyticsProvider).courseAnalytics;
});

final revenueAnalyticsProvider = Provider<RevenueAnalytics?>((ref) {
  return ref.watch(analyticsProvider).revenueAnalytics;
});

final engagementAnalyticsProvider = Provider<EngagementAnalytics?>((ref) {
  return ref.watch(analyticsProvider).engagementAnalytics;
});

final chartDataProvider = Provider<List<ChartData>>((ref) {
  return ref.watch(analyticsProvider).chartData;
});

final topCoursesProvider = Provider<List<TopCourse>>((ref) {
  return ref.watch(analyticsProvider).topCourses;
});

final studentPerformanceProvider = Provider<List<StudentPerformance>>((ref) {
  return ref.watch(analyticsProvider).studentPerformance;
});

final learningProgressProvider = Provider<LearningProgress?>((ref) {
  return ref.watch(analyticsProvider).learningProgress;
});

final completionRatesProvider = Provider<CompletionRates?>((ref) {
  return ref.watch(analyticsProvider).completionRates;
});

final activityHeatmapProvider = Provider<ActivityHeatmap?>((ref) {
  return ref.watch(analyticsProvider).activityHeatmap;
});

final geographicDistributionProvider = Provider<GeographicDistribution?>((ref) {
  return ref.watch(analyticsProvider).geographicDistribution;
});

final deviceAnalyticsProvider = Provider<DeviceAnalytics?>((ref) {
  return ref.watch(analyticsProvider).deviceAnalytics;
});

final realTimeAnalyticsProvider = Provider<RealTimeAnalytics?>((ref) {
  return ref.watch(analyticsProvider).realTimeAnalytics;
});

final customReportsProvider = Provider<List<CustomReport>>((ref) {
  return ref.watch(analyticsProvider).customReports;
});

final analyticsLoadingProvider = Provider<bool>((ref) {
  return ref.watch(analyticsProvider).isLoading;
});

final analyticsErrorProvider = Provider<String?>((ref) {
  return ref.watch(analyticsProvider).error;
});

// Analytics state class
class AnalyticsState {
  final AnalyticsOverview? analyticsOverview;
  final List<StudentAnalytics> studentAnalytics;
  final List<CourseAnalytics> courseAnalytics;
  final RevenueAnalytics? revenueAnalytics;
  final EngagementAnalytics? engagementAnalytics;
  final List<ChartData> chartData;
  final List<TopCourse> topCourses;
  final List<StudentPerformance> studentPerformance;
  final LearningProgress? learningProgress;
  final CompletionRates? completionRates;
  final ActivityHeatmap? activityHeatmap;
  final GeographicDistribution? geographicDistribution;
  final DeviceAnalytics? deviceAnalytics;
  final RealTimeAnalytics? realTimeAnalytics;
  final List<CustomReport> customReports;
  final bool isLoading;
  final String? error;

  const AnalyticsState({
    this.analyticsOverview,
    this.studentAnalytics = const [],
    this.courseAnalytics = const [],
    this.revenueAnalytics,
    this.engagementAnalytics,
    this.chartData = const [],
    this.topCourses = const [],
    this.studentPerformance = const [],
    this.learningProgress,
    this.completionRates,
    this.activityHeatmap,
    this.geographicDistribution,
    this.deviceAnalytics,
    this.realTimeAnalytics,
    this.customReports = const [],
    this.isLoading = false,
    this.error,
  });

  AnalyticsState copyWith({
    AnalyticsOverview? analyticsOverview,
    List<StudentAnalytics>? studentAnalytics,
    List<CourseAnalytics>? courseAnalytics,
    RevenueAnalytics? revenueAnalytics,
    EngagementAnalytics? engagementAnalytics,
    List<ChartData>? chartData,
    List<TopCourse>? topCourses,
    List<StudentPerformance>? studentPerformance,
    LearningProgress? learningProgress,
    CompletionRates? completionRates,
    ActivityHeatmap? activityHeatmap,
    GeographicDistribution? geographicDistribution,
    DeviceAnalytics? deviceAnalytics,
    RealTimeAnalytics? realTimeAnalytics,
    List<CustomReport>? customReports,
    bool? isLoading,
    String? error,
    bool clearAnalyticsOverview = false,
    bool clearRevenueAnalytics = false,
    bool clearEngagementAnalytics = false,
    bool clearLearningProgress = false,
    bool clearCompletionRates = false,
    bool clearActivityHeatmap = false,
    bool clearGeographicDistribution = false,
    bool clearDeviceAnalytics = false,
    bool clearRealTimeAnalytics = false,
  }) {
    return AnalyticsState(
      analyticsOverview: clearAnalyticsOverview ? null : (analyticsOverview ?? this.analyticsOverview),
      studentAnalytics: studentAnalytics ?? this.studentAnalytics,
      courseAnalytics: courseAnalytics ?? this.courseAnalytics,
      revenueAnalytics: clearRevenueAnalytics ? null : (revenueAnalytics ?? this.revenueAnalytics),
      engagementAnalytics: clearEngagementAnalytics ? null : (engagementAnalytics ?? this.engagementAnalytics),
      chartData: chartData ?? this.chartData,
      topCourses: topCourses ?? this.topCourses,
      studentPerformance: studentPerformance ?? this.studentPerformance,
      learningProgress: clearLearningProgress ? null : (learningProgress ?? this.learningProgress),
      completionRates: clearCompletionRates ? null : (completionRates ?? this.completionRates),
      activityHeatmap: clearActivityHeatmap ? null : (activityHeatmap ?? this.activityHeatmap),
      geographicDistribution: clearGeographicDistribution ? null : (geographicDistribution ?? this.geographicDistribution),
      deviceAnalytics: clearDeviceAnalytics ? null : (deviceAnalytics ?? this.deviceAnalytics),
      realTimeAnalytics: clearRealTimeAnalytics ? null : (realTimeAnalytics ?? this.realTimeAnalytics),
      customReports: customReports ?? this.customReports,
      isLoading: isLoading ?? this.isLoading,
      error: error,
    );
  }
}

class AnalyticsNotifier extends StateNotifier<AnalyticsState> {
  final AnalyticsRepository _analyticsRepository;
  Timer? _realTimeTimer;

  AnalyticsNotifier(this._analyticsRepository) : super(const AnalyticsState());

  @override
  void dispose() {
    _realTimeTimer?.cancel();
    super.dispose();
  }

  ///// Load dashboard analytics (convenience method for home page)
  Future<void> loadDashboardAnalytics() async {
    state = state.copyWith(isLoading: true, error: null);
    
    try {
      final analyticsOverview = await _analyticsRepository.getDashboardAnalytics();
      state = state.copyWith(
        analyticsOverview: analyticsOverview,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        error: e.toString(),
        isLoading: false,
      );
    }
  }

  // Fetch analytics overview
  Future<void> fetchAnalyticsOverview({
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final overview = await _analyticsRepository.getAnalyticsOverview(
        startDate: startDate,
        endDate: endDate,
      );
      
      state = state.copyWith(
        analyticsOverview: overview,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch student analytics
  Future<void> fetchStudentAnalytics({
    DateTime? startDate,
    DateTime? endDate,
    int page = 1,
    int limit = 20,
  }) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final analytics = await _analyticsRepository.getStudentAnalytics(
        startDate: startDate,
        endDate: endDate,
        page: page,
        limit: limit,
      );
      
      List<StudentAnalytics> updatedAnalytics;
      if (page == 1) {
        updatedAnalytics = analytics;
      } else {
        updatedAnalytics = [...state.studentAnalytics, ...analytics];
      }
      
      state = state.copyWith(
        studentAnalytics: updatedAnalytics,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch course analytics
  Future<void> fetchCourseAnalytics({
    DateTime? startDate,
    DateTime? endDate,
    int page = 1,
    int limit = 20,
  }) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final analytics = await _analyticsRepository.getCourseAnalytics(
        startDate: startDate,
        endDate: endDate,
        page: page,
        limit: limit,
      );
      
      List<CourseAnalytics> updatedAnalytics;
      if (page == 1) {
        updatedAnalytics = analytics;
      } else {
        updatedAnalytics = [...state.courseAnalytics, ...analytics];
      }
      
      state = state.copyWith(
        courseAnalytics: updatedAnalytics,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch revenue analytics
  Future<void> fetchRevenueAnalytics({
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final analytics = await _analyticsRepository.getRevenueAnalytics(
        startDate: startDate,
        endDate: endDate,
      );
      
      state = state.copyWith(
        revenueAnalytics: analytics,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch engagement analytics
  Future<void> fetchEngagementAnalytics({
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final analytics = await _analyticsRepository.getEngagementAnalytics(
        startDate: startDate,
        endDate: endDate,
      );
      
      state = state.copyWith(
        engagementAnalytics: analytics,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch chart data
  Future<void> fetchChartData({
    required String chartType,
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final data = await _analyticsRepository.getChartData(
        chartType: chartType,
        startDate: startDate,
        endDate: endDate,
      );
      
      state = state.copyWith(
        chartData: data,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch top courses
  Future<void> fetchTopCourses({
    int limit = 10,
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final courses = await _analyticsRepository.getTopCourses(
        limit: limit,
        startDate: startDate,
        endDate: endDate,
      );
      
      state = state.copyWith(
        topCourses: courses,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch student performance
  Future<void> fetchStudentPerformance({
    int page = 1,
    int limit = 20,
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final performance = await _analyticsRepository.getStudentPerformance(
        page: page,
        limit: limit,
        startDate: startDate,
        endDate: endDate,
      );
      
      List<StudentPerformance> updatedPerformance;
      if (page == 1) {
        updatedPerformance = performance;
      } else {
        updatedPerformance = [...state.studentPerformance, ...performance];
      }
      
      state = state.copyWith(
        studentPerformance: updatedPerformance,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch learning progress
  Future<void> fetchLearningProgress({
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final progress = await _analyticsRepository.getLearningProgress(
        startDate: startDate,
        endDate: endDate,
      );
      
      state = state.copyWith(
        learningProgress: progress,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch completion rates
  Future<void> fetchCompletionRates({
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final rates = await _analyticsRepository.getCompletionRates(
        startDate: startDate,
        endDate: endDate,
      );
      
      state = state.copyWith(
        completionRates: rates,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch activity heatmap
  Future<void> fetchActivityHeatmap({
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final heatmap = await _analyticsRepository.getActivityHeatmap(
        startDate: startDate,
        endDate: endDate,
      );
      
      state = state.copyWith(
        activityHeatmap: heatmap,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch geographic distribution
  Future<void> fetchGeographicDistribution({
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final distribution = await _analyticsRepository.getGeographicDistribution(
        startDate: startDate,
        endDate: endDate,
      );
      
      state = state.copyWith(
        geographicDistribution: distribution,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch device analytics
  Future<void> fetchDeviceAnalytics({
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final analytics = await _analyticsRepository.getDeviceAnalytics(
        startDate: startDate,
        endDate: endDate,
      );
      
      state = state.copyWith(
        deviceAnalytics: analytics,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch real-time analytics
  Future<void> fetchRealTimeAnalytics() async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final analytics = await _analyticsRepository.getRealTimeAnalytics();
      
      state = state.copyWith(
        realTimeAnalytics: analytics,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch custom reports
  Future<void> fetchCustomReports({
    int page = 1,
    int limit = 20,
  }) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final reports = await _analyticsRepository.getCustomReports(
        page: page,
        limit: limit,
      );
      
      List<CustomReport> updatedReports;
      if (page == 1) {
        updatedReports = reports;
      } else {
        updatedReports = [...state.customReports, ...reports];
      }
      
      state = state.copyWith(
        customReports: updatedReports,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Create custom report
  Future<bool> createCustomReport(CustomReport report) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final newReport = await _analyticsRepository.createCustomReport(report);
      
      state = state.copyWith(
        customReports: [newReport, ...state.customReports],
        isLoading: false,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Update custom report
  Future<bool> updateCustomReport(String reportId, CustomReport report) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final updatedReport = await _analyticsRepository.updateCustomReport(reportId, report);
      
      final updatedReports = state.customReports.map((r) {
        return r.id == reportId ? updatedReport : r;
      }).toList();
      
      state = state.copyWith(
        customReports: updatedReports,
        isLoading: false,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Delete custom report
  Future<bool> deleteCustomReport(String reportId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      await _analyticsRepository.deleteCustomReport(reportId);
      
      final updatedReports = state.customReports.where((r) => r.id != reportId).toList();
      
      state = state.copyWith(
        customReports: updatedReports,
        isLoading: false,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Export custom report
  Future<bool> exportCustomReport(String reportId, String format) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      await _analyticsRepository.exportCustomReport(reportId, format);
      
      state = state.copyWith(isLoading: false);
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Start real-time updates
  void startRealTimeUpdates({Duration interval = const Duration(seconds: 30)}) {
    _realTimeTimer?.cancel();
    _realTimeTimer = Timer.periodic(interval, (_) {
      fetchRealTimeAnalytics();
    });
  }

  // Stop real-time updates
  void stopRealTimeUpdates() {
    _realTimeTimer?.cancel();
    _realTimeTimer = null;
  }

  // Clear methods
  void clearAnalyticsOverview() {
    state = state.copyWith(clearAnalyticsOverview: true);
  }

  void clearStudentAnalytics() {
    state = state.copyWith(studentAnalytics: []);
  }

  void clearCourseAnalytics() {
    state = state.copyWith(courseAnalytics: []);
  }

  void clearRevenueAnalytics() {
    state = state.copyWith(clearRevenueAnalytics: true);
  }

  void clearEngagementAnalytics() {
    state = state.copyWith(clearEngagementAnalytics: true);
  }

  void clearChartData() {
    state = state.copyWith(chartData: []);
  }

  void clearTopCourses() {
    state = state.copyWith(topCourses: []);
  }

  void clearStudentPerformance() {
    state = state.copyWith(studentPerformance: []);
  }

  void clearLearningProgress() {
    state = state.copyWith(clearLearningProgress: true);
  }

  void clearCompletionRates() {
    state = state.copyWith(clearCompletionRates: true);
  }

  void clearActivityHeatmap() {
    state = state.copyWith(clearActivityHeatmap: true);
  }

  void clearGeographicDistribution() {
    state = state.copyWith(clearGeographicDistribution: true);
  }

  void clearDeviceAnalytics() {
    state = state.copyWith(clearDeviceAnalytics: true);
  }

  void clearRealTimeAnalytics() {
    state = state.copyWith(clearRealTimeAnalytics: true);
  }

  void clearCustomReports() {
    state = state.copyWith(customReports: []);
  }

  void clearError() {
    state = state.copyWith(error: null);
  }
}