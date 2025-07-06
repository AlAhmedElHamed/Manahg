import '../network/api_client.dart';
import '../errors/exceptions.dart';
import '../../data/models/analytics_models.dart';

class AnalyticsService {
  final ApiClient _apiClient;
  
  AnalyticsService(this._apiClient);
  
  // Get dashboard analytics overview
  Future<AnalyticsOverview> getDashboardAnalytics() async {
    try {
      final response = await _apiClient.get('/analytics/dashboard');
      
      if (response.statusCode == 200) {
        return AnalyticsOverview.fromJson(response.data);
      } else {
        throw ServerException('Failed to fetch dashboard analytics');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to fetch dashboard analytics: ${e.toString()}');
    }
  }
  
  // Get student analytics
  Future<StudentAnalytics> getStudentAnalytics({
    String? timeRange,
    String? courseId,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        if (timeRange != null) 'time_range': timeRange,
        if (courseId != null) 'course_id': courseId,
      };
      
      final response = await _apiClient.get('/analytics/students', queryParams: queryParams);
      
      if (response.statusCode == 200) {
        return StudentAnalytics.fromJson(response.data);
      } else {
        throw ServerException('Failed to fetch student analytics');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to fetch student analytics: ${e.toString()}');
    }
  }
  
  // Get course analytics
  Future<CourseAnalytics> getCourseAnalytics({
    String? timeRange,
    String? courseId,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        if (timeRange != null) 'time_range': timeRange,
        if (courseId != null) 'course_id': courseId,
      };
      
      final response = await _apiClient.get('/analytics/courses', queryParams: queryParams);
      
      if (response.statusCode == 200) {
        return CourseAnalytics.fromJson(response.data);
      } else {
        throw ServerException('Failed to fetch course analytics');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to fetch course analytics: ${e.toString()}');
    }
  }
  
  // Get revenue analytics
  Future<RevenueAnalytics> getRevenueAnalytics({
    String? timeRange,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        if (timeRange != null) 'time_range': timeRange,
      };
      
      final response = await _apiClient.get('/analytics/revenue', queryParams: queryParams);
      
      if (response.statusCode == 200) {
        return RevenueAnalytics.fromJson(response.data);
      } else {
        throw ServerException('Failed to fetch revenue analytics');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to fetch revenue analytics: ${e.toString()}');
    }
  }
  
  // Get engagement analytics
  Future<EngagementAnalytics> getEngagementAnalytics({
    String? timeRange,
    String? courseId,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        if (timeRange != null) 'time_range': timeRange,
        if (courseId != null) 'course_id': courseId,
      };
      
      final response = await _apiClient.get('/analytics/engagement', queryParams: queryParams);
      
      if (response.statusCode == 200) {
        return EngagementAnalytics.fromJson(response.data);
      } else {
        throw ServerException('Failed to fetch engagement analytics');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to fetch engagement analytics: ${e.toString()}');
    }
  }
  
  // Get chart data
  Future<List<ChartData>> getChartData({
    required String chartType,
    String? timeRange,
    String? courseId,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'chart_type': chartType,
        if (timeRange != null) 'time_range': timeRange,
        if (courseId != null) 'course_id': courseId,
      };
      
      final response = await _apiClient.get('/analytics/charts', queryParams: queryParams);
      
      if (response.statusCode == 200) {
        final List<dynamic> chartDataJson = response.data['chart_data'] ?? [];
        return chartDataJson.map((json) => ChartData.fromJson(json)).toList();
      } else {
        throw ServerException('Failed to fetch chart data');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to fetch chart data: ${e.toString()}');
    }
  }
  
  // Get top performing courses
  Future<List<TopCourse>> getTopCourses({
    int limit = 10,
    String? timeRange,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'limit': limit,
        if (timeRange != null) 'time_range': timeRange,
      };
      
      final response = await _apiClient.get('/analytics/top-courses', queryParams: queryParams);
      
      if (response.statusCode == 200) {
        final List<dynamic> coursesJson = response.data['courses'] ?? [];
        return coursesJson.map((json) => TopCourse.fromJson(json)).toList();
      } else {
        throw ServerException('Failed to fetch top courses');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to fetch top courses: ${e.toString()}');
    }
  }
  
  // Get student performance data
  Future<List<StudentPerformance>> getStudentPerformance({
    String? courseId,
    String? timeRange,
    int limit = 20,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'limit': limit,
        if (courseId != null) 'course_id': courseId,
        if (timeRange != null) 'time_range': timeRange,
      };
      
      final response = await _apiClient.get('/analytics/student-performance', queryParams: queryParams);
      
      if (response.statusCode == 200) {
        final List<dynamic> performanceJson = response.data['performance'] ?? [];
        return performanceJson.map((json) => StudentPerformance.fromJson(json)).toList();
      } else {
        throw ServerException('Failed to fetch student performance');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to fetch student performance: ${e.toString()}');
    }
  }
}