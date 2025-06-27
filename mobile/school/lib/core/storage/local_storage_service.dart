import 'package:shared_preferences/shared_preferences.dart';
import 'dart:convert';

class LocalStorageService {
  final SharedPreferences _prefs;
  
  static const String _languageKey = 'language';
  static const String _themeModeKey = 'theme_mode';
  static const String _notificationsEnabledKey = 'notifications_enabled';
  static const String _firstLaunchKey = 'first_launch';
  static const String _lastSyncKey = 'last_sync';
  static const String _offlineDataKey = 'offline_data';
  static const String _userPreferencesKey = 'user_preferences';
  static const String _cacheKey = 'cache_';
  
  LocalStorageService(this._prefs);
  
  // Language settings
  Future<void> setLanguage(String languageCode) async {
    await _prefs.setString(_languageKey, languageCode);
  }
  
  String getLanguage() {
    return _prefs.getString(_languageKey) ?? 'en';
  }
  
  // Theme settings
  Future<void> setThemeMode(String themeMode) async {
    await _prefs.setString(_themeModeKey, themeMode);
  }
  
  String getThemeMode() {
    return _prefs.getString(_themeModeKey) ?? 'system';
  }
  
  // Notification settings
  Future<void> setNotificationsEnabled(bool enabled) async {
    await _prefs.setBool(_notificationsEnabledKey, enabled);
  }
  
  bool getNotificationsEnabled() {
    return _prefs.getBool(_notificationsEnabledKey) ?? true;
  }
  
  // First launch detection
  Future<void> setFirstLaunch(bool isFirstLaunch) async {
    await _prefs.setBool(_firstLaunchKey, isFirstLaunch);
  }
  
  bool isFirstLaunch() {
    return _prefs.getBool(_firstLaunchKey) ?? true;
  }
  
  // Last sync timestamp
  Future<void> setLastSync(DateTime dateTime) async {
    await _prefs.setString(_lastSyncKey, dateTime.toIso8601String());
  }
  
  DateTime? getLastSync() {
    final dateString = _prefs.getString(_lastSyncKey);
    if (dateString != null) {
      return DateTime.tryParse(dateString);
    }
    return null;
  }
  
  // User preferences
  Future<void> setUserPreferences(Map<String, dynamic> preferences) async {
    await _prefs.setString(_userPreferencesKey, jsonEncode(preferences));
  }
  
  Map<String, dynamic> getUserPreferences() {
    final prefsString = _prefs.getString(_userPreferencesKey);
    if (prefsString != null) {
      try {
        return jsonDecode(prefsString) as Map<String, dynamic>;
      } catch (e) {
        return {};
      }
    }
    return {};
  }
  
  // Offline data storage
  Future<void> storeOfflineData(String key, Map<String, dynamic> data) async {
    await _prefs.setString('${_offlineDataKey}$key', jsonEncode(data));
  }
  
  Map<String, dynamic>? getOfflineData(String key) {
    final dataString = _prefs.getString('${_offlineDataKey}$key');
    if (dataString != null) {
      try {
        return jsonDecode(dataString) as Map<String, dynamic>;
      } catch (e) {
        return null;
      }
    }
    return null;
  }
  
  Future<void> removeOfflineData(String key) async {
    await _prefs.remove('${_offlineDataKey}$key');
  }
  
  // Cache management
  Future<void> cacheData(String key, Map<String, dynamic> data, {Duration? expiry}) async {
    final cacheEntry = {
      'data': data,
      'timestamp': DateTime.now().millisecondsSinceEpoch,
      'expiry': expiry?.inMilliseconds,
    };
    await _prefs.setString('$_cacheKey$key', jsonEncode(cacheEntry));
  }
  
  Map<String, dynamic>? getCachedData(String key) {
    final cacheString = _prefs.getString('$_cacheKey$key');
    if (cacheString != null) {
      try {
        final cacheEntry = jsonDecode(cacheString) as Map<String, dynamic>;
        final timestamp = cacheEntry['timestamp'] as int;
        final expiry = cacheEntry['expiry'] as int?;
        
        // Check if cache has expired
        if (expiry != null) {
          final expiryTime = timestamp + expiry;
          if (DateTime.now().millisecondsSinceEpoch > expiryTime) {
            // Cache expired, remove it
            _prefs.remove('$_cacheKey$key');
            return null;
          }
        }
        
        return cacheEntry['data'] as Map<String, dynamic>;
      } catch (e) {
        return null;
      }
    }
    return null;
  }
  
  Future<void> clearCache() async {
    final keys = _prefs.getKeys().where((key) => key.startsWith(_cacheKey));
    for (final key in keys) {
      await _prefs.remove(key);
    }
  }
  
  Future<void> clearExpiredCache() async {
    final keys = _prefs.getKeys().where((key) => key.startsWith(_cacheKey));
    final now = DateTime.now().millisecondsSinceEpoch;
    
    for (final key in keys) {
      final cacheString = _prefs.getString(key);
      if (cacheString != null) {
        try {
          final cacheEntry = jsonDecode(cacheString) as Map<String, dynamic>;
          final timestamp = cacheEntry['timestamp'] as int;
          final expiry = cacheEntry['expiry'] as int?;
          
          if (expiry != null && now > timestamp + expiry) {
            await _prefs.remove(key);
          }
        } catch (e) {
          // Invalid cache entry, remove it
          await _prefs.remove(key);
        }
      }
    }
  }
  
  // Generic methods
  Future<void> setString(String key, String value) async {
    await _prefs.setString(key, value);
  }
  
  String? getString(String key) {
    return _prefs.getString(key);
  }
  
  Future<void> setInt(String key, int value) async {
    await _prefs.setInt(key, value);
  }
  
  int? getInt(String key) {
    return _prefs.getInt(key);
  }
  
  Future<void> setBool(String key, bool value) async {
    await _prefs.setBool(key, value);
  }
  
  bool? getBool(String key) {
    return _prefs.getBool(key);
  }
  
  Future<void> setDouble(String key, double value) async {
    await _prefs.setDouble(key, value);
  }
  
  double? getDouble(String key) {
    return _prefs.getDouble(key);
  }
  
  Future<void> setStringList(String key, List<String> value) async {
    await _prefs.setStringList(key, value);
  }
  
  List<String>? getStringList(String key) {
    return _prefs.getStringList(key);
  }
  
  Future<void> remove(String key) async {
    await _prefs.remove(key);
  }
  
  bool containsKey(String key) {
    return _prefs.containsKey(key);
  }
  
  Set<String> getKeys() {
    return _prefs.getKeys();
  }
  
  Future<void> clear() async {
    await _prefs.clear();
  }
}