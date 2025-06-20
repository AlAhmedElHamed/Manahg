import 'package:dio/dio.dart';
import '../models/analytics_model.dart';
import '../../core/network/api_client.dart';
import '../../core/errors/exceptions.dart';

class AnalyticsService {
  final ApiClient _apiClient;

  AnalyticsService(this._apiClient);

  /// Fetches the analytics dashboard data with optional filters
  Future<AnalyticsDashboardModel> getAnalyticsDashboard({
    AnalyticsFilterOptions? filterOptions,
  }) async {
    try {
      final Map<String, dynamic> queryParams = {};
      
      if (filterOptions != null) {
        queryParams['timeRange'] = filterOptions.timeRange;
        
        if (filterOptions.startDate != null) {
          queryParams['startDate'] = filterOptions.startDate!.toIso8601String();
        }
        
        if (filterOptions.endDate != null) {
          queryParams['endDate'] = filterOptions.endDate!.toIso8601String();
        }
        
        if (filterOptions.schoolIds != null && filterOptions.schoolIds!.isNotEmpty) {
          queryParams['schoolIds'] = filterOptions.schoolIds!.join(',');
        }
        
        if (filterOptions.courseIds != null && filterOptions.courseIds!.isNotEmpty) {
          queryParams['courseIds'] = filterOptions.courseIds!.join(',');
        }
        
        if (filterOptions.country != null) {
          queryParams['country'] = filterOptions.country;
        }
      }

      final response = await _apiClient.get(
        '/api/admin/analytics/dashboard',
        queryParameters: queryParams,
      );
      
      final analyticsResponse = AnalyticsResponse.fromJson(response.data);
      return analyticsResponse.data;
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  /// Fetches user engagement metrics with optional filters
  Future<UserEngagementMetrics> getUserEngagementMetrics({
    AnalyticsFilterOptions? filterOptions,
  }) async {
    try {
      final Map<String, dynamic> queryParams = {};
      
      if (filterOptions != null) {
        queryParams['timeRange'] = filterOptions.timeRange;
        
        if (filterOptions.startDate != null) {
          queryParams['startDate'] = filterOptions.startDate!.toIso8601String();
        }
        
        if (filterOptions.endDate != null) {
          queryParams['endDate'] = filterOptions.endDate!.toIso8601String();
        }
        
        if (filterOptions.schoolIds != null && filterOptions.schoolIds!.isNotEmpty) {
          queryParams['schoolIds'] = filterOptions.schoolIds!.join(',');
        }
        
        if (filterOptions.country != null) {
          queryParams['country'] = filterOptions.country;
        }
      }

      final response = await _apiClient.get(
        '/api/admin/analytics/user-engagement',
        queryParameters: queryParams,
      );
      
      return UserEngagementMetrics.fromJson(response.data['data']);
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  /// Fetches revenue metrics with optional filters
  Future<RevenueMetrics> getRevenueMetrics({
    AnalyticsFilterOptions? filterOptions,
  }) async {
    try {
      final Map<String, dynamic> queryParams = {};
      
      if (filterOptions != null) {
        queryParams['timeRange'] = filterOptions.timeRange;
        
        if (filterOptions.startDate != null) {
          queryParams['startDate'] = filterOptions.startDate!.toIso8601String();
        }
        
        if (filterOptions.endDate != null) {
          queryParams['endDate'] = filterOptions.endDate!.toIso8601String();
        }
        
        if (filterOptions.schoolIds != null && filterOptions.schoolIds!.isNotEmpty) {
          queryParams['schoolIds'] = filterOptions.schoolIds!.join(',');
        }
        
        if (filterOptions.country != null) {
          queryParams['country'] = filterOptions.country;
        }
      }

      final response = await _apiClient.get(
        '/api/admin/analytics/revenue',
        queryParameters: queryParams,
      );
      
      return RevenueMetrics.fromJson(response.data['data']);
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  /// Fetches course metrics with optional filters
  Future<CourseMetrics> getCourseMetrics({
    AnalyticsFilterOptions? filterOptions,
  }) async {
    try {
      final Map<String, dynamic> queryParams = {};
      
      if (filterOptions != null) {
        queryParams['timeRange'] = filterOptions.timeRange;
        
        if (filterOptions.startDate != null) {
          queryParams['startDate'] = filterOptions.startDate!.toIso8601String();
        }
        
        if (filterOptions.endDate != null) {
          queryParams['endDate'] = filterOptions.endDate!.toIso8601String();
        }
        
        if (filterOptions.schoolIds != null && filterOptions.schoolIds!.isNotEmpty) {
          queryParams['schoolIds'] = filterOptions.schoolIds!.join(',');
        }
        
        if (filterOptions.courseIds != null && filterOptions.courseIds!.isNotEmpty) {
          queryParams['courseIds'] = filterOptions.courseIds!.join(',');
        }
      }

      final response = await _apiClient.get(
        '/api/admin/analytics/courses',
        queryParameters: queryParams,
      );
      
      return CourseMetrics.fromJson(response.data['data']);
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  /// Fetches KPI metrics with optional filters
  Future<List<KpiMetric>> getKpiMetrics({
    AnalyticsFilterOptions? filterOptions,
  }) async {
    try {
      final Map<String, dynamic> queryParams = {};
      
      if (filterOptions != null) {
        queryParams['timeRange'] = filterOptions.timeRange;
        
        if (filterOptions.startDate != null) {
          queryParams['startDate'] = filterOptions.startDate!.toIso8601String();
        }
        
        if (filterOptions.endDate != null) {
          queryParams['endDate'] = filterOptions.endDate!.toIso8601String();
        }
        
        if (filterOptions.schoolIds != null && filterOptions.schoolIds!.isNotEmpty) {
          queryParams['schoolIds'] = filterOptions.schoolIds!.join(',');
        }
      }

      final response = await _apiClient.get(
        '/api/admin/analytics/kpi',
        queryParameters: queryParams,
      );
      
      final List<dynamic> kpiData = response.data['data'];
      return kpiData.map((kpi) => KpiMetric.fromJson(kpi)).toList();
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  /// Helper method to handle Dio exceptions
  Exception _handleDioException(DioException e) {
    if (e.response != null) {
      final statusCode = e.response!.statusCode;
      final message = e.response!.data['message'] ?? e.message;

      if (statusCode == 401 || statusCode == 403) {
        return UnauthorizedException(message: message);
      } else if (statusCode == 404) {
        return NotFoundException(message: message);
      } else {
        return ServerException(message: message);
      }
    }
    return ServerException(message: e.message ?? 'Server error');
  }
}