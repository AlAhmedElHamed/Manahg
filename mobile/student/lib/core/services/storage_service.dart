import 'dart:convert';
import 'package:hive/hive.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import '../../config/app_config.dart';
import '../utils/logger.dart';
import '../errors/exceptions.dart';

/// Abstract class defining storage service interface
abstract class StorageService {
  // Basic storage operations
  Future<void> setString(String key, String value);
  Future<String?> getString(String key);
  Future<void> setBool(String key, bool value);
  Future<bool?> getBool(String key);
  Future<void> setInt(String key, int value);
  Future<int?> getInt(String key);
  Future<void> setDouble(String key, double value);
  Future<double?> getDouble(String key);
  Future<void> setStringList(String key, List<String> value);
  Future<List<String>?> getStringList(String key);
  
  // JSON storage operations
  Future<void> setJson(String key, Map<String, dynamic> value);
  Future<Map<String, dynamic>?> getJson(String key);
  Future<void> setJsonList(String key, List<Map<String, dynamic>> value);
  Future<List<Map<String, dynamic>>?> getJsonList(String key);
  
  // Secure storage operations
  Future<void> setSecureString(String key, String value);
  Future<String?> getSecureString(String key);
  Future<void> deleteSecureString(String key);
  
  // Cache operations
  Future<void> setCacheData(String key, dynamic data, {Duration? expiry});
  Future<T?> getCacheData<T>(String key);
  Future<bool> isCacheValid(String key);
  Future<void> clearExpiredCache();
  
  // Utility operations
  Future<void> remove(String key);
  Future<void> clear();
  Future<bool> containsKey(String key);
  Future<Set<String>> getKeys();
}

/// Implementation of StorageService
class StorageServiceImpl implements StorageService {
  final SharedPreferences _prefs;
  final FlutterSecureStorage _secureStorage;
  final AppLogger _logger = AppLogger();
  
  late final Box _hiveBox;
  
  StorageServiceImpl(this._prefs, this._secureStorage) {
    _initHive();
  }
  
  void _initHive() {
    try {
      _hiveBox = Hive.box('student_app_box');
    } catch (e) {
      _logger.error('Failed to initialize Hive box: $e');
      throw StorageException('Failed to initialize local storage');
    }
  }

  @override
  Future<void> setString(String key, String value) async {
    try {
      await _prefs.setString(key, value);
      _logger.debug('Stored string value for key: $key');
    } catch (e) {
      _logger.error('Failed to store string for key $key: $e');
      throw StorageException('Failed to store data');
    }
  }

  @override
  Future<String?> getString(String key) async {
    try {
      final value = _prefs.getString(key);
      _logger.debug('Retrieved string value for key: $key');
      return value;
    } catch (e) {
      _logger.error('Failed to retrieve string for key $key: $e');
      return null;
    }
  }

  @override
  Future<void> setBool(String key, bool value) async {
    try {
      await _prefs.setBool(key, value);
      _logger.debug('Stored bool value for key: $key');
    } catch (e) {
      _logger.error('Failed to store bool for key $key: $e');
      throw StorageException('Failed to store data');
    }
  }

  @override
  Future<bool?> getBool(String key) async {
    try {
      final value = _prefs.getBool(key);
      _logger.debug('Retrieved bool value for key: $key');
      return value;
    } catch (e) {
      _logger.error('Failed to retrieve bool for key $key: $e');
      return null;
    }
  }

  @override
  Future<void> setInt(String key, int value) async {
    try {
      await _prefs.setInt(key, value);
      _logger.debug('Stored int value for key: $key');
    } catch (e) {
      _logger.error('Failed to store int for key $key: $e');
      throw StorageException('Failed to store data');
    }
  }

  @override
  Future<int?> getInt(String key) async {
    try {
      final value = _prefs.getInt(key);
      _logger.debug('Retrieved int value for key: $key');
      return value;
    } catch (e) {
      _logger.error('Failed to retrieve int for key $key: $e');
      return null;
    }
  }

  @override
  Future<void> setDouble(String key, double value) async {
    try {
      await _prefs.setDouble(key, value);
      _logger.debug('Stored double value for key: $key');
    } catch (e) {
      _logger.error('Failed to store double for key $key: $e');
      throw StorageException('Failed to store data');
    }
  }

  @override
  Future<double?> getDouble(String key) async {
    try {
      final value = _prefs.getDouble(key);
      _logger.debug('Retrieved double value for key: $key');
      return value;
    } catch (e) {
      _logger.error('Failed to retrieve double for key $key: $e');
      return null;
    }
  }

  @override
  Future<void> setStringList(String key, List<String> value) async {
    try {
      await _prefs.setStringList(key, value);
      _logger.debug('Stored string list for key: $key');
    } catch (e) {
      _logger.error('Failed to store string list for key $key: $e');
      throw StorageException('Failed to store data');
    }
  }

  @override
  Future<List<String>?> getStringList(String key) async {
    try {
      final value = _prefs.getStringList(key);
      _logger.debug('Retrieved string list for key: $key');
      return value;
    } catch (e) {
      _logger.error('Failed to retrieve string list for key $key: $e');
      return null;
    }
  }

  @override
  Future<void> setJson(String key, Map<String, dynamic> value) async {
    try {
      final jsonString = jsonEncode(value);
      await _hiveBox.put(key, jsonString);
      _logger.debug('Stored JSON data for key: $key');
    } catch (e) {
      _logger.error('Failed to store JSON for key $key: $e');
      throw StorageException('Failed to store data');
    }
  }

  @override
  Future<Map<String, dynamic>?> getJson(String key) async {
    try {
      final jsonString = _hiveBox.get(key);
      if (jsonString == null) return null;
      
      final decoded = jsonDecode(jsonString as String);
      _logger.debug('Retrieved JSON data for key: $key');
      return decoded as Map<String, dynamic>;
    } catch (e) {
      _logger.error('Failed to retrieve JSON for key $key: $e');
      return null;
    }
  }

  @override
  Future<void> setJsonList(String key, List<Map<String, dynamic>> value) async {
    try {
      final jsonString = jsonEncode(value);
      await _hiveBox.put(key, jsonString);
      _logger.debug('Stored JSON list for key: $key');
    } catch (e) {
      _logger.error('Failed to store JSON list for key $key: $e');
      throw StorageException('Failed to store data');
    }
  }

  @override
  Future<List<Map<String, dynamic>>?> getJsonList(String key) async {
    try {
      final jsonString = _hiveBox.get(key);
      if (jsonString == null) return null;
      
      final decoded = jsonDecode(jsonString as String);
      _logger.debug('Retrieved JSON list for key: $key');
      return List<Map<String, dynamic>>.from(decoded as List);
    } catch (e) {
      _logger.error('Failed to retrieve JSON list for key $key: $e');
      return null;
    }
  }

  @override
  Future<void> setSecureString(String key, String value) async {
    try {
      await _secureStorage.write(key: key, value: value);
      _logger.debug('Stored secure string for key: $key');
    } catch (e) {
      _logger.error('Failed to store secure string for key $key: $e');
      throw StorageException('Failed to store secure data');
    }
  }

  @override
  Future<String?> getSecureString(String key) async {
    try {
      final value = await _secureStorage.read(key: key);
      _logger.debug('Retrieved secure string for key: $key');
      return value;
    } catch (e) {
      _logger.error('Failed to retrieve secure string for key $key: $e');
      return null;
    }
  }

  @override
  Future<void> deleteSecureString(String key) async {
    try {
      await _secureStorage.delete(key: key);
      _logger.debug('Deleted secure string for key: $key');
    } catch (e) {
      _logger.error('Failed to delete secure string for key $key: $e');
      throw StorageException('Failed to delete secure data');
    }
  }

  @override
  Future<void> setCacheData(String key, dynamic data, {Duration? expiry}) async {
    try {
      final cacheItem = {
        'data': data,
        'timestamp': DateTime.now().millisecondsSinceEpoch,
        'expiry': expiry?.inMilliseconds,
      };
      
      final jsonString = jsonEncode(cacheItem);
      await _hiveBox.put('cache_$key', jsonString);
      _logger.debug('Cached data for key: $key');
    } catch (e) {
      _logger.error('Failed to cache data for key $key: $e');
      throw StorageException('Failed to cache data');
    }
  }

  @override
  Future<T?> getCacheData<T>(String key) async {
    try {
      final jsonString = _hiveBox.get('cache_$key');
      if (jsonString == null) return null;
      
      final cacheItem = jsonDecode(jsonString as String);
      final timestamp = cacheItem['timestamp'] as int;
      final expiryMs = cacheItem['expiry'] as int?;
      
      // Check if cache is expired
      if (expiryMs != null) {
        final expiryTime = DateTime.fromMillisecondsSinceEpoch(timestamp + expiryMs);
        if (DateTime.now().isAfter(expiryTime)) {
          await _hiveBox.delete('cache_$key');
          _logger.debug('Cache expired for key: $key');
          return null;
        }
      }
      
      _logger.debug('Retrieved cached data for key: $key');
      return cacheItem['data'] as T;
    } catch (e) {
      _logger.error('Failed to retrieve cached data for key $key: $e');
      return null;
    }
  }

  @override
  Future<bool> isCacheValid(String key) async {
    try {
      final jsonString = _hiveBox.get('cache_$key');
      if (jsonString == null) return false;
      
      final cacheItem = jsonDecode(jsonString as String);
      final timestamp = cacheItem['timestamp'] as int;
      final expiryMs = cacheItem['expiry'] as int?;
      
      if (expiryMs == null) return true;
      
      final expiryTime = DateTime.fromMillisecondsSinceEpoch(timestamp + expiryMs);
      return DateTime.now().isBefore(expiryTime);
    } catch (e) {
      _logger.error('Failed to check cache validity for key $key: $e');
      return false;
    }
  }

  @override
  Future<void> clearExpiredCache() async {
    try {
      final keys = _hiveBox.keys.where((key) => key.toString().startsWith('cache_')).toList();
      
      for (final key in keys) {
        final cacheKey = key.toString().substring(6); // Remove 'cache_' prefix
        if (!await isCacheValid(cacheKey)) {
          await _hiveBox.delete(key);
        }
      }
      
      _logger.debug('Cleared expired cache items');
    } catch (e) {
      _logger.error('Failed to clear expired cache: $e');
    }
  }

  @override
  Future<void> remove(String key) async {
    try {
      await _prefs.remove(key);
      await _hiveBox.delete(key);
      _logger.debug('Removed data for key: $key');
    } catch (e) {
      _logger.error('Failed to remove data for key $key: $e');
      throw StorageException('Failed to remove data');
    }
  }

  @override
  Future<void> clear() async {
    try {
      await _prefs.clear();
      await _hiveBox.clear();
      await _secureStorage.deleteAll();
      _logger.debug('Cleared all stored data');
    } catch (e) {
      _logger.error('Failed to clear all data: $e');
      throw StorageException('Failed to clear data');
    }
  }

  @override
  Future<bool> containsKey(String key) async {
    try {
      return _prefs.containsKey(key) || _hiveBox.containsKey(key);
    } catch (e) {
      _logger.error('Failed to check if key exists $key: $e');
      return false;
    }
  }

  @override
  Future<Set<String>> getKeys() async {
    try {
      final prefsKeys = _prefs.getKeys();
      final hiveKeys = _hiveBox.keys.map((key) => key.toString()).toSet();
      return {...prefsKeys, ...hiveKeys};
    } catch (e) {
      _logger.error('Failed to get keys: $e');
      return <String>{};
    }
  }
}