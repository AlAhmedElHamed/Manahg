import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';

import '../constants/constants.dart';
import '../errors/exceptions.dart';
import '../services/storage_service.dart';
import '../utils/logger.dart';
import '../../config/app_config.dart';
import 'network_info.dart';

/// HTTP methods
enum HttpMethod { get, post, put, patch, delete }

/// API response wrapper
class ApiResponse<T> {
  final T? data;
  final String? message;
  final bool success;
  final int? statusCode;
  final Map<String, dynamic>? meta;

  const ApiResponse({
    this.data,
    this.message,
    required this.success,
    this.statusCode,
    this.meta,
  });

  factory ApiResponse.fromJson(
    Map<String, dynamic> json, {
    T Function(dynamic)? fromJsonT,
  }) {
    return ApiResponse<T>(
      data: fromJsonT != null && json['data'] != null
          ? fromJsonT(json['data'])
          : json['data'] as T?,
      message: json['message'] as String?,
      success: json['success'] as bool? ?? true,
      statusCode: json['status_code'] as int?,
      meta: json['meta'] as Map<String, dynamic>?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'data': data,
      'message': message,
      'success': success,
      'status_code': statusCode,
      'meta': meta,
    };
  }
}

/// Paginated API response
class PaginatedResponse<T> {
  final List<T> data;
  final int currentPage;
  final int totalPages;
  final int totalItems;
  final int itemsPerPage;
  final bool hasNextPage;
  final bool hasPreviousPage;

  const PaginatedResponse({
    required this.data,
    required this.currentPage,
    required this.totalPages,
    required this.totalItems,
    required this.itemsPerPage,
    required this.hasNextPage,
    required this.hasPreviousPage,
  });

  factory PaginatedResponse.fromJson(
    Map<String, dynamic> json,
    T Function(Map<String, dynamic>) fromJsonT,
  ) {
    final dataList = json['data'] as List<dynamic>? ?? [];
    final pagination = json['pagination'] as Map<String, dynamic>? ?? {};

    return PaginatedResponse<T>(
      data: dataList
          .map((item) => fromJsonT(item as Map<String, dynamic>))
          .toList(),
      currentPage: pagination['current_page'] as int? ?? 1,
      totalPages: pagination['total_pages'] as int? ?? 1,
      totalItems: pagination['total_items'] as int? ?? 0,
      itemsPerPage: pagination['items_per_page'] as int? ?? 10,
      hasNextPage: pagination['has_next_page'] as bool? ?? false,
      hasPreviousPage: pagination['has_previous_page'] as bool? ?? false,
    );
  }
}

/// API client for handling HTTP requests
class ApiClient {
  late final Dio _dio;
  final StorageService _storageService;
  final NetworkInfo _networkInfo;
  final AppLogger _logger = AppLogger.withName('ApiClient');
  
  String? _authToken;
  String? _refreshToken;
  final List<String> _refreshingTokens = [];
  final Map<String, Completer<String?>> _tokenRefreshCompleters = {};

  ApiClient({
    required StorageService storageService,
    required NetworkInfo networkInfo,
  })  : _storageService = storageService,
        _networkInfo = networkInfo {
    _initializeDio();
  }

  /// Initialize Dio with base configuration
  void _initializeDio() {
    _dio = Dio(BaseOptions(
      baseUrl: AppConfig.baseUrl,
      connectTimeout: Duration(milliseconds: AppConstants.connectTimeout),
      receiveTimeout: Duration(milliseconds: AppConstants.receiveTimeout),
      sendTimeout: Duration(milliseconds: AppConstants.sendTimeout),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'User-Agent': '${AppConstants.appName}/${AppConstants.appVersion}',
      },
    ));

    _addInterceptors();
    _logger.info('API client initialized with base URL: ${AppConfig.baseUrl}');
  }

  /// Add interceptors to Dio
  void _addInterceptors() {
    // Request interceptor
    _dio.interceptors.add(InterceptorsWrapper(
      onRequest: _onRequest,
      onResponse: _onResponse,
      onError: _onError,
    ));

    // Logging interceptor (only in debug mode)
    if (kDebugMode) {
      _dio.interceptors.add(LogInterceptor(
        requestBody: true,
        responseBody: true,
        requestHeader: true,
        responseHeader: false,
        error: true,
        logPrint: (object) => _logger.debug(object.toString()),
      ));
    }
  }

  /// Handle request interceptor
  Future<void> _onRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) async {
    // Check network connectivity
    if (!_networkInfo.isConnected) {
      return handler.reject(
        DioException(
          requestOptions: options,
          type: DioExceptionType.connectionError,
          message: 'No internet connection',
        ),
      );
    }

    // Add authentication token
    if (_authToken != null) {
      options.headers['Authorization'] = 'Bearer $_authToken';
    }

    // Add request ID for tracking
    options.headers['X-Request-ID'] = _generateRequestId();

    _logger.api(
      'Request',
      method: options.method,
      url: options.uri.toString(),
      headers: options.headers,
    );

    handler.next(options);
  }

  /// Handle response interceptor
  void _onResponse(
    Response response,
    ResponseInterceptorHandler handler,
  ) {
    _logger.api(
      'Response',
      method: response.requestOptions.method,
      url: response.requestOptions.uri.toString(),
      statusCode: response.statusCode,
      data: response.data,
    );

    handler.next(response);
  }

  /// Handle error interceptor
  Future<void> _onError(
    DioException error,
    ErrorInterceptorHandler handler,
  ) async {
    _logger.api(
      'Error',
      method: error.requestOptions.method,
      url: error.requestOptions.uri.toString(),
      statusCode: error.response?.statusCode,
      error: error.message,
    );

    // Handle token refresh for 401 errors
    if (error.response?.statusCode == 401 && _refreshToken != null) {
      try {
        final newToken = await _refreshAuthToken();
        if (newToken != null) {
          // Retry the original request with new token
          final options = error.requestOptions;
          options.headers['Authorization'] = 'Bearer $newToken';
          
          final response = await _dio.fetch(options);
          return handler.resolve(response);
        }
      } catch (e) {
        _logger.error('Token refresh failed: $e');
      }
    }

    handler.next(error);
  }

  /// Set authentication token
  void setAuthToken(String? token) {
    _authToken = token;
    if (token != null) {
      _storageService.setString(AppConstants.authTokenKey, token);
      _logger.debug('Auth token set');
    } else {
      _storageService.remove(AppConstants.authTokenKey);
      _logger.debug('Auth token cleared');
    }
  }

  /// Set refresh token
  void setRefreshToken(String? token) {
    _refreshToken = token;
    if (token != null) {
      _storageService.setString(AppConstants.refreshTokenKey, token);
    } else {
      _storageService.remove(AppConstants.refreshTokenKey);
    }
  }

  /// Load tokens from storage
  Future<void> loadTokensFromStorage() async {
    try {
      _authToken = await _storageService.getString(AppConstants.authTokenKey);
      _refreshToken = await _storageService.getString(AppConstants.refreshTokenKey);
      
      if (_authToken != null) {
        _logger.debug('Auth token loaded from storage');
      }
    } catch (e) {
      _logger.error('Failed to load tokens from storage: $e');
    }
  }

  /// Clear all tokens
  void clearTokens() {
    setAuthToken(null);
    setRefreshToken(null);
    _logger.debug('All tokens cleared');
  }

  /// Refresh authentication token
  Future<String?> _refreshAuthToken() async {
    if (_refreshToken == null) {
      throw const AuthException('No refresh token available');
    }

    final requestId = _generateRequestId();
    
    // Check if token refresh is already in progress
    if (_refreshingTokens.contains(requestId)) {
      // Wait for existing refresh to complete
      return await _tokenRefreshCompleters[requestId]?.future;
    }

    _refreshingTokens.add(requestId);
    final completer = Completer<String?>();
    _tokenRefreshCompleters[requestId] = completer;

    try {
      _logger.debug('Refreshing auth token');
      
      final response = await _dio.post(
        AppConstants.refreshTokenEndpoint,
        data: {'refresh_token': _refreshToken},
        options: Options(
          headers: {'Authorization': null}, // Don't use old token
        ),
      );

      final newToken = response.data['access_token'] as String?;
      final newRefreshToken = response.data['refresh_token'] as String?;

      if (newToken != null) {
        setAuthToken(newToken);
        if (newRefreshToken != null) {
          setRefreshToken(newRefreshToken);
        }
        
        _logger.debug('Auth token refreshed successfully');
        completer.complete(newToken);
        return newToken;
      } else {
        throw const AuthException('Invalid token refresh response');
      }
    } catch (e) {
      _logger.error('Token refresh failed: $e');
      clearTokens();
      completer.complete(null);
      rethrow;
    } finally {
      _refreshingTokens.remove(requestId);
      _tokenRefreshCompleters.remove(requestId);
    }
  }

  /// Generate unique request ID
  String _generateRequestId() {
    return '${DateTime.now().millisecondsSinceEpoch}_${_dio.hashCode}';
  }

  /// Convert DioException to custom exception
  Never _handleDioException(DioException error) {
    switch (error.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
        throw TimeoutException('Request timeout: ${error.message}');
      
      case DioExceptionType.connectionError:
        throw const NetworkException('Connection error');
      
      case DioExceptionType.badResponse:
        final statusCode = error.response?.statusCode;
        final message = error.response?.data?['message'] as String? ?? 
                       error.message ?? 
                       'Unknown server error';
        
        switch (statusCode) {
          case 400:
            throw BadRequestException(message);
          case 401:
            throw UnauthorizedException(message);
          case 403:
            throw ForbiddenException(message);
          case 404:
            throw NotFoundException(message);
          case 422:
            throw ValidationException(message);
          case 429:
            throw TooManyRequestsException(message);
          case 500:
            throw InternalServerException(message);
          case 502:
            throw BadGatewayException(message);
          case 503:
            throw ServiceUnavailableException(message);
          default:
            throw ServerException(message, code: statusCode);
        }
      
      case DioExceptionType.cancel:
        throw const NetworkException('Request cancelled');
      
      case DioExceptionType.unknown:
      default:
        if (error.error is SocketException) {
          throw const NetworkException('No internet connection');
        }
        throw NetworkException(error.message ?? 'Unknown network error');
    }
  }

  /// Generic request method
  Future<ApiResponse<T>> _request<T>(
    String endpoint,
    HttpMethod method, {
    Map<String, dynamic>? data,
    Map<String, dynamic>? queryParameters,
    Options? options,
    T Function(dynamic)? fromJson,
    CancelToken? cancelToken,
  }) async {
    try {
      late Response response;
      
      switch (method) {
        case HttpMethod.get:
          response = await _dio.get(
            endpoint,
            queryParameters: queryParameters,
            options: options,
            cancelToken: cancelToken,
          );
          break;
        case HttpMethod.post:
          response = await _dio.post(
            endpoint,
            data: data,
            queryParameters: queryParameters,
            options: options,
            cancelToken: cancelToken,
          );
          break;
        case HttpMethod.put:
          response = await _dio.put(
            endpoint,
            data: data,
            queryParameters: queryParameters,
            options: options,
            cancelToken: cancelToken,
          );
          break;
        case HttpMethod.patch:
          response = await _dio.patch(
            endpoint,
            data: data,
            queryParameters: queryParameters,
            options: options,
            cancelToken: cancelToken,
          );
          break;
        case HttpMethod.delete:
          response = await _dio.delete(
            endpoint,
            data: data,
            queryParameters: queryParameters,
            options: options,
            cancelToken: cancelToken,
          );
          break;
      }

      return ApiResponse.fromJson(
        response.data as Map<String, dynamic>,
        fromJsonT: fromJson,
      );
    } on DioException catch (e) {
      _handleDioException(e);
    } catch (e) {
      _logger.error('Unexpected error in API request: $e');
      throw NetworkException('Unexpected error: $e');
    }
  }

  /// GET request
  Future<ApiResponse<T>> get<T>(
    String endpoint, {
    Map<String, dynamic>? queryParameters,
    Options? options,
    T Function(dynamic)? fromJson,
    CancelToken? cancelToken,
  }) {
    return _request<T>(
      endpoint,
      HttpMethod.get,
      queryParameters: queryParameters,
      options: options,
      fromJson: fromJson,
      cancelToken: cancelToken,
    );
  }

  /// POST request
  Future<ApiResponse<T>> post<T>(
    String endpoint, {
    Map<String, dynamic>? data,
    Map<String, dynamic>? queryParameters,
    Options? options,
    T Function(dynamic)? fromJson,
    CancelToken? cancelToken,
  }) {
    return _request<T>(
      endpoint,
      HttpMethod.post,
      data: data,
      queryParameters: queryParameters,
      options: options,
      fromJson: fromJson,
      cancelToken: cancelToken,
    );
  }

  /// PUT request
  Future<ApiResponse<T>> put<T>(
    String endpoint, {
    Map<String, dynamic>? data,
    Map<String, dynamic>? queryParameters,
    Options? options,
    T Function(dynamic)? fromJson,
    CancelToken? cancelToken,
  }) {
    return _request<T>(
      endpoint,
      HttpMethod.put,
      data: data,
      queryParameters: queryParameters,
      options: options,
      fromJson: fromJson,
      cancelToken: cancelToken,
    );
  }

  /// PATCH request
  Future<ApiResponse<T>> patch<T>(
    String endpoint, {
    Map<String, dynamic>? data,
    Map<String, dynamic>? queryParameters,
    Options? options,
    T Function(dynamic)? fromJson,
    CancelToken? cancelToken,
  }) {
    return _request<T>(
      endpoint,
      HttpMethod.patch,
      data: data,
      queryParameters: queryParameters,
      options: options,
      fromJson: fromJson,
      cancelToken: cancelToken,
    );
  }

  /// DELETE request
  Future<ApiResponse<T>> delete<T>(
    String endpoint, {
    Map<String, dynamic>? data,
    Map<String, dynamic>? queryParameters,
    Options? options,
    T Function(dynamic)? fromJson,
    CancelToken? cancelToken,
  }) {
    return _request<T>(
      endpoint,
      HttpMethod.delete,
      data: data,
      queryParameters: queryParameters,
      options: options,
      fromJson: fromJson,
      cancelToken: cancelToken,
    );
  }

  /// Upload file
  Future<ApiResponse<T>> uploadFile<T>(
    String endpoint,
    File file, {
    String fieldName = 'file',
    Map<String, dynamic>? data,
    ProgressCallback? onSendProgress,
    T Function(dynamic)? fromJson,
    CancelToken? cancelToken,
  }) async {
    try {
      final fileName = file.path.split('/').last;
      final formData = FormData.fromMap({
        fieldName: await MultipartFile.fromFile(
          file.path,
          filename: fileName,
        ),
        ...?data,
      });

      final response = await _dio.post(
        endpoint,
        data: formData,
        onSendProgress: onSendProgress,
        cancelToken: cancelToken,
      );

      return ApiResponse.fromJson(
        response.data as Map<String, dynamic>,
        fromJsonT: fromJson,
      );
    } on DioException catch (e) {
      _handleDioException(e);
    } catch (e) {
      _logger.error('File upload error: $e');
      throw NetworkException('File upload failed: $e');
    }
  }

  /// Download file
  Future<void> downloadFile(
    String url,
    String savePath, {
    ProgressCallback? onReceiveProgress,
    CancelToken? cancelToken,
    Options? options,
  }) async {
    try {
      await _dio.download(
        url,
        savePath,
        onReceiveProgress: onReceiveProgress,
        cancelToken: cancelToken,
        options: options,
      );
    } on DioException catch (e) {
      _handleDioException(e);
    } catch (e) {
      _logger.error('File download error: $e');
      throw NetworkException('File download failed: $e');
    }
  }

  /// Get paginated data
  Future<PaginatedResponse<T>> getPaginated<T>(
    String endpoint,
    T Function(Map<String, dynamic>) fromJson, {
    int page = 1,
    int limit = 10,
    Map<String, dynamic>? queryParameters,
    Options? options,
    CancelToken? cancelToken,
  }) async {
    final params = {
      'page': page,
      'limit': limit,
      ...?queryParameters,
    };

    try {
      final response = await _dio.get(
        endpoint,
        queryParameters: params,
        options: options,
        cancelToken: cancelToken,
      );

      return PaginatedResponse.fromJson(
        response.data as Map<String, dynamic>,
        fromJson,
      );
    } on DioException catch (e) {
      _handleDioException(e);
    } catch (e) {
      _logger.error('Paginated request error: $e');
      throw NetworkException('Paginated request failed: $e');
    }
  }

  /// Cancel all requests
  void cancelAllRequests([String? reason]) {
    _dio.close(force: true);
    _logger.debug('All requests cancelled: ${reason ?? "No reason provided"}');
  }

  /// Get current auth token
  String? get authToken => _authToken;
  
  /// Check if authenticated
  bool get isAuthenticated => _authToken != null;
  
  /// Get Dio instance (for advanced usage)
  Dio get dio => _dio;
}