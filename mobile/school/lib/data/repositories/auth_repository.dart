import '../models/auth_models.dart';
import '../services/auth_service.dart';
import '../../core/errors/exceptions.dart';

/// Repository for handling authentication-related data operations
class AuthRepository {
  final AuthService _authService;
  
  AuthRepository(this._authService);
  
  /// Login with email and password
  Future<AuthResponse> login({
    required String email,
    required String password,
    bool rememberMe = false,
  }) async {
    try {
      return await _authService.login(
        email: email,
        password: password,
        rememberMe: rememberMe,
      );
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
      return await _authService.register(
        email: email,
        password: password,
        firstName: firstName,
        lastName: lastName,
        phoneNumber: phoneNumber,
        organizationName: organizationName,
        acceptTerms: acceptTerms,
      );
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Registration failed: ${e.toString()}');
    }
  }
  
  /// Send password reset email
  Future<void> forgotPassword({required String email}) async {
    try {
      await _authService.forgotPassword(email: email);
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
      await _authService.resetPassword(
        token: token,
        newPassword: newPassword,
      );
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Password reset failed: ${e.toString()}');
    }
  }
  
  /// Verify email with token
  Future<void> verifyEmail({required String token}) async {
    try {
      await _authService.verifyEmail(token: token);
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Email verification failed: ${e.toString()}');
    }
  }
  
  /// Resend email verification
  Future<void> resendEmailVerification({required String email}) async {
    try {
      await _authService.resendEmailVerification(email: email);
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to resend verification email: ${e.toString()}');
    }
  }
  
  /// Refresh authentication token
  Future<AuthResponse> refreshToken({required String refreshToken}) async {
    try {
      return await _authService.refreshToken(refreshToken: refreshToken);
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Token refresh failed: ${e.toString()}');
    }
  }
  
  /// Logout user
  Future<void> logout() async {
    try {
      await _authService.logout();
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Logout failed: ${e.toString()}');
    }
  }
  
  /// Get current user profile
  Future<User> getCurrentUser() async {
    try {
      return await _authService.getCurrentUser();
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
      return await _authService.updateProfile(
        firstName: firstName,
        lastName: lastName,
        phoneNumber: phoneNumber,
        organizationName: organizationName,
        bio: bio,
        website: website,
        location: location,
        timezone: timezone,
      );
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
      await _authService.changePassword(
        currentPassword: currentPassword,
        newPassword: newPassword,
      );
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Password change failed: ${e.toString()}');
    }
  }
  
  /// Upload profile avatar
  Future<String> uploadAvatar({required String filePath}) async {
    try {
      return await _authService.uploadAvatar(filePath: filePath);
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Avatar upload failed: ${e.toString()}');
    }
  }
  
  /// Delete user account
  Future<void> deleteAccount({required String password}) async {
    try {
      await _authService.deleteAccount(password: password);
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Account deletion failed: ${e.toString()}');
    }
  }
  
  /// Enable two-factor authentication
  Future<TwoFactorSetupData> enableTwoFactor() async {
    try {
      return await _authService.enableTwoFactor();
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to enable 2FA: ${e.toString()}');
    }
  }
  
  /// Verify two-factor authentication setup
  Future<List<String>> verifyTwoFactor({required String code}) async {
    try {
      return await _authService.verifyTwoFactor(code: code);
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('2FA verification failed: ${e.toString()}');
    }
  }
  
  /// Disable two-factor authentication
  Future<void> disableTwoFactor({required String password}) async {
    try {
      await _authService.disableTwoFactor(password: password);
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to disable 2FA: ${e.toString()}');
    }
  }
  
  /// Get active sessions
  Future<List<UserSession>> getActiveSessions() async {
    try {
      return await _authService.getActiveSessions();
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to get active sessions: ${e.toString()}');
    }
  }
  
  /// Revoke session
  Future<void> revokeSession({required String sessionId}) async {
    try {
      await _authService.revokeSession(sessionId: sessionId);
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to revoke session: ${e.toString()}');
    }
  }
  
  /// Revoke all sessions except current
  Future<void> revokeAllSessions() async {
    try {
      await _authService.revokeAllSessions();
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to revoke all sessions: ${e.toString()}');
    }
  }
  
  /// Check if user is authenticated
  Future<bool> isAuthenticated() async {
    try {
      return await _authService.isAuthenticated();
    } catch (e) {
      return false;
    }
  }
  
  /// Get stored authentication token
  Future<String?> getStoredToken() async {
    try {
      return await _authService.getStoredToken();
    } catch (e) {
      return null;
    }
  }
  
  /// Clear stored authentication data
  Future<void> clearStoredAuth() async {
    try {
      await _authService.clearStoredAuth();
    } catch (e) {
      // Ignore errors when clearing stored data
    }
  }
}