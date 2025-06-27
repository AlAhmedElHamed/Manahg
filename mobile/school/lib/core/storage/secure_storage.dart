import 'secure_storage_service.dart';

/// Abstract interface for secure storage operations
abstract class SecureStorage {
  Future<void> write(String key, String value);
  Future<String?> read(String key);
  Future<void> delete(String key);
  Future<void> deleteAll();
  Future<bool> containsKey(String key);
  Future<Map<String, String>> readAll();
}

/// Implementation of SecureStorage using SecureStorageService
class SecureStorageImpl implements SecureStorage {
  final SecureStorageService _service;
  
  SecureStorageImpl(this._service);
  
  @override
  Future<void> write(String key, String value) async {
    await _service.store(key, value);
  }
  
  @override
  Future<String?> read(String key) async {
    return await _service.retrieve(key);
  }
  
  @override
  Future<void> delete(String key) async {
    await _service.remove(key);
  }
  
  @override
  Future<void> deleteAll() async {
    await _service.clearAll();
  }
  
  @override
  Future<bool> containsKey(String key) async {
    return await _service.containsKey(key);
  }
  
  @override
  Future<Map<String, String>> readAll() async {
    return await _service.getAllData();
  }
}