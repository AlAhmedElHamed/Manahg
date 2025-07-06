import '../../core/network/api_client.dart';
import '../models/analytics_models.dart';
import '../../core/errors/exceptions.dart';
import '../../presentation/pages/analytics/analytics_page.dart';

/// Service for handling analytics-related API calls
class AnalyticsService {
  final ApiClient _apiClient;
  
  AnalyticsService(this._apiClient);
  
  /// Get dashboard analytics overview (mock data for development)
  Future<AnalyticsOverview> getDashboardAnalytics({
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    // Simulate API delay
    await Future.delayed(const Duration(milliseconds: 500));
    
    // Return mock data for development
    return AnalyticsOverview(
      totalStudents: 248,
      totalCourses: 12,
      totalRevenue: 15420,
      totalEnrollments: 1856,
      averageRating: 4.6,
      completionRate: 78.5,
      revenueChart: [],
      enrollmentChart: [],
      topCourses: [],
      recentActivities: [],
      totalActiveStudents: 186,
      studentGrowthRate: 12.5,
      averageCompletionRate: 78.5,
      completionRateChange: 5.2,
      ratingChange: 0.3,
      revenueGrowthRate: 18.7,
    );
  }
  
  /// Get overview analytics data
  Future<AnalyticsData> getOverviewAnalytics({
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'timeRange': timeRange.name,
      };
      
      if (startDate != null) {
        queryParams['startDate'] = startDate.toIso8601String();
      }
      if (endDate != null) {
        queryParams['endDate'] = endDate.toIso8601String();
      }
      
      final response = await _apiClient.get('/analytics/overview', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        return AnalyticsData.fromJson(response['data']);
      }
      
      throw ServerException('Invalid response format');
    } catch (e) {
      if (e is ServerException) rethrow;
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
      final queryParams = <String, dynamic>{
        'timeRange': timeRange.name,
      };
      
      if (courseId != null && courseId.isNotEmpty) {
        queryParams['courseId'] = courseId;
      }
      if (startDate != null) {
        queryParams['startDate'] = startDate.toIso8601String();
      }
      if (endDate != null) {
        queryParams['endDate'] = endDate.toIso8601String();
      }
      
      final response = await _apiClient.get('/analytics/students', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        return StudentAnalyticsData.fromJson(response['data']);
      }
      
      throw ServerException('Invalid response format');
    } catch (e) {
      if (e is ServerException) rethrow;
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
      final queryParams = <String, dynamic>{
        'timeRange': timeRange.name,
      };
      
      if (courseId != null && courseId.isNotEmpty) {
        queryParams['courseId'] = courseId;
      }
      if (startDate != null) {
        queryParams['startDate'] = startDate.toIso8601String();
      }
      if (endDate != null) {
        queryParams['endDate'] = endDate.toIso8601String();
      }
      
      final response = await _apiClient.get('/analytics/courses', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        return CourseAnalyticsData.fromJson(response['data']);
      }
      
      throw ServerException('Invalid response format');
    } catch (e) {
      if (e is ServerException) rethrow;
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
      final queryParams = <String, dynamic>{
        'timeRange': timeRange.name,
      };
      
      if (startDate != null) {
        queryParams['startDate'] = startDate.toIso8601String();
      }
      if (endDate != null) {
        queryParams['endDate'] = endDate.toIso8601String();
      }
      
      final response = await _apiClient.get('/analytics/revenue', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        return RevenueAnalyticsData.fromJson(response['data']);
      }
      
      throw ServerException('Invalid response format');
    } catch (e) {
      if (e is ServerException) rethrow;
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
      final queryParams = <String, dynamic>{
        'timeRange': timeRange.name,
      };
      
      if (courseId != null && courseId.isNotEmpty) {
        queryParams['courseId'] = courseId;
      }
      if (startDate != null) {
        queryParams['startDate'] = startDate.toIso8601String();
      }
      if (endDate != null) {
        queryParams['endDate'] = endDate.toIso8601String();
      }
      
      final response = await _apiClient.get('/analytics/engagement', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        return EngagementAnalyticsData.fromJson(response['data']);
      }
      
      throw ServerException('Invalid response format');
    } catch (e) {
      if (e is ServerException) rethrow;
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
      final queryParams = <String, dynamic>{
        'metric': metric,
        'timeRange': timeRange.name,
      };
      
      if (courseId != null && courseId.isNotEmpty) {
        queryParams['courseId'] = courseId;
      }
      if (startDate != null) {
        queryParams['startDate'] = startDate.toIso8601String();
      }
      if (endDate != null) {
        queryParams['endDate'] = endDate.toIso8601String();
      }
      
      final response = await _apiClient.get('/analytics/chart-data', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> chartDataJson = response['data']['chartData'] ?? [];
        return chartDataJson.map((json) => ChartDataPoint.fromJson(json)).toList();
      }
      
      throw ServerException('Invalid response format');
    } catch (e) {
      if (e is ServerException) rethrow;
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
      final queryParams = <String, dynamic>{
        'timeRange': timeRange.name,
        'limit': limit,
        'sortBy': sortBy,
      };
      
      final response = await _apiClient.get('/analytics/top-courses', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> coursesJson = response['data']['courses'] ?? [];
        return coursesJson.map((json) => CoursePerformanceData.fromJson(json)).toList();
      }
      
      throw ServerException('Invalid response format');
    } catch (e) {
      if (e is ServerException) rethrow;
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
      final queryParams = <String, dynamic>{
        'timeRange': timeRange.name,
        'limit': limit,
      };
      
      if (courseId != null && courseId.isNotEmpty) {
        queryParams['courseId'] = courseId;
      }
      
      final response = await _apiClient.get('/analytics/student-performance', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> studentsJson = response['data']['students'] ?? [];
        return studentsJson.map((json) => StudentPerformanceData.fromJson(json)).toList();
      }
      
      throw ServerException('Invalid response format');
    } catch (e) {
      if (e is ServerException) rethrow;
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
      final queryParams = <String, dynamic>{
        'timeRange': timeRange.name,
      };
      
      if (courseId != null && courseId.isNotEmpty) {
        queryParams['courseId'] = courseId;
      }
      if (studentId != null && studentId.isNotEmpty) {
        queryParams['studentId'] = studentId;
      }
      
      final response = await _apiClient.get('/analytics/learning-progress', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        return LearningProgressData.fromJson(response['data']);
      }
      
      throw ServerException('Invalid response format');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch learning progress: ${e.toString()}');
    }
  }
  
  /// Get completion rates
  Future<CompletionRatesData> getCompletionRates({
    String? courseId,
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'timeRange': timeRange.name,
      };
      
      if (courseId != null && courseId.isNotEmpty) {
        queryParams['courseId'] = courseId;
      }
      
      final response = await _apiClient.get('/analytics/completion-rates', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        return CompletionRatesData.fromJson(response['data']);
      }
      
      throw ServerException('Invalid response format');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch completion rates: ${e.toString()}');
    }
  }
  
  /// Get activity heatmap data
  Future<List<ActivityHeatmapData>> getActivityHeatmap({
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
    String? courseId,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'timeRange': timeRange.name,
      };
      
      if (courseId != null && courseId.isNotEmpty) {
        queryParams['courseId'] = courseId;
      }
      
      final response = await _apiClient.get('/analytics/activity-heatmap', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> heatmapJson = response['data']['heatmap'] ?? [];
        return heatmapJson.map((json) => ActivityHeatmapData.fromJson(json)).toList();
      }
      
      throw ServerException('Invalid response format');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch activity heatmap: ${e.toString()}');
    }
  }
  
  /// Get geographic distribution data
  Future<List<GeographicData>> getGeographicDistribution({
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
    String? courseId,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'timeRange': timeRange.name,
      };
      
      if (courseId != null && courseId.isNotEmpty) {
        queryParams['courseId'] = courseId;
      }
      
      final response = await _apiClient.get('/analytics/geographic', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> geoJson = response['data']['geographic'] ?? [];
        return geoJson.map((json) => GeographicData.fromJson(json)).toList();
      }
      
      throw ServerException('Invalid response format');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch geographic distribution: ${e.toString()}');
    }
  }
  
  /// Get device analytics
  Future<DeviceAnalyticsData> getDeviceAnalytics({
    AnalyticsTimeRange timeRange = AnalyticsTimeRange.last30Days,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'timeRange': timeRange.name,
      };
      
      final response = await _apiClient.get('/analytics/devices', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        return DeviceAnalyticsData.fromJson(response['data']);
      }
      
      throw ServerException('Invalid response format');
    } catch (e) {
      if (e is ServerException) rethrow;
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
      final data = {
        'category': category.name,
        'timeRange': timeRange.name,
        'format': format,
      };
      
      if (courseId != null && courseId.isNotEmpty) {
        data['courseId'] = courseId;
      }
      
      final response = await _apiClient.post('/analytics/export', data: data);
      
      if (response['success'] == true && response['data'] != null) {
        return response['data']['downloadUrl'] ?? '';
      }
      
      throw ServerException('Failed to export analytics data');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to export analytics data: ${e.toString()}');
    }
  }
  
  /// Get real-time analytics
  Future<RealTimeAnalyticsData> getRealTimeAnalytics() async {
    try {
      final response = await _apiClient.get('/analytics/real-time');
      
      if (response['success'] == true && response['data'] != null) {
        return RealTimeAnalyticsData.fromJson(response['data']);
      }
      
      throw ServerException('Invalid response format');
    } catch (e) {
      if (e is ServerException) rethrow;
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
      final data = {
        'metrics': metrics,
        'dimensions': dimensions,
        'timeRange': timeRange.name,
      };
      
      if (filters != null && filters.isNotEmpty) {
        data['filters'] = filters;
      }
      
      final response = await _apiClient.post('/analytics/custom-report', data: data);
      
      if (response['success'] == true && response['data'] != null) {
        return CustomReportData.fromJson(response['data']);
      }
      
      throw ServerException('Invalid response format');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch custom report: ${e.toString()}');
    }
  }
}

/// Additional data models for analytics
class StudentAnalyticsData {
  final int totalStudents;
  final int activeStudents;
  final int newStudents;
  final double averageProgress;
  final List<ChartDataPoint> enrollmentTrend;
  final List<StudentPerformanceData> topPerformers;
  
  StudentAnalyticsData({
    required this.totalStudents,
    required this.activeStudents,
    required this.newStudents,
    required this.averageProgress,
    required this.enrollmentTrend,
    required this.topPerformers,
  });
  
  factory StudentAnalyticsData.fromJson(Map<String, dynamic> json) {
    return StudentAnalyticsData(
      totalStudents: json['totalStudents'] ?? 0,
      activeStudents: json['activeStudents'] ?? 0,
      newStudents: json['newStudents'] ?? 0,
      averageProgress: (json['averageProgress'] as num?)?.toDouble() ?? 0.0,
      enrollmentTrend: (json['enrollmentTrend'] as List<dynamic>? ?? [])
          .map((e) => ChartDataPoint.fromJson(e))
          .toList(),
      topPerformers: (json['topPerformers'] as List<dynamic>? ?? [])
          .map((e) => StudentPerformanceData.fromJson(e))
          .toList(),
    );
  }
}

class RevenueAnalyticsData {
  final double totalRevenue;
  final double monthlyRevenue;
  final double averageOrderValue;
  final List<RevenueData> revenueByMonth;
  final List<CourseRevenueData> topEarningCourses;
  
  RevenueAnalyticsData({
    required this.totalRevenue,
    required this.monthlyRevenue,
    required this.averageOrderValue,
    required this.revenueByMonth,
    required this.topEarningCourses,
  });
  
  factory RevenueAnalyticsData.fromJson(Map<String, dynamic> json) {
    return RevenueAnalyticsData(
      totalRevenue: (json['totalRevenue'] as num?)?.toDouble() ?? 0.0,
      monthlyRevenue: (json['monthlyRevenue'] as num?)?.toDouble() ?? 0.0,
      averageOrderValue: (json['averageOrderValue'] as num?)?.toDouble() ?? 0.0,
      revenueByMonth: (json['revenueByMonth'] as List<dynamic>? ?? [])
          .map((e) => RevenueData.fromJson(e))
          .toList(),
      topEarningCourses: (json['topEarningCourses'] as List<dynamic>? ?? [])
          .map((e) => CourseRevenueData.fromJson(e))
          .toList(),
    );
  }
}

class EngagementAnalyticsData {
  final double averageSessionDuration;
  final int totalSessions;
  final double bounceRate;
  final List<ChartDataPoint> engagementTrend;
  final List<ContentEngagementData> topContent;
  
  EngagementAnalyticsData({
    required this.averageSessionDuration,
    required this.totalSessions,
    required this.bounceRate,
    required this.engagementTrend,
    required this.topContent,
  });
  
  factory EngagementAnalyticsData.fromJson(Map<String, dynamic> json) {
    return EngagementAnalyticsData(
      averageSessionDuration: (json['averageSessionDuration'] as num?)?.toDouble() ?? 0.0,
      totalSessions: json['totalSessions'] ?? 0,
      bounceRate: (json['bounceRate'] as num?)?.toDouble() ?? 0.0,
      engagementTrend: (json['engagementTrend'] as List<dynamic>? ?? [])
          .map((e) => ChartDataPoint.fromJson(e))
          .toList(),
      topContent: (json['topContent'] as List<dynamic>? ?? [])
          .map((e) => ContentEngagementData.fromJson(e))
          .toList(),
    );
  }
}

// Additional helper classes would be defined here...
class CoursePerformanceData {
  final String courseId;
  final String title;
  final int enrollments;
  final double completionRate;
  final double rating;
  
  CoursePerformanceData({
    required this.courseId,
    required this.title,
    required this.enrollments,
    required this.completionRate,
    required this.rating,
  });
  
  factory CoursePerformanceData.fromJson(Map<String, dynamic> json) {
    return CoursePerformanceData(
      courseId: json['courseId'] ?? '',
      title: json['title'] ?? '',
      enrollments: json['enrollments'] ?? 0,
      completionRate: (json['completionRate'] as num?)?.toDouble() ?? 0.0,
      rating: (json['rating'] as num?)?.toDouble() ?? 0.0,
    );
  }
}

class StudentPerformanceData {
  final String studentId;
  final String name;
  final double averageScore;
  final int completedCourses;
  final double progressPercentage;
  
  StudentPerformanceData({
    required this.studentId,
    required this.name,
    required this.averageScore,
    required this.completedCourses,
    required this.progressPercentage,
  });
  
  factory StudentPerformanceData.fromJson(Map<String, dynamic> json) {
    return StudentPerformanceData(
      studentId: json['studentId'] ?? '',
      name: json['name'] ?? '',
      averageScore: (json['averageScore'] as num?)?.toDouble() ?? 0.0,
      completedCourses: json['completedCourses'] ?? 0,
      progressPercentage: (json['progressPercentage'] as num?)?.toDouble() ?? 0.0,
    );
  }
}

// More data classes would be defined here for complete implementation...
class LearningProgressData {
  factory LearningProgressData.fromJson(Map<String, dynamic> json) {
    return LearningProgressData();
  }
}

class CompletionRatesData {
  factory CompletionRatesData.fromJson(Map<String, dynamic> json) {
    return CompletionRatesData();
  }
}

class ActivityHeatmapData {
  factory ActivityHeatmapData.fromJson(Map<String, dynamic> json) {
    return ActivityHeatmapData();
  }
}

class GeographicData {
  factory GeographicData.fromJson(Map<String, dynamic> json) {
    return GeographicData();
  }
}

class DeviceAnalyticsData {
  factory DeviceAnalyticsData.fromJson(Map<String, dynamic> json) {
    return DeviceAnalyticsData();
  }
}

class RealTimeAnalyticsData {
  factory RealTimeAnalyticsData.fromJson(Map<String, dynamic> json) {
    return RealTimeAnalyticsData();
  }
}

class CustomReportData {
  factory CustomReportData.fromJson(Map<String, dynamic> json) {
    return CustomReportData();
  }
}

class CourseRevenueData {
  factory CourseRevenueData.fromJson(Map<String, dynamic> json) {
    return CourseRevenueData();
  }
}

class ContentEngagementData {
  factory ContentEngagementData.fromJson(Map<String, dynamic> json) {
    return ContentEngagementData();
  }
}