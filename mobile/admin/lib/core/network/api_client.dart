import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import '../../config/environment.dart';
import '../storage/secure_storage_service.dart';
import '../errors/auth_exceptions.dart';

class ApiClient {
  late final Dio _dio;
  final SecureStorageService _storageService;

  ApiClient({required SecureStorageService storageService})
      : _storageService = storageService {
    _dio = Dio();
    _setupInterceptors();
  }

  void _setupInterceptors() {
    _dio.options.baseUrl = EnvironmentConfig.apiBaseUrl;
    _dio.options.connectTimeout = EnvironmentConfig.apiTimeout;
    _dio.options.receiveTimeout = EnvironmentConfig.apiTimeout;
    _dio.options.sendTimeout = EnvironmentConfig.apiTimeout;

    // Request interceptor for adding auth token
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          // Add auth token to requests
          final token = await _storageService.getToken();
          if (token != null) {
            options.headers['Authorization'] = 'Bearer $token';
          }

          // Add common headers
          options.headers['Content-Type'] = 'application/json';
          options.headers['Accept'] = 'application/json';

          if (EnvironmentConfig.enableLogging) {
            debugPrint('🚀 REQUEST: ${options.method} ${options.uri}');
            debugPrint('📤 Headers: ${options.headers}');
            if (options.data != null) {
              debugPrint('📤 Data: ${options.data}');
            }
          }

          handler.next(options);
        },
        onResponse: (response, handler) {
          if (EnvironmentConfig.enableLogging) {
            debugPrint('✅ RESPONSE: ${response.statusCode} ${response.requestOptions.uri}');
            debugPrint('📥 Data: ${response.data}');
          }
          handler.next(response);
        },
        onError: (error, handler) async {
          if (EnvironmentConfig.enableLogging) {
            debugPrint('❌ ERROR: ${error.response?.statusCode} ${error.requestOptions.uri}');
            debugPrint('📥 Error Data: ${error.response?.data}');
          }

          // Handle token refresh for 401 errors
          if (error.response?.statusCode == 401) {
            try {
              await _refreshToken();
              // Retry the original request
              final retryResponse = await _retry(error.requestOptions);
              handler.resolve(retryResponse);
              return;
            } catch (e) {
              // Refresh failed, clear tokens and let the error propagate
              await _storageService.clearAll();
            }
          }

          handler.next(error);
        },
      ),
    );

    // Retry interceptor
    _dio.interceptors.add(
      InterceptorsWrapper(
        onError: (error, handler) async {
          if (_shouldRetry(error)) {
            try {
              final retryResponse = await _retryWithBackoff(error.requestOptions);
              handler.resolve(retryResponse);
              return;
            } catch (e) {
              // Retry failed, continue with original error
            }
          }
          handler.next(error);
        },
      ),
    );
  }

  // HTTP Methods
  Future<Response> get(
    String path, {
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    return await _dio.get(
      path,
      queryParameters: queryParameters,
      options: options,
    );
  }

  Future<Response> post(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    return await _dio.post(
      path,
      data: data,
      queryParameters: queryParameters,
      options: options,
    );
  }

  Future<Response> put(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    return await _dio.put(
      path,
      data: data,
      queryParameters: queryParameters,
      options: options,
    );
  }

  Future<Response> patch(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    return await _dio.patch(
      path,
      data: data,
      queryParameters: queryParameters,
      options: options,
    );
  }

  Future<Response> delete(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    return await _dio.delete(
      path,
      data: data,
      queryParameters: queryParameters,
      options: options,
    );
  }

  // Token refresh logic
  Future<void> _refreshToken() async {
    final refreshToken = await _storageService.getRefreshToken();
    if (refreshToken == null) {
      throw AuthException('No refresh token available');
    }

    final response = await _dio.post(
      '/auth/refresh',
      data: {'refresh_token': refreshToken},
      options: Options(
        headers: {'Authorization': null}, // Don't include old token
      ),
    );

    final newAccessToken = response.data['access_token'];
    final newRefreshToken = response.data['refresh_token'];

    await _storageService.storeToken(newAccessToken);
    if (newRefreshToken != null) {
      await _storageService.storeRefreshToken(newRefreshToken);
    }
  }

  // Retry original request with new token
  Future<Response> _retry(RequestOptions requestOptions) async {
    final token = await _storageService.getToken();
    requestOptions.headers['Authorization'] = 'Bearer $token';
    
    return await _dio.request(
      requestOptions.path,
      data: requestOptions.data,
      queryParameters: requestOptions.queryParameters,
      options: Options(
        method: requestOptions.method,
        headers: requestOptions.headers,
      ),
    );
  }

  // Retry with exponential backoff
  Future<Response> _retryWithBackoff(RequestOptions requestOptions) async {
    const maxRetries = 3;
    const baseDelay = Duration(seconds: 1);

    for (int attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        await Future.delayed(Duration(seconds: baseDelay.inSeconds * attempt));
        
        return await _dio.request(
          requestOptions.path,
          data: requestOptions.data,
          queryParameters: requestOptions.queryParameters,
          options: Options(
            method: requestOptions.method,
            headers: requestOptions.headers,
          ),
        );
      } catch (e) {
        if (attempt == maxRetries) rethrow;
      }
    }

    throw Exception('Max retries exceeded');
  }

  // Check if request should be retried
  bool _shouldRetry(DioException error) {
    if (error.type == DioExceptionType.connectionTimeout ||
        error.type == DioExceptionType.sendTimeout ||
        error.type == DioExceptionType.receiveTimeout ||
        error.type == DioExceptionType.connectionError) {
      return true;
    }

    final statusCode = error.response?.statusCode;
    return statusCode != null && (statusCode >= 500 || statusCode == 429);
  }

  // Update base URL (useful for environment switching)
  void updateBaseUrl(String baseUrl) {
    _dio.options.baseUrl = baseUrl;
  }

  // Get current Dio instance (for advanced usage)
  Dio get dio => _dio;
}