/// Base exception class for authentication-related errors
class AuthException implements Exception {
  final String message;
  final String? code;
  final dynamic details;

  const AuthException(
    this.message, {
    this.code,
    this.details,
  });

  @override
  String toString() => 'AuthException: $message';
}

/// Thrown when login credentials are invalid
class InvalidCredentialsException extends AuthException {
  const InvalidCredentialsException([
    String message = 'Invalid email or password',
  ]) : super(message, code: 'INVALID_CREDENTIALS');
}

/// Thrown when user account is not found
class UserNotFoundException extends AuthException {
  const UserNotFoundException([
    String message = 'User account not found',
  ]) : super(message, code: 'USER_NOT_FOUND');
}

/// Thrown when user account is disabled or suspended
class AccountDisabledException extends AuthException {
  const AccountDisabledException([
    String message = 'Account has been disabled or suspended',
  ]) : super(message, code: 'ACCOUNT_DISABLED');
}

/// Thrown when email is not verified
class EmailNotVerifiedException extends AuthException {
  const EmailNotVerifiedException([
    String message = 'Email address is not verified',
  ]) : super(message, code: 'EMAIL_NOT_VERIFIED');
}

/// Thrown when access token is expired
class TokenExpiredException extends AuthException {
  const TokenExpiredException([
    String message = 'Access token has expired',
  ]) : super(message, code: 'TOKEN_EXPIRED');
}

/// Thrown when refresh token is invalid or expired
class RefreshTokenException extends AuthException {
  const RefreshTokenException([
    String message = 'Refresh token is invalid or expired',
  ]) : super(message, code: 'REFRESH_TOKEN_INVALID');
}

/// Thrown when user doesn't have required permissions
class InsufficientPermissionsException extends AuthException {
  const InsufficientPermissionsException([
    String message = 'Insufficient permissions to perform this action',
  ]) : super(message, code: 'INSUFFICIENT_PERMISSIONS');
}

/// Thrown when session has expired
class SessionExpiredException extends AuthException {
  const SessionExpiredException([
    String message = 'Session has expired. Please login again',
  ]) : super(message, code: 'SESSION_EXPIRED');
}

/// Thrown when too many login attempts are made
class TooManyAttemptsException extends AuthException {
  const TooManyAttemptsException([
    String message = 'Too many login attempts. Please try again later',
  ]) : super(message, code: 'TOO_MANY_ATTEMPTS');
}

/// Thrown when network connection is unavailable
class NetworkException extends AuthException {
  const NetworkException([
    String message = 'Network connection is unavailable',
  ]) : super(message, code: 'NETWORK_ERROR');
}

/// Thrown when server is unavailable
class ServerException extends AuthException {
  const ServerException([
    String message = 'Server is currently unavailable',
  ]) : super(message, code: 'SERVER_ERROR');
}

/// Thrown when request times out
class TimeoutException extends AuthException {
  const TimeoutException([
    String message = 'Request timed out. Please try again',
  ]) : super(message, code: 'TIMEOUT');
}

/// Thrown when validation fails
class ValidationException extends AuthException {
  final Map<String, List<String>>? fieldErrors;

  const ValidationException(
    String message, {
    this.fieldErrors,
  }) : super(message, code: 'VALIDATION_ERROR');

  /// Get error message for a specific field
  String? getFieldError(String field) {
    final errors = fieldErrors?[field];
    return errors?.isNotEmpty == true ? errors!.first : null;
  }

  /// Check if a specific field has errors
  bool hasFieldError(String field) {
    return fieldErrors?.containsKey(field) == true;
  }
}

/// Thrown when biometric authentication fails
class BiometricException extends AuthException {
  const BiometricException([
    String message = 'Biometric authentication failed',
  ]) : super(message, code: 'BIOMETRIC_ERROR');
}

/// Thrown when device is not supported for certain features
class UnsupportedDeviceException extends AuthException {
  const UnsupportedDeviceException([
    String message = 'This device is not supported for this feature',
  ]) : super(message, code: 'UNSUPPORTED_DEVICE');
}

/// Factory class to create appropriate exceptions based on error codes
class AuthExceptionFactory {
  static AuthException fromCode(String code, [String? message]) {
    switch (code.toLowerCase()) {
      case 'invalid_credentials':
      case 'invalid_email_or_password':
        return InvalidCredentialsException(message ?? 'Invalid email or password');
      case 'user_not_found':
        return UserNotFoundException(message ?? 'User account not found');
      case 'account_disabled':
      case 'account_suspended':
        return AccountDisabledException(message ?? 'Account has been disabled or suspended');
      case 'email_not_verified':
        return EmailNotVerifiedException(message ?? 'Email address is not verified');
      case 'token_expired':
        return TokenExpiredException(message ?? 'Access token has expired');
      case 'refresh_token_invalid':
      case 'refresh_token_expired':
        return RefreshTokenException(message ?? 'Refresh token is invalid or expired');
      case 'insufficient_permissions':
      case 'access_denied':
        return InsufficientPermissionsException(message ?? 'Insufficient permissions');
      case 'session_expired':
        return SessionExpiredException(message ?? 'Session has expired');
      case 'too_many_attempts':
      case 'rate_limit_exceeded':
        return TooManyAttemptsException(message ?? 'Too many login attempts');
      case 'network_error':
      case 'connection_error':
        return NetworkException(message ?? 'Network connection error');
      case 'server_error':
      case 'internal_server_error':
        return ServerException(message ?? 'Server error occurred');
      case 'timeout':
      case 'request_timeout':
        return TimeoutException(message ?? 'Request timed out');
      case 'validation_error':
        return ValidationException(message ?? 'Validation failed');
      case 'biometric_error':
        return BiometricException(message ?? 'Biometric authentication failed');
      case 'unsupported_device':
        return UnsupportedDeviceException(message ?? 'This device is not supported for this feature');
      default:
        return AuthException(message ?? 'An authentication error occurred', code: code);
    }
  }

  static AuthException fromHttpStatus(int statusCode, [String? message]) {
    switch (statusCode) {
      case 400:
        return ValidationException(message ?? 'Bad request');
      case 401:
        return InvalidCredentialsException(message ?? 'Unauthorized');
      case 403:
        return InsufficientPermissionsException(message ?? 'Forbidden');
      case 404:
        return UserNotFoundException(message ?? 'Not found');
      case 408:
        return TimeoutException(message ?? 'Request timeout');
      case 429:
        return TooManyAttemptsException(message ?? 'Too many requests');
      case 500:
      case 502:
      case 503:
      case 504:
        return ServerException(message ?? 'Server error');
      default:
        return AuthException(message ?? 'HTTP error $statusCode');
    }
  }
}