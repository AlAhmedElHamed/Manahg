import 'package:jwt_decoder/jwt_decoder.dart';

import '../network/api_client.dart';
import '../storage/secure_storage_service.dart';
import '../errors/exceptions.dart';
import '../../data/models/auth_models.dart';

class AuthService {
  final ApiClient _apiClient;
  final SecureStorageService _secureStorage;
  
  AuthService(this._apiClient, this._secureStorage);
  
  // Login for instructors/school owners
  Future<LoginResponse> login({
    required String email,
    required String password,
    String? schoolCode,
  }) async {
    try {
      final response = await _apiClient.post(
        '/auth/school/login',
        data: {
          'email': email,
          'password': password,
          if (schoolCode != null) 'school_code': schoolCode,
        },
      );
      
      if (response.statusCode == 200) {
        final loginResponse = LoginResponse.fromJson(response.data);
        
        // Store authentication data
        await _secureStorage.storeAuthData(
          token: loginResponse.accessToken,
          refreshToken: loginResponse.refreshToken,
          userId: loginResponse.user.id,
          role: loginResponse.user.role,
          schoolId: loginResponse.user.schoolId,
          instructorId: loginResponse.user.instructorId,
        );
        
        return loginResponse;
      } else {
        throw AuthenticationException('Login failed');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw AuthenticationException('Login failed: ${e.toString()}');
    }
  }
  
  // Register new instructor account
  Future<RegisterResponse> register({
    required String firstName,
    required String lastName,
    required String email,
    required String password,
    required String confirmPassword,
    String? schoolCode,
    String? phoneNumber,
  }) async {
    try {
      if (password != confirmPassword) {
        throw ValidationException('Passwords do not match');
      }
      
      final response = await _apiClient.post(
        '/auth/school/register',
        data: {
          'first_name': firstName,
          'last_name': lastName,
          'email': email,
          'password': password,
          'password_confirmation': confirmPassword,
          if (schoolCode != null) 'school_code': schoolCode,
          if (phoneNumber != null) 'phone_number': phoneNumber,
        },
      );
      
      if (response.statusCode == 201) {
        return RegisterResponse.fromJson(response.data);
      } else {
        throw AuthenticationException('Registration failed');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw AuthenticationException('Registration failed: ${e.toString()}');
    }
  }
  
  // Logout
  Future<void> logout() async {
    try {
      final token = await _secureStorage.getToken();
      if (token != null) {
        await _apiClient.post('/auth/logout');
      }
    } catch (e) {
      // Continue with logout even if API call fails
    } finally {
      await _secureStorage.clearAuthData();
    }
  }
  
  // Check if user is authenticated
  Future<bool> isAuthenticated() async {
    final token = await _secureStorage.getToken();
    if (token == null || token.isEmpty) {
      return false;
    }
    
    // Check if token is expired
    try {
      return !JwtDecoder.isExpired(token);
    } catch (e) {
      return false;
    }
  }
  
  // Get current user info
  Future<User?> getCurrentUser() async {
    try {
      final response = await _apiClient.get('/auth/me');
      
      if (response.statusCode == 200) {
        return User.fromJson(response.data['user']);
      }
    } catch (e) {
      // Return null if unable to get user info
    }
    return null;
  }
  
  // Refresh token
  Future<bool> refreshToken() async {
    try {
      final refreshToken = await _secureStorage.getRefreshToken();
      if (refreshToken == null) {
        return false;
      }
      
      final response = await _apiClient.post(
        '/auth/refresh',
        data: {'refresh_token': refreshToken},
      );
      
      if (response.statusCode == 200) {
        final newToken = response.data['access_token'];
        final newRefreshToken = response.data['refresh_token'];
        
        await _secureStorage.storeToken(newToken);
        await _secureStorage.storeRefreshToken(newRefreshToken);
        
        return true;
      }
    } catch (e) {
      // Refresh failed
    }
    return false;
  }
  
  // Forgot password
  Future<void> forgotPassword(String email) async {
    try {
      await _apiClient.post(
        '/auth/forgot-password',
        data: {'email': email},
      );
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw AuthenticationException('Failed to send reset email: ${e.toString()}');
    }
  }
  
  // Reset password
  Future<void> resetPassword({
    required String token,
    required String email,
    required String password,
    required String confirmPassword,
  }) async {
    try {
      if (password != confirmPassword) {
        throw ValidationException('Passwords do not match');
      }
      
      await _apiClient.post(
        '/auth/reset-password',
        data: {
          'token': token,
          'email': email,
          'password': password,
          'password_confirmation': confirmPassword,
        },
      );
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw AuthenticationException('Failed to reset password: ${e.toString()}');
    }
  }
  
  // Change password
  Future<void> changePassword({
    required String currentPassword,
    required String newPassword,
    required String confirmPassword,
  }) async {
    try {
      if (newPassword != confirmPassword) {
        throw ValidationException('New passwords do not match');
      }
      
      await _apiClient.post(
        '/auth/change-password',
        data: {
          'current_password': currentPassword,
          'new_password': newPassword,
          'new_password_confirmation': confirmPassword,
        },
      );
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw AuthenticationException('Failed to change password: ${e.toString()}');
    }
  }
  
  // Verify email
  Future<void> verifyEmail(String token) async {
    try {
      await _apiClient.post(
        '/auth/verify-email',
        data: {'token': token},
      );
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw AuthenticationException('Failed to verify email: ${e.toString()}');
    }
  }
  
  // Resend verification email
  Future<void> resendVerificationEmail() async {
    try {
      await _apiClient.post('/auth/resend-verification');
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw AuthenticationException('Failed to resend verification email: ${e.toString()}');
    }
  }
  
  // Get user role
  Future<String?> getUserRole() async {
    return await _secureStorage.getUserRole();
  }
  
  // Get school ID
  Future<String?> getSchoolId() async {
    return await _secureStorage.getSchoolId();
  }
  
  // Get instructor ID
  Future<String?> getInstructorId() async {
    return await _secureStorage.getInstructorId();
  }
  
  // Check if user has specific role
  Future<bool> hasRole(String role) async {
    final userRole = await getUserRole();
    return userRole == role;
  }
  
  // Check if user is school owner
  Future<bool> isSchoolOwner() async {
    return await hasRole('school_owner');
  }
  
  // Check if user is instructor
  Future<bool> isInstructor() async {
    return await hasRole('instructor');
  }
}