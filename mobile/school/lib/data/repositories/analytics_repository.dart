import '../models/analytics_models.dart';
import '../services/analytics_service.dart';
import '../../core/errors/exceptions.dart';
import '../../presentation/pages/analytics/analytics_page.dart';

/// Repository for managing analytics-related data operations
class AnalyticsRepository {
  final AnalyticsService _analyticsService;
  
  AnalyticsRepository(this._analyticsService);
  
  /// Get dashboard analytics overview
  Future<AnalyticsOverview> getDashboardAnalytics({
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      return await _analyticsService.getDashboardAnalytics(
        timeRange: timeRange,
        startDate: startDate,
        endDate: endDate,
      );
    } catch (e) {
      throw ServerException('Failed to fetch dashboard analytics: ${e.toString()}');
    }
  }
  
  /// Get overview analytics data
  Future<AnalyticsData> getOverviewAnalytics({
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      return await _analyticsService.getOverviewAnalytics(
        timeRange: timeRange,
        startDate: startDate,
        endDate: endDate,
      );
    } catch (e) {
      throw ServerException('Failed to fetch overview analytics: ${e.toString()}');
    }
  }
  
  /// Get student analytics data
  Future<StudentAnalyticsData> getStudentAnalytics({
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
    String? courseId,
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      return await _analyticsService.getStudentAnalytics(
        timeRange: timeRange,
        courseId: courseId,
        startDate: startDate,
        endDate: endDate,
      );
    } catch (e) {
      throw ServerException('Failed to fetch student analytics: ${e.toString()}');
    }
  }
  
  /// Get course analytics data
  Future<CourseAnalyticsData> getCourseAnalytics({
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
    String? courseId,
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      return await _analyticsService.getCourseAnalytics(
        timeRange: timeRange,
        courseId: courseId,
        startDate: startDate,
        endDate: endDate,
      );
    } catch (e) {
      throw ServerException('Failed to fetch course analytics: ${e.toString()}');
    }
  }
  
  /// Get revenue analytics data
  Future<RevenueAnalyticsData> getRevenueAnalytics({
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      return await _analyticsService.getRevenueAnalytics(
        timeRange: timeRange,
        startDate: startDate,
        endDate: endDate,
      );
    } catch (e) {
      throw ServerException('Failed to fetch revenue analytics: ${e.toString()}');
    }
  }
  
  /// Get engagement analytics data
  Future<EngagementAnalyticsData> getEngagementAnalytics({
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
    String? courseId,
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      return await _analyticsService.getEngagementAnalytics(
        timeRange: timeRange,
        courseId: courseId,
        startDate: startDate,
        endDate: endDate,
      );
    } catch (e) {
      throw ServerException('Failed to fetch engagement analytics: ${e.toString()}');
    }
  }
  
  /// Get chart data for specific metrics
  Future<List<ChartDataPoint>> getChartData({
    required String metric,
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
    String? courseId,
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      return await _analyticsService.getChartData(
        metric: metric,
        timeRange: timeRange,
        courseId: courseId,
        startDate: startDate,
        endDate: endDate,
      );
    } catch (e) {
      throw ServerException('Failed to fetch chart data: ${e.toString()}');
    }
  }
  
  /// Get top performing courses
  Future<List<CoursePerformanceData>> getTopCourses({
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
    int limit = 10,
    String sortBy = 'enrollments',
  }) async {
    try {
      return await _analyticsService.getTopCourses(
        timeRange: timeRange,
        limit: limit,
        sortBy: sortBy,
      );
    } catch (e) {
      throw ServerException('Failed to fetch top courses: ${e.toString()}');
    }
  }
  
  /// Get student performance data
  Future<List<StudentPerformanceData>> getStudentPerformance({
    String? courseId,
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
    int limit = 20,
  }) async {
    try {
      return await _analyticsService.getStudentPerformance(
        courseId: courseId,
        timeRange: timeRange,
        limit: limit,
      );
    } catch (e) {
      throw ServerException('Failed to fetch student performance: ${e.toString()}');
    }
  }
  
  /// Get learning progress analytics
  Future<LearningProgressData> getLearningProgress({
    String? courseId,
    String? studentId,
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
  }) async {
    try {
      return await _analyticsService.getLearningProgress(
        courseId: courseId,
        studentId: studentId,
        timeRange: timeRange,
      );
    } catch (e) {
      throw ServerException('Failed to fetch learning progress: ${e.toString()}');
    }
  }
  
  /// Get completion rates
  Future<CompletionRatesData> getCompletionRates({
    String? courseId,
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
  }) async {
    try {
      return await _analyticsService.getCompletionRates(
        courseId: courseId,
        timeRange: timeRange,
      );
    } catch (e) {
      throw ServerException('Failed to fetch completion rates: ${e.toString()}');
    }
  }
  
  /// Get activity heatmap data
  Future<List<ActivityHeatmapData>> getActivityHeatmap({
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
    String? courseId,
  }) async {
    try {
      return await _analyticsService.getActivityHeatmap(
        timeRange: timeRange,
        courseId: courseId,
      );
    } catch (e) {
      throw ServerException('Failed to fetch activity heatmap: ${e.toString()}');
    }
  }
  
  /// Get geographic distribution data
  Future<List<GeographicData>> getGeographicDistribution({
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
    String? courseId,
  }) async {
    try {
      return await _analyticsService.getGeographicDistribution(
        timeRange: timeRange,
        courseId: courseId,
      );
    } catch (e) {
      throw ServerException('Failed to fetch geographic distribution: ${e.toString()}');
    }
  }
  
  /// Get device analytics
  Future<DeviceAnalyticsData> getDeviceAnalytics({
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
  }) async {
    try {
      return await _analyticsService.getDeviceAnalytics(
        timeRange: timeRange,
      );
    } catch (e) {
      throw ServerException('Failed to fetch device analytics: ${e.toString()}');
    }
  }
  
  /// Export analytics data
  Future<String> exportAnalyticsData({
    required AnalyticsCategory category,
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
    String format = 'csv',
    String? courseId,
  }) async {
    try {
      return await _analyticsService.exportAnalyticsData(
        category: category,
        timeRange: timeRange,
        format: format,
        courseId: courseId,
      );
    } catch (e) {
      throw ServerException('Failed to export analytics data: ${e.toString()}');
    }
  }
  
  /// Get real-time analytics
  Future<RealTimeAnalyticsData> getRealTimeAnalytics() async {
    try {
      return await _analyticsService.getRealTimeAnalytics();
    } catch (e) {
      throw ServerException('Failed to fetch real-time analytics: ${e.toString()}');
    }
  }
  
  /// Get custom report data
  Future<CustomReportData> getCustomReport({
    required List<String> metrics,
    required List<String> dimensions,
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
    Map<String, dynamic>? filters,
  }) async {
    try {
      return await _analyticsService.getCustomReport(
        metrics: metrics,
        dimensions: dimensions,
        timeRange: timeRange,
        filters: filters,
      );
    } catch (e) {
      throw ServerException('Failed to fetch custom report: ${e.toString()}');
    }
  }
}