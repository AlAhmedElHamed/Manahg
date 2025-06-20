import 'package:dio/dio.dart';
import '../../config/environment.dart';
import '../../core/network/api_client.dart';
import '../../core/errors/auth_exceptions.dart';
import '../models/user_model.dart';

class AuthService {
  final ApiClient _apiClient;

  AuthService({required ApiClient apiClient}) : _apiClient = apiClient;

  /// Login with email and password
  Future<LoginResponse> login({
    required String email,
    required String password,
  }) async {
    try {
      final response = await _apiClient.post(
        '/auth/login',
        data: {
          'email': email,
          'password': password,
        },
      );

      return LoginResponse.fromJson(response.data);
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw AuthException('Login failed: ${e.toString()}');
    }
  }

  /// Logout current user
  Future<void> logout() async {
    try {
      await _apiClient.post('/auth/logout');
    } on DioException catch (e) {
      // Don't throw error for logout, just log it
      if (EnvironmentConfig.enableLogging) {
        print('Logout API error: ${e.message}');
      }
    }
  }

  /// Get current user profile
  Future<UserModel> getCurrentUser() async {
    try {
      final response = await _apiClient.get('/auth/me');
      return UserModel.fromJson(response.data['user']);
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw AuthException('Failed to get user profile: ${e.toString()}');
    }
  }

  /// Refresh access token
  Future<RefreshTokenResponse> refreshToken(String refreshToken) async {
    try {
      final response = await _apiClient.post(
        '/auth/refresh',
        data: {
          'refresh_token': refreshToken,
        },
      );

      return RefreshTokenResponse.fromJson(response.data);
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw AuthException('Token refresh failed: ${e.toString()}');
    }
  }

  /// Update user profile
  Future<UserModel> updateProfile({
    String? name,
    String? email,
    String? phone,
  }) async {
    try {
      final data = <String, dynamic>{};
      if (name != null) data['name'] = name;
      if (email != null) data['email'] = email;
      if (phone != null) data['phone'] = phone;

      final response = await _apiClient.put(
        '/auth/profile',
        data: data,
      );

      return UserModel.fromJson(response.data['user']);
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw AuthException('Profile update failed: ${e.toString()}');
    }
  }

  /// Change password
  Future<void> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    try {
      await _apiClient.put(
        '/auth/change-password',
        data: {
          'current_password': currentPassword,
          'new_password': newPassword,
        },
      );
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw AuthException('Password change failed: ${e.toString()}');
    }
  }

  /// Request password reset
  Future<void> requestPasswordReset(String email) async {
    try {
      await _apiClient.post(
        '/auth/forgot-password',
        data: {
          'email': email,
        },
      );
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw AuthException('Password reset request failed: ${e.toString()}');
    }
  }

  /// Reset password with token
  Future<void> resetPassword({
    required String token,
    required String newPassword,
  }) async {
    try {
      await _apiClient.post(
        '/auth/reset-password',
        data: {
          'token': token,
          'new_password': newPassword,
        },
      );
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw AuthException('Password reset failed: ${e.toString()}');
    }
  }

  /// Verify email with token
  Future<void> verifyEmail(String token) async {
    try {
      await _apiClient.post(
        '/auth/verify-email',
        data: {
          'token': token,
        },
      );
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw AuthException('Email verification failed: ${e.toString()}');
    }
  }

  /// Resend email verification
  Future<void> resendEmailVerification() async {
    try {
      await _apiClient.post('/auth/resend-verification');
    } on DioException catch (e) {
      throw _handleDioException(e);
    } catch (e) {
      throw AuthException('Failed to resend verification email: ${e.toString()}');
    }
  }

  /// Handle Dio exceptions and convert to AuthException
  AuthException _handleDioException(DioException e) {
    switch (e.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
        return AuthException('Connection timeout. Please check your internet connection.');
      
      case DioExceptionType.badResponse:
        final statusCode = e.response?.statusCode;
        final message = e.response?.data?['message'] ?? e.response?.data?['error'];
        
        switch (statusCode) {
          case 400:
            return AuthException(message ?? 'Invalid request. Please check your input.');
          case 401:
            return AuthException(message ?? 'Invalid credentials. Please try again.');
          case 403:
            return AuthException(message ?? 'Access denied. You don\'t have permission.');
          case 404:
            return AuthException(message ?? 'Service not found. Please try again later.');
          case 422:
            return AuthException(message ?? 'Validation error. Please check your input.');
          case 429:
            return AuthException(message ?? 'Too many requests. Please try again later.');
          case 500:
            return AuthException(message ?? 'Server error. Please try again later.');
          default:
            return AuthException(message ?? 'An error occurred. Please try again.');
        }
      
      case DioExceptionType.cancel:
        return AuthException('Request was cancelled.');
      
      case DioExceptionType.connectionError:
        return AuthException('Connection error. Please check your internet connection.');
      
      case DioExceptionType.badCertificate:
        return AuthException('Security certificate error. Please try again.');
      
      case DioExceptionType.unknown:
      default:
        return AuthException('An unexpected error occurred. Please try again.');
    }
  }
}