/// Base exception class for general application errors
class AppException implements Exception {
  final String message;
  final String? code;
  final dynamic details;

  const AppException(
    this.message, {
    this.code,
    this.details,
  });

  @override
  String toString() => 'AppException: $message';
}

/// Thrown when server returns an error response
class ServerException extends AppException {
  const ServerException({
    String message = 'Server error occurred',
    String? code,
    dynamic details,
  }) : super(message, code: code, details: details);
}

/// Thrown when user is not authorized to perform an action
class UnauthorizedException extends AppException {
  const UnauthorizedException({
    String message = 'Unauthorized access',
    String? code,
    dynamic details,
  }) : super(message, code: code, details: details);
}

/// Thrown when requested resource is not found
class NotFoundException extends AppException {
  const NotFoundException({
    String message = 'Resource not found',
    String? code,
    dynamic details,
  }) : super(message, code: code, details: details);
}

/// Thrown when request validation fails
class ValidationException extends AppException {
  final Map<String, List<String>>? fieldErrors;

  const ValidationException({
    String message = 'Validation failed',
    String? code,
    this.fieldErrors,
    dynamic details,
  }) : super(message, code: code, details: details);

  /// Get error message for a specific field
  String? getFieldError(String field) {
    final errors = fieldErrors?[field];
    return errors?.isNotEmpty == true ? errors!.first : null;
  }
}

/// Thrown when network connection fails
class NetworkException extends AppException {
  const NetworkException({
    String message = 'Network connection failed',
    String? code,
    dynamic details,
  }) : super(message, code: code, details: details);
}

/// Thrown when request times out
class TimeoutException extends AppException {
  const TimeoutException({
    String message = 'Request timed out',
    String? code,
    dynamic details,
  }) : super(message, code: code, details: details);
}

/// Thrown when cache operation fails
class CacheException extends AppException {
  const CacheException({
    String message = 'Cache operation failed',
    String? code,
    dynamic details,
  }) : super(message, code: code, details: details);
}