import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class SecureStorageService {
  final FlutterSecureStorage _storage;
  
  static const String _tokenKey = 'access_token';
  static const String _refreshTokenKey = 'refresh_token';
  static const String _userIdKey = 'user_id';
  static const String _userRoleKey = 'user_role';
  static const String _schoolIdKey = 'school_id';
  static const String _instructorIdKey = 'instructor_id';
  
  SecureStorageService(this._storage);
  
  // Token management
  Future<void> storeToken(String token) async {
    await _storage.write(key: _tokenKey, value: token);
  }
  
  Future<String?> getToken() async {
    return await _storage.read(key: _tokenKey);
  }
  
  Future<void> storeRefreshToken(String refreshToken) async {
    await _storage.write(key: _refreshTokenKey, value: refreshToken);
  }
  
  Future<String?> getRefreshToken() async {
    return await _storage.read(key: _refreshTokenKey);
  }
  
  // User data management
  Future<void> storeUserId(String userId) async {
    await _storage.write(key: _userIdKey, value: userId);
  }
  
  Future<String?> getUserId() async {
    return await _storage.read(key: _userIdKey);
  }
  
  Future<void> storeUserRole(String role) async {
    await _storage.write(key: _userRoleKey, value: role);
  }
  
  Future<String?> getUserRole() async {
    return await _storage.read(key: _userRoleKey);
  }
  
  Future<void> storeSchoolId(String schoolId) async {
    await _storage.write(key: _schoolIdKey, value: schoolId);
  }
  
  Future<String?> getSchoolId() async {
    return await _storage.read(key: _schoolIdKey);
  }
  
  Future<void> storeInstructorId(String instructorId) async {
    await _storage.write(key: _instructorIdKey, value: instructorId);
  }
  
  Future<String?> getInstructorId() async {
    return await _storage.read(key: _instructorIdKey);
  }
  
  // Authentication state
  Future<bool> isLoggedIn() async {
    final token = await getToken();
    return token != null && token.isNotEmpty;
  }
  
  Future<bool> hasValidSession() async {
    final token = await getToken();
    final userId = await getUserId();
    return token != null && token.isNotEmpty && userId != null;
  }
  
  // Store complete auth data
  Future<void> storeAuthData({
    required String token,
    required String refreshToken,
    required String userId,
    required String role,
    String? schoolId,
    String? instructorId,
  }) async {
    await Future.wait([
      storeToken(token),
      storeRefreshToken(refreshToken),
      storeUserId(userId),
      storeUserRole(role),
      if (schoolId != null) storeSchoolId(schoolId),
      if (instructorId != null) storeInstructorId(instructorId),
    ]);
  }
  
  // Get all auth data
  Future<Map<String, String?>> getAuthData() async {
    return {
      'token': await getToken(),
      'refreshToken': await getRefreshToken(),
      'userId': await getUserId(),
      'role': await getUserRole(),
      'schoolId': await getSchoolId(),
      'instructorId': await getInstructorId(),
    };
  }
  
  // Clear all stored data
  Future<void> clearAll() async {
    await _storage.deleteAll();
  }
  
  // Clear only auth data
  Future<void> clearAuthData() async {
    await Future.wait([
      _storage.delete(key: _tokenKey),
      _storage.delete(key: _refreshTokenKey),
      _storage.delete(key: _userIdKey),
      _storage.delete(key: _userRoleKey),
      _storage.delete(key: _schoolIdKey),
      _storage.delete(key: _instructorIdKey),
    ]);
  }
  
  // Generic storage methods
  Future<void> store(String key, String value) async {
    await _storage.write(key: key, value: value);
  }
  
  Future<String?> retrieve(String key) async {
    return await _storage.read(key: key);
  }
  
  Future<void> remove(String key) async {
    await _storage.delete(key: key);
  }
  
  Future<bool> containsKey(String key) async {
    return await _storage.containsKey(key: key);
  }
  
  Future<Map<String, String>> getAllData() async {
    return await _storage.readAll();
  }
}