import 'package:dio/dio.dart';
import '../models/system_health_model.dart';
import '../../core/network/api_client.dart';
import '../../core/errors/exceptions.dart';

class SystemHealthService {
  final ApiClient _apiClient;

  SystemHealthService(this._apiClient);

  /// Fetches the current system health status
  Future<SystemHealthModel> getSystemHealth() async {
    try {
      final response = await _apiClient.get('/api/admin/system/health');
      final healthResponse = SystemHealthResponse.fromJson(response.data);
      return healthResponse.data;
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  /// Fetches historical resource metrics for a specific resource type
  /// [resourceType] can be 'cpu', 'memory', 'disk', or 'network'
  /// [timeRange] can be 'hour', 'day', 'week', or 'month'
  Future<List<TimeSeriesData>> getResourceMetricsHistory(
      String resourceType, String timeRange) async {
    try {
      final response = await _apiClient.get(
          '/api/admin/system/metrics/$resourceType',
          queryParameters: {'timeRange': timeRange});
      
      final List<dynamic> metricsData = response.data['data'];
      return metricsData
          .map((metric) => TimeSeriesData.fromJson(metric))
          .toList();
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  /// Fetches error logs with pagination and filtering options
  Future<ErrorLogsResponse> getErrorLogs({
    int page = 1,
    int limit = 20,
    String? type,
    String? service,
    bool? isResolved,
    String? startDate,
    String? endDate,
  }) async {
    try {
      final Map<String, dynamic> queryParams = {
        'page': page,
        'limit': limit,
      };

      if (type != null) queryParams['type'] = type;
      if (service != null) queryParams['service'] = service;
      if (isResolved != null) queryParams['isResolved'] = isResolved;
      if (startDate != null) queryParams['startDate'] = startDate;
      if (endDate != null) queryParams['endDate'] = endDate;

      final response = await _apiClient.get('/api/admin/system/error-logs',
          queryParameters: queryParams);
      
      return ErrorLogsResponse.fromJson(response.data);
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  /// Marks an error log as resolved
  Future<void> resolveErrorLog(String errorId) async {
    try {
      await _apiClient.patch('/api/admin/system/error-logs/$errorId/resolve');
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