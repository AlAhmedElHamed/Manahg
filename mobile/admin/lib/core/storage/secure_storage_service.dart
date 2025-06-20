import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';

class SecureStorageService {
  static const _accessTokenKey = 'access_token';
  static const _refreshTokenKey = 'refresh_token';
  static const _userIdKey = 'user_id';
  static const _rememberMeKey = 'remember_me';
  static const _biometricEnabledKey = 'biometric_enabled';
  static const _lastLoginEmailKey = 'last_login_email';

  static const _secureStorage = FlutterSecureStorage(
    aOptions: AndroidOptions(
      encryptedSharedPreferences: true,
    ),
    iOptions: IOSOptions(
      accessibility: KeychainAccessibility.first_unlock_this_device,
    ),
  );

  // Token Management
  Future<void> storeToken(String token) async {
    await _secureStorage.write(key: _accessTokenKey, value: token);
  }

  Future<String?> getToken() async {
    return await _secureStorage.read(key: _accessTokenKey);
  }

  Future<void> storeRefreshToken(String refreshToken) async {
    await _secureStorage.write(key: _refreshTokenKey, value: refreshToken);
  }

  Future<String?> getRefreshToken() async {
    return await _secureStorage.read(key: _refreshTokenKey);
  }

  Future<void> clearTokens() async {
    await _secureStorage.delete(key: _accessTokenKey);
    await _secureStorage.delete(key: _refreshTokenKey);
  }

  // User Data
  Future<void> storeUserId(String userId) async {
    await _secureStorage.write(key: _userIdKey, value: userId);
  }

  Future<String?> getUserId() async {
    return await _secureStorage.read(key: _userIdKey);
  }

  Future<void> clearUserId() async {
    await _secureStorage.delete(key: _userIdKey);
  }

  // Remember Me Functionality
  Future<void> setRememberMe(bool remember) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_rememberMeKey, remember);
  }

  Future<bool> getRememberMe() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getBool(_rememberMeKey) ?? false;
  }

  // Last Login Email (for convenience)
  Future<void> setLastLoginEmail(String email) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_lastLoginEmailKey, email);
  }

  Future<String?> getLastLoginEmail() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_lastLoginEmailKey);
  }

  Future<void> clearLastLoginEmail() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_lastLoginEmailKey);
  }

  // Biometric Authentication
  Future<void> setBiometricEnabled(bool enabled) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_biometricEnabledKey, enabled);
  }

  Future<bool> getBiometricEnabled() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getBool(_biometricEnabledKey) ?? false;
  }

  // App Settings
  Future<void> setAppSetting(String key, String value) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(key, value);
  }

  Future<String?> getAppSetting(String key) async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(key);
  }

  Future<void> setAppSettingBool(String key, bool value) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(key, value);
  }

  Future<bool> getAppSettingBool(String key, {bool defaultValue = false}) async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getBool(key) ?? defaultValue;
  }

  Future<void> setAppSettingInt(String key, int value) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(key, value);
  }

  Future<int> getAppSettingInt(String key, {int defaultValue = 0}) async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getInt(key) ?? defaultValue;
  }

  // Clear All Data
  Future<void> clearAll() async {
    await _secureStorage.deleteAll();
    final prefs = await SharedPreferences.getInstance();
    await prefs.clear();
  }

  // Clear only authentication data (keep app settings)
  Future<void> clearAuthData() async {
    await clearTokens();
    await clearUserId();
    await clearLastLoginEmail();
    
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_rememberMeKey);
    await prefs.remove(_biometricEnabledKey);
  }

  // Check if user is logged in
  Future<bool> isLoggedIn() async {
    final token = await getToken();
    return token != null && token.isNotEmpty;
  }

  // Get all stored keys (for debugging)
  Future<Map<String, String>> getAllSecureData() async {
    return await _secureStorage.readAll();
  }

  // Check if secure storage is available
  Future<bool> isSecureStorageAvailable() async {
    try {
      await _secureStorage.containsKey(key: 'test');
      return true;
    } catch (e) {
      return false;
    }
  }

  // Migration helper (if needed to move data between storage types)
  Future<void> migrateData() async {
    // Implementation for data migration if needed
    // This could be useful when upgrading storage mechanisms
  }

  // Backup and restore functionality
  Future<Map<String, dynamic>> createBackup() async {
    final secureData = await _secureStorage.readAll();
    final prefs = await SharedPreferences.getInstance();
    final prefsData = <String, dynamic>{};
    
    for (String key in prefs.getKeys()) {
      final value = prefs.get(key);
      prefsData[key] = value;
    }

    return {
      'secure_data': secureData,
      'preferences': prefsData,
      'timestamp': DateTime.now().toIso8601String(),
    };
  }

  Future<void> restoreFromBackup(Map<String, dynamic> backup) async {
    // Clear existing data
    await clearAll();

    // Restore secure data
    final secureData = backup['secure_data'] as Map<String, String>?;
    if (secureData != null) {
      for (final entry in secureData.entries) {
        await _secureStorage.write(key: entry.key, value: entry.value);
      }
    }

    // Restore preferences
    final prefsData = backup['preferences'] as Map<String, dynamic>?;
    if (prefsData != null) {
      final prefs = await SharedPreferences.getInstance();
      for (final entry in prefsData.entries) {
        final value = entry.value;
        if (value is String) {
          await prefs.setString(entry.key, value);
        } else if (value is bool) {
          await prefs.setBool(entry.key, value);
        } else if (value is int) {
          await prefs.setInt(entry.key, value);
        } else if (value is double) {
          await prefs.setDouble(entry.key, value);
        }
      }
    }
  }
}