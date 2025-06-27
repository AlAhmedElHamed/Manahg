import 'dart:async';
import 'dart:convert';
import 'package:jwt_decoder/jwt_decoder.dart';

import '../storage/secure_storage_service.dart';
import '../network/api_client.dart';
import '../errors/exceptions.dart';

class TokenRefreshService {
  final SecureStorageService _secureStorage;
  final ApiClient _apiClient;
  Timer? _refreshTimer;
  
  TokenRefreshService(this._secureStorage, this._apiClient);

  /// Initialize automatic token refresh
  Future<void> initializeTokenRefresh() async {
    final token = await _secureStorage.getToken();
    if (token != null && !JwtDecoder.isExpired(token)) {
      _scheduleTokenRefresh(token);
    }
  }

  /// Schedule token refresh before expiration
  void _scheduleTokenRefresh(String token) {
    _refreshTimer?.cancel();
    
    try {
      final expirationDate = JwtDecoder.getExpirationDate(token);
      final now = DateTime.now();
      final timeUntilExpiry = expirationDate.difference(now);
      
      // Refresh token 5 minutes before expiration
      final refreshTime = timeUntilExpiry - const Duration(minutes: 5);
      
      if (refreshTime.isNegative) {
        // Token expires soon, refresh immediately
        _performTokenRefresh();
      } else {
        _refreshTimer = Timer(refreshTime, () {
          _performTokenRefresh();
        });
      }
    } catch (e) {
      print('Error scheduling token refresh: $e');
    }
  }

  /// Perform token refresh
  Future<bool> _performTokenRefresh() async {
    try {
      final refreshToken = await _secureStorage.getRefreshToken();
      if (refreshToken == null) {
        throw AuthenticationException('No refresh token available');
      }

      final response = await _apiClient.post(
        '/auth/refresh',
        data: {'refresh_token': refreshToken},
      );

      if (response.statusCode == 200) {
        final data = response.data;
        final newAccessToken = data['access_token'];
        final newRefreshToken = data['refresh_token'];

        // Store new tokens
        await _secureStorage.storeToken(newAccessToken);
        await _secureStorage.storeRefreshToken(newRefreshToken);

        // Schedule next refresh
        _scheduleTokenRefresh(newAccessToken);
        
        print('Token refreshed successfully');
        return true;
      } else {
        throw AuthenticationException('Token refresh failed');
      }
    } catch (e) {
      print('Token refresh error: $e');
      // Clear tokens on refresh failure
      await _clearTokens();
      return false;
    }
  }

  /// Manually refresh token
  Future<bool> refreshToken() async {
    return await _performTokenRefresh();
  }

  /// Check if token needs refresh
  Future<bool> shouldRefreshToken() async {
    final token = await _secureStorage.getToken();
    if (token == null) return false;
    
    try {
      final expirationDate = JwtDecoder.getExpirationDate(token);
      final now = DateTime.now();
      final timeUntilExpiry = expirationDate.difference(now);
      
      // Refresh if token expires within 10 minutes
      return timeUntilExpiry.inMinutes <= 10;
    } catch (e) {
      return true; // Refresh if we can't decode the token
    }
  }

  /// Get token expiration info
  Future<Map<String, dynamic>?> getTokenInfo() async {
    final token = await _secureStorage.getToken();
    if (token == null) return null;
    
    try {
      final decodedToken = JwtDecoder.decode(token);
      final expirationDate = JwtDecoder.getExpirationDate(token);
      final isExpired = JwtDecoder.isExpired(token);
      
      return {
        'token': token,
        'decoded': decodedToken,
        'expiration_date': expirationDate,
        'is_expired': isExpired,
        'time_until_expiry': expirationDate.difference(DateTime.now()),
      };
    } catch (e) {
      return null;
    }
  }

  /// Clear all tokens
  Future<void> _clearTokens() async {
    await _secureStorage.deleteToken();
    await _secureStorage.deleteRefreshToken();
    _refreshTimer?.cancel();
  }

  /// Stop token refresh service
  void dispose() {
    _refreshTimer?.cancel();
  }

  /// Check if user session is valid
  Future<bool> isSessionValid() async {
    final token = await _secureStorage.getToken();
    if (token == null) return false;
    
    try {
      return !JwtDecoder.isExpired(token);
    } catch (e) {
      return false;
    }
  }

  /// Get remaining session time
  Future<Duration?> getRemainingSessionTime() async {
    final token = await _secureStorage.getToken();
    if (token == null) return null;
    
    try {
      final expirationDate = JwtDecoder.getExpirationDate(token);
      final now = DateTime.now();
      final remaining = expirationDate.difference(now);
      
      return remaining.isNegative ? Duration.zero : remaining;
    } catch (e) {
      return null;
    }
  }
}