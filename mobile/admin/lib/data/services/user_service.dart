import 'package:dio/dio.dart';
import '../models/user_model.dart';
import '../../core/errors/api_exceptions.dart';
import '../../core/network/api_client.dart';

class UserService {
  final ApiClient _apiClient;

  UserService({required ApiClient apiClient}) : _apiClient = apiClient;

  Future<UserModel> createUser(Map<String, dynamic> userData) async {
    try {
      final response = await _apiClient.post('/admin/users', data: userData);
      return UserModel.fromJson(response.data['user']);
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw Exception('Failed to create user: $e');
    }
  }

  Future<UserListResponse> getUsers({
    int page = 1,
    int limit = 10,
    String? searchQuery,
    String? role,
    bool? isActive,
    String? sortBy,
    String? sortDirection,
  }) async {
    try {
      final queryParams = {
        'page': page.toString(),
        'limit': limit.toString(),
        if (searchQuery != null && searchQuery.isNotEmpty) 'search': searchQuery,
        if (role != null && role.isNotEmpty) 'role': role,
        if (isActive != null) 'isActive': isActive.toString(),
        if (sortBy != null && sortBy.isNotEmpty) 'sortBy': sortBy,
        if (sortDirection != null && sortDirection.isNotEmpty) 'sortDirection': sortDirection,
      };

      final response = await _apiClient.get('/admin/users', queryParameters: queryParams);
      final data = response.data;

      final List<UserModel> users = (data['users'] as List)
          .map((user) => UserModel.fromJson(user as Map<String, dynamic>))
          .toList();

      final meta = PaginationMeta.fromJson(data['meta'] as Map<String, dynamic>);

      return UserListResponse(users: users, meta: meta);
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw Exception('Failed to load users: $e');
    }
  }

  Future<UserModel> getUserById(String userId) async {
    try {
      final response = await _apiClient.get('/admin/users/$userId');
      return UserModel.fromJson(response.data['user']);
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw Exception('Failed to load user details: $e');
    }
  }

  Future<UserModel> updateUser(String userId, Map<String, dynamic> userData) async {
    try {
      final response = await _apiClient.put('/admin/users/$userId', data: userData);
      return UserModel.fromJson(response.data['user']);
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw Exception('Failed to update user: $e');
    }
  }

  Future<UserModel> changeUserStatus(String userId, bool isActive) async {
    try {
      final response = await _apiClient.patch(
        '/admin/users/$userId/status',
        data: {'isActive': isActive},
      );
      return UserModel.fromJson(response.data['user']);
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw Exception('Failed to change user status: $e');
    }
  }

  Future<void> deleteUser(String userId) async {
    try {
      await _apiClient.delete('/admin/users/$userId');
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw Exception('Failed to delete user: $e');
    }
  }

  Future<void> resetUserPassword(String userId) async {
    try {
      await _apiClient.post('/admin/users/$userId/reset-password');
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw Exception('Failed to reset user password: $e');
    }
  }

  Exception _handleDioException(DioException e) {
    switch (e.response?.statusCode) {
      case 400:
        return BadRequestException(e.response?.data['message'] ?? 'Bad request');
      case 401:
        return UnauthorizedException(e.response?.data['message'] ?? 'Unauthorized');
      case 403:
        return ForbiddenException(e.response?.data['message'] ?? 'Forbidden');
      case 404:
        return NotFoundException(e.response?.data['message'] ?? 'Not found');
      case 500:
      case 501:
      case 502:
      case 503:
        return ServerException(e.response?.data['message'] ?? 'Server error');
      default:
        return Exception('Network error: ${e.message}');
    }
  }
}

class UserListResponse {
  final List<UserModel> users;
  final PaginationMeta meta;

  UserListResponse({required this.users, required this.meta});
}

class PaginationMeta {
  final int currentPage;
  final int totalPages;
  final int totalItems;
  final int itemsPerPage;

  PaginationMeta({
    required this.currentPage,
    required this.totalPages,
    required this.totalItems,
    required this.itemsPerPage,
  });

  factory PaginationMeta.fromJson(Map<String, dynamic> json) {
    return PaginationMeta(
      currentPage: json['currentPage'] ?? 1,
      totalPages: json['totalPages'] ?? 1,
      totalItems: json['totalItems'] ?? 0,
      itemsPerPage: json['itemsPerPage'] ?? 10,
    );
  }
}