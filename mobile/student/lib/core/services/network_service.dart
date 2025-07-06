import 'package:dio/dio.dart';
import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter/foundation.dart';

import '../../config/app_config.dart';
import '../errors/exceptions.dart';
import '../utils/logger.dart';

/// Abstract class defining network service interface
abstract class NetworkService {
  Future<Response> get(String endpoint, {Map<String, dynamic>? queryParameters});
  Future<Response> post(String endpoint, {dynamic data, Map<String, dynamic>? queryParameters});
  Future<Response> put(String endpoint, {dynamic data, Map<String, dynamic>? queryParameters});
  Future<Response> delete(String endpoint, {Map<String, dynamic>? queryParameters});
  Future<Response> patch(String endpoint, {dynamic data, Map<String, dynamic>? queryParameters});
  Future<bool> isConnected();
  void setAuthToken(String token);
  void clearAuthToken();
}

/// Implementation of NetworkService using Dio
class NetworkServiceImpl implements NetworkService {
  final Dio _dio;
  final Connectivity _connectivity;
  final AppLogger _logger = AppLogger();

  NetworkServiceImpl(this._dio, this._connectivity) {
    _setupDio();
  }

  void _setupDio() {
    _dio.options = BaseOptions(
      baseUrl: AppConfig.fullApiUrl,
      connectTimeout: Duration(seconds: AppConfig.connectionTimeout),
      receiveTimeout: Duration(seconds: AppConfig.receiveTimeout),
      sendTimeout: Duration(seconds: AppConfig.sendTimeout),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    );

    // Add interceptors
    _dio.interceptors.add(_createLoggingInterceptor());
    _dio.interceptors.add(_createAuthInterceptor());
    _dio.interceptors.add(_createRetryInterceptor());
    _dio.interceptors.add(_createErrorInterceptor());
  }

  /// Create logging interceptor for debugging
  Interceptor _createLoggingInterceptor() {
    return LogInterceptor(
      requestBody: kDebugMode,
      responseBody: kDebugMode,
      requestHeader: kDebugMode,
      responseHeader: false,
      error: true,
      logPrint: (obj) => _logger.debug(obj.toString()),
    );
  }

  /// Create auth interceptor to add token to requests
  Interceptor _createAuthInterceptor() {
    return InterceptorsWrapper(
      onRequest: (options, handler) {
        // Token will be added via setAuthToken method
        handler.next(options);
      },
      onError: (error, handler) async {
        if (error.response?.statusCode == 401) {
          // Handle token refresh logic here if needed
          _logger.warning('Unauthorized request: ${error.requestOptions.path}');
        }
        handler.next(error);
      },
    );
  }

  /// Create retry interceptor for failed requests
  Interceptor _createRetryInterceptor() {
    return InterceptorsWrapper(
      onError: (error, handler) async {
        if (_shouldRetry(error)) {
          final retryCount = error.requestOptions.extra['retryCount'] ?? 0;
          if (retryCount < AppConfig.maxRetries) {
            error.requestOptions.extra['retryCount'] = retryCount + 1;
            
            _logger.info('Retrying request (${retryCount + 1}/${AppConfig.maxRetries}): ${error.requestOptions.path}');
            
            // Wait before retry
            await Future.delayed(Duration(seconds: retryCount + 1));
            
            try {
              final response = await _dio.fetch(error.requestOptions);
              handler.resolve(response);
              return;
            } catch (e) {
              // Continue with original error if retry fails
            }
          }
        }
        handler.next(error);
      },
    );
  }

  /// Create error interceptor to handle common errors
  Interceptor _createErrorInterceptor() {
    return InterceptorsWrapper(
      onError: (error, handler) {
        final exception = _handleDioError(error);
        _logger.error('Network error: ${exception.message}');
        handler.reject(DioException(
          requestOptions: error.requestOptions,
          error: exception,
          type: error.type,
          response: error.response,
        ));
      },
    );
  }

  /// Determine if request should be retried
  bool _shouldRetry(DioException error) {
    return error.type == DioExceptionType.connectionTimeout ||
           error.type == DioExceptionType.receiveTimeout ||
           error.type == DioExceptionType.sendTimeout ||
           (error.response?.statusCode != null && 
            error.response!.statusCode! >= 500);
  }

  /// Handle Dio errors and convert to custom exceptions
  NetworkException _handleDioError(DioException error) {
    switch (error.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
        return NetworkException(
          'Connection timeout. Please check your internet connection.',
          code: '408',
        );
      
      case DioExceptionType.badResponse:
        final statusCode = error.response?.statusCode ?? 0;
        final message = _getErrorMessage(statusCode, error.response?.data);
        return NetworkException(
          message,
          code: statusCode.toString(),
        );
      
      case DioExceptionType.cancel:
        return NetworkException(
          'Request was cancelled.',
          code: '0',
        );
      
      case DioExceptionType.unknown:
      default:
        if (error.error.toString().contains('SocketException')) {
          return NetworkException(
            AppConfig.networkErrorMessage,
            code: '0',
          );
        }
        return NetworkException(
          error.message ?? 'An unexpected error occurred.',
          code: '0',
        );
    }
  }

  /// Get user-friendly error message based on status code
  String _getErrorMessage(int statusCode, dynamic responseData) {
    // Try to extract message from response
    String? serverMessage;
    if (responseData is Map<String, dynamic>) {
      serverMessage = responseData['message'] ?? responseData['error'];
    }

    switch (statusCode) {
      case 400:
        return serverMessage ?? 'Invalid request. Please check your input.';
      case 401:
        return AppConfig.authErrorMessage;
      case 403:
        return 'You do not have permission to access this resource.';
      case 404:
        return 'The requested resource was not found.';
      case 409:
        return serverMessage ?? 'Conflict occurred. Please try again.';
      case 422:
        return serverMessage ?? 'Validation error. Please check your input.';
      case 429:
        return 'Too many requests. Please wait and try again.';
      case 500:
      case 502:
      case 503:
      case 504:
        return AppConfig.serverErrorMessage;
      default:
        return serverMessage ?? 'An error occurred. Please try again.';
    }
  }

  @override
  Future<Response> get(String endpoint, {Map<String, dynamic>? queryParameters}) async {
    try {
      await _checkConnectivity();
      final response = await _dio.get(endpoint, queryParameters: queryParameters);
      return response;
    } on DioException catch (e) {
      throw (e.error is NetworkException) ? e.error as NetworkException : _handleDioError(e);
    }
  }

  @override
  Future<Response> post(String endpoint, {dynamic data, Map<String, dynamic>? queryParameters}) async {
    try {
      await _checkConnectivity();
      final response = await _dio.post(endpoint, data: data, queryParameters: queryParameters);
      return response;
    } on DioException catch (e) {
      throw (e.error is NetworkException) ? e.error as NetworkException : _handleDioError(e);
    }
  }

  @override
  Future<Response> put(String endpoint, {dynamic data, Map<String, dynamic>? queryParameters}) async {
    try {
      await _checkConnectivity();
      final response = await _dio.put(endpoint, data: data, queryParameters: queryParameters);
      return response;
    } on DioException catch (e) {
      throw (e.error is NetworkException) ? e.error as NetworkException : _handleDioError(e);
    }
  }

  @override
  Future<Response> delete(String endpoint, {Map<String, dynamic>? queryParameters}) async {
    try {
      await _checkConnectivity();
      final response = await _dio.delete(endpoint, queryParameters: queryParameters);
      return response;
    } on DioException catch (e) {
      throw (e.error is NetworkException) ? e.error as NetworkException : _handleDioError(e);
    }
  }

  @override
  Future<Response> patch(String endpoint, {dynamic data, Map<String, dynamic>? queryParameters}) async {
    try {
      await _checkConnectivity();
      final response = await _dio.patch(endpoint, data: data, queryParameters: queryParameters);
      return response;
    } on DioException catch (e) {
      throw (e.error is NetworkException) ? e.error as NetworkException : _handleDioError(e);
    }
  }

  @override
  Future<bool> isConnected() async {
    final connectivityResult = await _connectivity.checkConnectivity();
    return connectivityResult != ConnectivityResult.none;
  }

  @override
  void setAuthToken(String token) {
    _dio.options.headers['Authorization'] = 'Bearer $token';
    _logger.debug('Auth token set for API requests');
  }

  @override
  void clearAuthToken() {
    _dio.options.headers.remove('Authorization');
    _logger.debug('Auth token cleared from API requests');
  }

  /// Check internet connectivity before making requests
  Future<void> _checkConnectivity() async {
    if (!await isConnected()) {
      throw NetworkException(
        AppConfig.networkErrorMessage,
        code: '0',
      );
    }
  }
}