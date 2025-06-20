import 'package:flutter/foundation.dart';
import '../../data/models/user_model.dart';
import '../../data/services/auth_service.dart';
import '../../core/storage/secure_storage_service.dart';
import '../../core/errors/auth_exceptions.dart';

class AuthProvider with ChangeNotifier {
  final AuthService _authService;
  final SecureStorageService _storageService;

  AuthProvider({
    required AuthService authService,
    required SecureStorageService storageService,
  })  : _authService = authService,
        _storageService = storageService;

  // State variables
  UserModel? _currentUser;
  bool _isLoading = false;
  bool _isAuthenticated = false;
  String? _errorMessage;

  // Getters
  UserModel? get currentUser => _currentUser;
  bool get isLoading => _isLoading;
  bool get isAuthenticated => _isAuthenticated;
  String? get errorMessage => _errorMessage;

  // Authentication methods
  Future<void> login({
    required String email,
    required String password,
    bool rememberMe = false,
  }) async {
    try {
      _setLoading(true);
      _clearError();

      final loginResponse = await _authService.login(
        email: email,
        password: password,
      );

      // Store tokens securely
      await _storageService.storeToken(loginResponse.accessToken);
      if (loginResponse.refreshToken != null) {
        await _storageService.storeRefreshToken(loginResponse.refreshToken!);
      }

      // Store remember me preference
      if (rememberMe) {
        await _storageService.setRememberMe(true);
      }

      // Set current user
      _currentUser = loginResponse.user;
      _isAuthenticated = true;

      notifyListeners();
    } on AuthException catch (e) {
      _setError(e.message);
      rethrow;
    } catch (e) {
      _setError('An unexpected error occurred. Please try again.');
      rethrow;
    } finally {
      _setLoading(false);
    }
  }

  Future<void> logout() async {
    try {
      _setLoading(true);

      // Call logout API if needed
      try {
        await _authService.logout();
      } catch (e) {
        // Continue with local logout even if API call fails
        debugPrint('Logout API call failed: $e');
      }

      // Clear stored tokens and user data
      await _storageService.clearAll();

      // Reset state
      _currentUser = null;
      _isAuthenticated = false;
      _clearError();

      notifyListeners();
    } catch (e) {
      _setError('Error during logout. Please try again.');
    } finally {
      _setLoading(false);
    }
  }

  Future<void> checkAuthStatus() async {
    try {
      _setLoading(true);

      final token = await _storageService.getToken();
      if (token == null) {
        _isAuthenticated = false;
        notifyListeners();
        return;
      }

      // Verify token with backend
      final user = await _authService.getCurrentUser();
      _currentUser = user;
      _isAuthenticated = true;

      notifyListeners();
    } catch (e) {
      // Token might be expired or invalid
      await _storageService.clearAll();
      _isAuthenticated = false;
      _currentUser = null;
      notifyListeners();
    } finally {
      _setLoading(false);
    }
  }

  Future<void> refreshToken() async {
    try {
      final refreshToken = await _storageService.getRefreshToken();
      if (refreshToken == null) {
        throw AuthException('No refresh token available');
      }

      final response = await _authService.refreshToken(refreshToken);
      
      // Store new tokens
      await _storageService.storeToken(response.accessToken);
      if (response.refreshToken != null) {
        await _storageService.storeRefreshToken(response.refreshToken!);
      }

      // Update user if provided
      if (response.user != null) {
        _currentUser = response.user;
        notifyListeners();
      }
    } catch (e) {
      // Refresh failed, logout user
      await logout();
      throw AuthException('Session expired. Please login again.');
    }
  }

  Future<void> updateProfile({
    String? name,
    String? email,
    String? phone,
  }) async {
    try {
      _setLoading(true);
      _clearError();

      final updatedUser = await _authService.updateProfile(
        name: name,
        email: email,
        phone: phone,
      );

      _currentUser = updatedUser;
      notifyListeners();
    } on AuthException catch (e) {
      _setError(e.message);
      rethrow;
    } catch (e) {
      _setError('Failed to update profile. Please try again.');
      rethrow;
    } finally {
      _setLoading(false);
    }
  }

  Future<void> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    try {
      _setLoading(true);
      _clearError();

      await _authService.changePassword(
        currentPassword: currentPassword,
        newPassword: newPassword,
      );

      notifyListeners();
    } on AuthException catch (e) {
      _setError(e.message);
      rethrow;
    } catch (e) {
      _setError('Failed to change password. Please try again.');
      rethrow;
    } finally {
      _setLoading(false);
    }
  }

  // Helper methods
  void _setLoading(bool loading) {
    _isLoading = loading;
    notifyListeners();
  }

  void _setError(String error) {
    _errorMessage = error;
    notifyListeners();
  }

  void _clearError() {
    _errorMessage = null;
  }

  // Check if user has specific permission
  bool hasPermission(String permission) {
    return _currentUser?.permissions.contains(permission) ?? false;
  }

  // Check if user has specific role
  bool hasRole(String role) {
    return _currentUser?.roles.contains(role) ?? false;
  }

  // Check if user is admin
  bool get isAdmin => hasRole('admin') || hasRole('super_admin');

  // Check if user is super admin
  bool get isSuperAdmin => hasRole('super_admin');
}