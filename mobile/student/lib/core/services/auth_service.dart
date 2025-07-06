import 'dart:async';
import 'dart:convert';
import 'package:jwt_decoder/jwt_decoder.dart';

import '../../config/app_config.dart';
import '../../domain/entities/user.dart';
import '../errors/exceptions.dart';
import '../utils/logger.dart';
import 'storage_service.dart';
import 'network_service.dart';

/// Authentication states
enum AuthState {
  initial,
  authenticated,
  unauthenticated,
  loading,
}

/// Abstract class defining authentication service interface
abstract class AuthService {
  Stream<AuthState> get authStateStream;
  AuthState get currentAuthState;
  User? get currentUser;
  String? get currentToken;
  
  Future<void> initialize();
  Future<User> login(String email, String password);
  Future<User> register(String email, String password, String firstName, String lastName);
  Future<void> logout();
  Future<String> refreshToken();
  Future<User?> getCurrentUser();
  Future<bool> isAuthenticated();
  Future<void> updateUser(User user);
  Future<void> changePassword(String currentPassword, String newPassword);
  Future<void> resetPassword(String email);
  Future<void> verifyEmail(String token);
}

/// Implementation of AuthService
class AuthServiceImpl implements AuthService {
  final StorageService _storageService;
  final NetworkService _networkService;
  final AppLogger _logger = AppLogger();
  
  final StreamController<AuthState> _authStateController = StreamController<AuthState>.broadcast();
  AuthState _currentAuthState = AuthState.initial;
  User? _currentUser;
  String? _currentToken;
  Timer? _tokenRefreshTimer;

  AuthServiceImpl(this._storageService, this._networkService);

  @override
  Stream<AuthState> get authStateStream => _authStateController.stream;

  @override
  AuthState get currentAuthState => _currentAuthState;

  @override
  User? get currentUser => _currentUser;

  @override
  String? get currentToken => _currentToken;

  @override
  Future<void> initialize() async {
    try {
      _logger.info('Initializing authentication service');
      _updateAuthState(AuthState.loading);
      
      // Try to load saved token and user data
      final savedToken = await _storageService.getSecureString(AppConfig.authTokenKey);
      final savedUserData = await _storageService.getJson(AppConfig.userDataKey);
      
      if (savedToken != null && savedUserData != null) {
        // Check if token is still valid
        if (!JwtDecoder.isExpired(savedToken)) {
          _currentToken = savedToken;
          _currentUser = User.fromJson(savedUserData);
          _networkService.setAuthToken(savedToken);
          
          // Schedule token refresh
          _scheduleTokenRefresh(savedToken);
          
          _updateAuthState(AuthState.authenticated);
          _logger.info('User authenticated from saved session');
        } else {
          // Try to refresh token
          try {
            final refreshTokenValue = await _storageService.getSecureString(AppConfig.refreshTokenKey);
            if (refreshTokenValue != null) {
              await _refreshTokenInternal(refreshTokenValue);
              _updateAuthState(AuthState.authenticated);
              _logger.info('Token refreshed successfully');
            } else {
              await _clearAuthData();
              _updateAuthState(AuthState.unauthenticated);
            }
          } catch (e) {
            _logger.warning('Failed to refresh token: $e');
            await _clearAuthData();
            _updateAuthState(AuthState.unauthenticated);
          }
        }
      } else {
        _updateAuthState(AuthState.unauthenticated);
      }
    } catch (e) {
      _logger.error('Failed to initialize auth service: $e');
      _updateAuthState(AuthState.unauthenticated);
    }
  }

  @override
  Future<User> login(String email, String password) async {
    try {
      _logger.info('Attempting to login user: $email');
      _updateAuthState(AuthState.loading);
      
      final response = await _networkService.post('/auth/login', data: {
        'email': email,
        'password': password,
        'device_type': 'mobile',
        'app_version': AppConfig.appVersion,
      });
      
      final data = response.data as Map<String, dynamic>;
      final token = data['access_token'] as String;
      final refreshTokenValue = data['refresh_token'] as String;
      final userData = data['user'] as Map<String, dynamic>;
      
      final user = User.fromJson(userData);
      
      // Save authentication data
      await _saveAuthData(token, refreshTokenValue, user);
      
      _currentToken = token;
      _currentUser = user;
      _networkService.setAuthToken(token);
      
      // Schedule token refresh
      _scheduleTokenRefresh(token);
      
      _updateAuthState(AuthState.authenticated);
      _logger.info('User logged in successfully');
      
      return user;
    } catch (e) {
      _logger.error('Login failed: $e');
      _updateAuthState(AuthState.unauthenticated);
      
      if (e is NetworkException) {
        throw AuthException(e.message);
      }
      throw AuthException('Login failed. Please try again.');
    }
  }

  @override
  Future<User> register(String email, String password, String firstName, String lastName) async {
    try {
      _logger.info('Attempting to register user: $email');
      _updateAuthState(AuthState.loading);
      
      final response = await _networkService.post('/auth/register', data: {
        'email': email,
        'password': password,
        'first_name': firstName,
        'last_name': lastName,
        'role': 'student',
        'device_type': 'mobile',
        'app_version': AppConfig.appVersion,
      });
      
      final data = response.data as Map<String, dynamic>;
      final token = data['access_token'] as String;
      final refreshTokenValue = data['refresh_token'] as String;
      final userData = data['user'] as Map<String, dynamic>;
      
      final user = User.fromJson(userData);
      
      // Save authentication data
      await _saveAuthData(token, refreshTokenValue, user);
      
      _currentToken = token;
      _currentUser = user;
      _networkService.setAuthToken(token);
      
      // Schedule token refresh
      _scheduleTokenRefresh(token);
      
      _updateAuthState(AuthState.authenticated);
      _logger.info('User registered successfully');
      
      return user;
    } catch (e) {
      _logger.error('Registration failed: $e');
      _updateAuthState(AuthState.unauthenticated);
      
      if (e is NetworkException) {
        throw AuthException(e.message);
      }
      throw AuthException('Registration failed. Please try again.');
    }
  }

  @override
  Future<void> logout() async {
    try {
      _logger.info('Logging out user');
      
      // Notify server about logout
      if (_currentToken != null) {
        try {
          await _networkService.post('/auth/logout');
        } catch (e) {
          _logger.warning('Failed to notify server about logout: $e');
        }
      }
      
      await _clearAuthData();
      _updateAuthState(AuthState.unauthenticated);
      _logger.info('User logged out successfully');
    } catch (e) {
      _logger.error('Logout failed: $e');
      throw AuthException('Logout failed. Please try again.');
    }
  }

  @override
  Future<String> refreshToken() async {
    try {
      final refreshTokenValue = await _storageService.getSecureString(AppConfig.refreshTokenKey);
      if (refreshTokenValue == null) {
        throw AuthException('No refresh token available');
      }
      
      return await _refreshTokenInternal(refreshTokenValue);
    } catch (e) {
      _logger.error('Token refresh failed: $e');
      await _clearAuthData();
      _updateAuthState(AuthState.unauthenticated);
      throw AuthException('Session expired. Please login again.');
    }
  }

  @override
  Future<User?> getCurrentUser() async {
    if (_currentUser != null) {
      return _currentUser;
    }
    
    try {
      final userData = await _storageService.getJson(AppConfig.userDataKey);
      if (userData != null) {
        _currentUser = User.fromJson(userData);
        return _currentUser;
      }
    } catch (e) {
      _logger.error('Failed to get current user: $e');
    }
    
    return null;
  }

  @override
  Future<bool> isAuthenticated() async {
    if (_currentToken == null) {
      final savedToken = await _storageService.getSecureString(AppConfig.authTokenKey);
      if (savedToken == null) return false;
      
      _currentToken = savedToken;
    }
    
    try {
      return !JwtDecoder.isExpired(_currentToken!);
    } catch (e) {
      return false;
    }
  }

  @override
  Future<void> updateUser(User user) async {
    try {
      _logger.info('Updating user profile');
      
      final response = await _networkService.put('/auth/profile', data: user.toJson());
      final userData = response.data as Map<String, dynamic>;
      
      final updatedUser = User.fromJson(userData);
      
      // Update stored user data
      await _storageService.setJson(AppConfig.userDataKey, updatedUser.toJson());
      _currentUser = updatedUser;
      
      _logger.info('User profile updated successfully');
    } catch (e) {
      _logger.error('Failed to update user profile: $e');
      
      if (e is NetworkException) {
        throw AuthException(e.message);
      }
      throw AuthException('Failed to update profile. Please try again.');
    }
  }

  @override
  Future<void> changePassword(String currentPassword, String newPassword) async {
    try {
      _logger.info('Changing user password');
      
      await _networkService.put('/auth/change-password', data: {
        'current_password': currentPassword,
        'new_password': newPassword,
      });
      
      _logger.info('Password changed successfully');
    } catch (e) {
      _logger.error('Failed to change password: $e');
      
      if (e is NetworkException) {
        throw AuthException(e.message);
      }
      throw AuthException('Failed to change password. Please try again.');
    }
  }

  @override
  Future<void> resetPassword(String email) async {
    try {
      _logger.info('Requesting password reset for: $email');
      
      await _networkService.post('/auth/reset-password', data: {
        'email': email,
      });
      
      _logger.info('Password reset email sent');
    } catch (e) {
      _logger.error('Failed to request password reset: $e');
      
      if (e is NetworkException) {
        throw AuthException(e.message);
      }
      throw AuthException('Failed to send reset email. Please try again.');
    }
  }

  @override
  Future<void> verifyEmail(String token) async {
    try {
      _logger.info('Verifying email with token');
      
      await _networkService.post('/auth/verify-email', data: {
        'token': token,
      });
      
      // Update current user if authenticated
      if (_currentUser != null) {
        final updatedUser = _currentUser!.copyWith(emailVerified: true);
        await _storageService.setJson(AppConfig.userDataKey, updatedUser.toJson());
        _currentUser = updatedUser;
      }
      
      _logger.info('Email verified successfully');
    } catch (e) {
      _logger.error('Failed to verify email: $e');
      
      if (e is NetworkException) {
        throw AuthException(e.message);
      }
      throw AuthException('Failed to verify email. Please try again.');
    }
  }

  /// Internal method to refresh token
  Future<String> _refreshTokenInternal(String refreshTokenValue) async {
    final response = await _networkService.post('/auth/refresh', data: {
      'refresh_token': refreshTokenValue,
    });
    
    final data = response.data as Map<String, dynamic>;
    final newToken = data['access_token'] as String;
    final newRefreshToken = data['refresh_token'] as String;
    
    // Update stored tokens
    await _storageService.setSecureString(AppConfig.authTokenKey, newToken);
    await _storageService.setSecureString(AppConfig.refreshTokenKey, newRefreshToken);
    
    _currentToken = newToken;
    _networkService.setAuthToken(newToken);
    
    // Schedule next refresh
    _scheduleTokenRefresh(newToken);
    
    return newToken;
  }

  /// Save authentication data to storage
  Future<void> _saveAuthData(String token, String refreshToken, User user) async {
    await _storageService.setSecureString(AppConfig.authTokenKey, token);
    await _storageService.setSecureString(AppConfig.refreshTokenKey, refreshToken);
    await _storageService.setJson(AppConfig.userDataKey, user.toJson());
  }

  /// Clear all authentication data
  Future<void> _clearAuthData() async {
    _tokenRefreshTimer?.cancel();
    _currentToken = null;
    _currentUser = null;
    
    await _storageService.deleteSecureString(AppConfig.authTokenKey);
    await _storageService.deleteSecureString(AppConfig.refreshTokenKey);
    await _storageService.remove(AppConfig.userDataKey);
    
    _networkService.clearAuthToken();
  }

  /// Schedule automatic token refresh
  void _scheduleTokenRefresh(String token) {
    try {
      _tokenRefreshTimer?.cancel();
      
      final decodedToken = JwtDecoder.decode(token);
      final expiryTime = DateTime.fromMillisecondsSinceEpoch(decodedToken['exp'] * 1000);
      final refreshTime = expiryTime.subtract(Duration(seconds: AppConfig.tokenExpiryBuffer));
      final timeUntilRefresh = refreshTime.difference(DateTime.now());
      
      if (timeUntilRefresh.isNegative) {
        // Token is about to expire, refresh immediately
        refreshToken();
      } else {
        _tokenRefreshTimer = Timer(timeUntilRefresh, () {
          refreshToken();
        });
        
        _logger.debug('Token refresh scheduled in ${timeUntilRefresh.inMinutes} minutes');
      }
    } catch (e) {
      _logger.error('Failed to schedule token refresh: $e');
    }
  }

  /// Update authentication state and notify listeners
  void _updateAuthState(AuthState newState) {
    _currentAuthState = newState;
    _authStateController.add(newState);
  }

  /// Dispose resources
  void dispose() {
    _tokenRefreshTimer?.cancel();
    _authStateController.close();
  }
}