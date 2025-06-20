import 'package:dio/dio.dart';
import '../models/school_model.dart';
import '../../core/errors/api_exceptions.dart';
import 'api_client.dart';

class SchoolService {
  final ApiClient _apiClient;

  SchoolService(this._apiClient);

  Future<SchoolListResponse> getSchools({
    int page = 1,
    int limit = 10,
    String? searchQuery,
    String? status,
    String? subscriptionTier,
    String? sortBy,
    String? sortOrder,
  }) async {
    try {
      final queryParams = {
        'page': page.toString(),
        'limit': limit.toString(),
        if (searchQuery != null && searchQuery.isNotEmpty) 'search': searchQuery,
        if (status != null && status.isNotEmpty) 'status': status,
        if (subscriptionTier != null && subscriptionTier.isNotEmpty) 'subscriptionTier': subscriptionTier,
        if (sortBy != null && sortBy.isNotEmpty) 'sortBy': sortBy,
        if (sortOrder != null && sortOrder.isNotEmpty) 'sortOrder': sortOrder,
      };

      final response = await _apiClient.get('/admin/schools', queryParameters: queryParams);
      return SchoolListResponse.fromJson(response.data);
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw Exception('Failed to fetch schools: ${e.toString()}');
    }
  }

  Future<SchoolModel> getSchoolById(String id) async {
    try {
      final response = await _apiClient.get('/admin/schools/$id');
      return SchoolModel.fromJson(response.data);
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw Exception('Failed to fetch school details: ${e.toString()}');
    }
  }

  Future<SchoolModel> createSchool(Map<String, dynamic> schoolData) async {
    try {
      final response = await _apiClient.post('/admin/schools', data: schoolData);
      return SchoolModel.fromJson(response.data);
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw Exception('Failed to create school: ${e.toString()}');
    }
  }

  Future<SchoolModel> updateSchool(String id, Map<String, dynamic> schoolData) async {
    try {
      final response = await _apiClient.put('/admin/schools/$id', data: schoolData);
      return SchoolModel.fromJson(response.data);
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw Exception('Failed to update school: ${e.toString()}');
    }
  }

  Future<void> changeSchoolStatus(String id, bool isActive) async {
    try {
      await _apiClient.patch('/admin/schools/$id/status', data: {'isActive': isActive});
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw Exception('Failed to change school status: ${e.toString()}');
    }
  }

  Future<void> deleteSchool(String id) async {
    try {
      await _apiClient.delete('/admin/schools/$id');
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw Exception('Failed to delete school: ${e.toString()}');
    }
  }

  Future<List<SubscriptionPlan>> getSubscriptionPlans() async {
    try {
      final response = await _apiClient.get('/admin/subscription-plans');
      final List<dynamic> plansJson = response.data;
      return plansJson.map((json) => SubscriptionPlan.fromJson(json)).toList();
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw Exception('Failed to fetch subscription plans: ${e.toString()}');
    }
  }

  Future<SchoolModel> updateSubscription(String schoolId, String planId, Map<String, dynamic> billingInfo) async {
    try {
      final response = await _apiClient.put('/admin/schools/$schoolId/subscription', data: {
        'planId': planId,
        'billingInfo': billingInfo,
      });
      return SchoolModel.fromJson(response.data);
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw Exception('Failed to update subscription: ${e.toString()}');
    }
  }

  Exception _handleDioException(DioException e) {
    switch (e.response?.statusCode) {
      case 400:
        return BadRequestException(e.response?.data['message'] ?? 'Bad request');
      case 401:
        return UnauthorizedException('Unauthorized access');
      case 403:
        return ForbiddenException('Access forbidden');
      case 404:
        return NotFoundException('School not found');
      case 500:
      case 502:
      case 503:
        return ServerException('Server error: ${e.response?.statusCode}');
      default:
        return Exception('Network error: ${e.message}');
    }
  }
}