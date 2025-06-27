import '../../core/network/api_client.dart';
import '../../core/storage/secure_storage.dart';
import '../models/auth_models.dart';
import '../../core/errors/exceptions.dart';

/// Service for handling authentication-related API calls
class AuthService {
  final ApiClient _apiClient;
  final SecureStorage _secureStorage;
  
  AuthService(this._apiClient, this._secureStorage);
  
  static const String _tokenKey = 'auth_token';
  static const String _refreshTokenKey = 'refresh_token';
  static const String _userKey = 'user_data';
  
  /// Login with email and password
  Future<AuthResponse> login({
    required String email,
    required String password,
    bool rememberMe = false,
  }) async {
    try {
      final data = {
        'email': email,
        'password': password,
        'rememberMe': rememberMe,
      };
      
      final response = await _apiClient.post('/auth/login', data: data);
      
      if (response['success'] == true && response['data'] != null) {
        final authResponse = AuthResponse.fromJson(response['data']);
        
        // Store authentication data
        await _storeAuthData(authResponse);
        
        return authResponse;
      }
      
      throw ServerException(response['message'] ?? 'Login failed');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Login failed: ${e.toString()}');
    }
  }
  
  /// Register new user account
  Future<AuthResponse> register({
    required String email,
    required String password,
    required String firstName,
    required String lastName,
    String? phoneNumber,
    String? organizationName,
    bool acceptTerms = false,
  }) async {
    try {
      final data = {
        'email': email,
        'password': password,
        'firstName': firstName,
        'lastName': lastName,
        'acceptTerms': acceptTerms,
      };
      
      if (phoneNumber != null && phoneNumber.isNotEmpty) {
        data['phoneNumber'] = phoneNumber;
      }
      if (organizationName != null && organizationName.isNotEmpty) {
        data['organizationName'] = organizationName;
      }
      
      final response = await _apiClient.post('/auth/register', data: data);
      
      if (response['success'] == true && response['data'] != null) {
        final authResponse = AuthResponse.fromJson(response['data']);
        
        // Store authentication data
        await _storeAuthData(authResponse);
        
        return authResponse;
      }
      
      throw ServerException(response['message'] ?? 'Registration failed');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Registration failed: ${e.toString()}');
    }
  }
  
  /// Send password reset email
  Future<void> forgotPassword({required String email}) async {
    try {
      final data = {'email': email};
      
      final response = await _apiClient.post('/auth/forgot-password', data: data);
      
      if (response['success'] != true) {
        throw ServerException(response['message'] ?? 'Password reset failed');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Password reset failed: ${e.toString()}');
    }
  }
  
  /// Reset password with token
  Future<void> resetPassword({
    required String token,
    required String newPassword,
  }) async {
    try {
      final data = {
        'token': token,
        'newPassword': newPassword,
      };
      
      final response = await _apiClient.post('/auth/reset-password', data: data);
      
      if (response['success'] != true) {
        throw ServerException(response['message'] ?? 'Password reset failed');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Password reset failed: ${e.toString()}');
    }
  }
  
  /// Verify email with token
  Future<void> verifyEmail({required String token}) async {
    try {
      final data = {'token': token};
      
      final response = await _apiClient.post('/auth/verify-email', data: data);
      
      if (response['success'] != true) {
        throw ServerException(response['message'] ?? 'Email verification failed');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Email verification failed: ${e.toString()}');
    }
  }
  
  /// Resend email verification
  Future<void> resendEmailVerification({required String email}) async {
    try {
      final data = {'email': email};
      
      final response = await _apiClient.post('/auth/resend-verification', data: data);
      
      if (response['success'] != true) {
        throw ServerException(response['message'] ?? 'Failed to resend verification email');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to resend verification email: ${e.toString()}');
    }
  }
  
  /// Refresh authentication token
  Future<AuthResponse> refreshToken({required String refreshToken}) async {
    try {
      final data = {'refreshToken': refreshToken};
      
      final response = await _apiClient.post('/auth/refresh-token', data: data);
      
      if (response['success'] == true && response['data'] != null) {
        final authResponse = AuthResponse.fromJson(response['data']);
        
        // Update stored authentication data
        await _storeAuthData(authResponse);
        
        return authResponse;
      }
      
      throw ServerException(response['message'] ?? 'Token refresh failed');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Token refresh failed: ${e.toString()}');
    }
  }
  
  /// Logout user
  Future<void> logout() async {
    try {
      await _apiClient.post('/auth/logout');
    } catch (e) {
      // Continue with logout even if API call fails
    } finally {
      // Always clear stored authentication data
      await clearStoredAuth();
    }
  }
  
  /// Get current user profile
  Future<User> getCurrentUser() async {
    try {
      final response = await _apiClient.get('/auth/me');
      
      if (response['success'] == true && response['data'] != null) {
        final user = User.fromJson(response['data']);
        
        // Update stored user data
        await _secureStorage.write(_userKey, user.toJson().toString());
        
        return user;
      }
      
      throw ServerException(response['message'] ?? 'Failed to get current user');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to get current user: ${e.toString()}');
    }
  }
  
  /// Update user profile
  Future<User> updateProfile({
    String? firstName,
    String? lastName,
    String? phoneNumber,
    String? organizationName,
    String? bio,
    String? website,
    String? location,
    String? timezone,
  }) async {
    try {
      final data = <String, dynamic>{};
      
      if (firstName != null) data['firstName'] = firstName;
      if (lastName != null) data['lastName'] = lastName;
      if (phoneNumber != null) data['phoneNumber'] = phoneNumber;
      if (organizationName != null) data['organizationName'] = organizationName;
      if (bio != null) data['bio'] = bio;
      if (website != null) data['website'] = website;
      if (location != null) data['location'] = location;
      if (timezone != null) data['timezone'] = timezone;
      
      final response = await _apiClient.put('/auth/profile', data: data);
      
      if (response['success'] == true && response['data'] != null) {
        final user = User.fromJson(response['data']);
        
        // Update stored user data
        await _secureStorage.write(_userKey, user.toJson().toString());
        
        return user;
      }
      
      throw ServerException(response['message'] ?? 'Profile update failed');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Profile update failed: ${e.toString()}');
    }
  }
  
  /// Change user password
  Future<void> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    try {
      final data = {
        'currentPassword': currentPassword,
        'newPassword': newPassword,
      };
      
      final response = await _apiClient.put('/auth/change-password', data: data);
      
      if (response['success'] != true) {
        throw ServerException(response['message'] ?? 'Password change failed');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Password change failed: ${e.toString()}');
    }
  }
  
  /// Upload profile avatar
  Future<String> uploadAvatar({required String filePath}) async {
    try {
      final response = await _apiClient.uploadFile('/auth/avatar', filePath);
      
      if (response['success'] == true && response['data'] != null) {
        return response['data']['avatarUrl'] ?? '';
      }
      
      throw ServerException(response['message'] ?? 'Avatar upload failed');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Avatar upload failed: ${e.toString()}');
    }
  }
  
  /// Delete user account
  Future<void> deleteAccount({required String password}) async {
    try {
      final data = {'password': password};
      
      final response = await _apiClient.delete('/auth/account', data: data);
      
      if (response['success'] != true) {
        throw ServerException(response['message'] ?? 'Account deletion failed');
      }
      
      // Clear stored authentication data
      await clearStoredAuth();
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Account deletion failed: ${e.toString()}');
    }
  }
  
  /// Enable two-factor authentication
  Future<TwoFactorSetupData> enableTwoFactor() async {
    try {
      final response = await _apiClient.post('/auth/2fa/enable');
      
      if (response['success'] == true && response['data'] != null) {
        return TwoFactorSetupData.fromJson(response['data']);
      }
      
      throw ServerException(response['message'] ?? 'Failed to enable 2FA');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to enable 2FA: ${e.toString()}');
    }
  }
  
  /// Verify two-factor authentication setup
  Future<List<String>> verifyTwoFactor({required String code}) async {
    try {
      final data = {'code': code};
      
      final response = await _apiClient.post('/auth/2fa/verify', data: data);
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> backupCodes = response['data']['backupCodes'] ?? [];
        return backupCodes.cast<String>();
      }
      
      throw ServerException(response['message'] ?? '2FA verification failed');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('2FA verification failed: ${e.toString()}');
    }
  }
  
  /// Disable two-factor authentication
  Future<void> disableTwoFactor({required String password}) async {
    try {
      final data = {'password': password};
      
      final response = await _apiClient.post('/auth/2fa/disable', data: data);
      
      if (response['success'] != true) {
        throw ServerException(response['message'] ?? 'Failed to disable 2FA');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to disable 2FA: ${e.toString()}');
    }
  }
  
  /// Get active sessions
  Future<List<UserSession>> getActiveSessions() async {
    try {
      final response = await _apiClient.get('/auth/sessions');
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> sessionsJson = response['data']['sessions'] ?? [];
        return sessionsJson.map((json) => UserSession.fromJson(json)).toList();
      }
      
      throw ServerException(response['message'] ?? 'Failed to get active sessions');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to get active sessions: ${e.toString()}');
    }
  }
  
  /// Revoke session
  Future<void> revokeSession({required String sessionId}) async {
    try {
      final response = await _apiClient.delete('/auth/sessions/$sessionId');
      
      if (response['success'] != true) {
        throw ServerException(response['message'] ?? 'Failed to revoke session');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to revoke session: ${e.toString()}');
    }
  }
  
  /// Revoke all sessions except current
  Future<void> revokeAllSessions() async {
    try {
      final response = await _apiClient.delete('/auth/sessions');
      
      if (response['success'] != true) {
        throw ServerException(response['message'] ?? 'Failed to revoke all sessions');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to revoke all sessions: ${e.toString()}');
    }
  }
  
  /// Check if user is authenticated
  Future<bool> isAuthenticated() async {
    try {
      final token = await _secureStorage.read(_tokenKey);
      if (token == null || token.isEmpty) {
        return false;
      }
      
      // Optionally verify token with server
      final response = await _apiClient.get('/auth/verify-token');
      return response['success'] == true;
    } catch (e) {
      return false;
    }
  }
  
  /// Get stored authentication token
  Future<String?> getStoredToken() async {
    try {
      return await _secureStorage.read(_tokenKey);
    } catch (e) {
      return null;
    }
  }
  
  /// Clear stored authentication data
  Future<void> clearStoredAuth() async {
    try {
      await Future.wait([
        _secureStorage.delete(_tokenKey),
        _secureStorage.delete(_refreshTokenKey),
        _secureStorage.delete(_userKey),
      ]);
    } catch (e) {
      // Ignore errors when clearing stored data
    }
  }
  
  /// Store authentication data securely
  Future<void> _storeAuthData(AuthResponse authResponse) async {
    try {
      await Future.wait([
        _secureStorage.write(_tokenKey, authResponse.accessToken),
        _secureStorage.write(_refreshTokenKey, authResponse.refreshToken),
        _secureStorage.write(_userKey, authResponse.user.toJson().toString()),
      ]);
    } catch (e) {
      // Log error but don't throw to avoid breaking the auth flow
      print('Failed to store auth data: $e');
    }
  }
}