/// Base API exception class
class ApiException implements Exception {
  final String message;

  ApiException(this.message);

  @override
  String toString() => message;
}

/// 400 Bad Request
class BadRequestException extends ApiException {
  BadRequestException(String message) : super(message);
}

/// 401 Unauthorized
class UnauthorizedException extends ApiException {
  UnauthorizedException(String message) : super(message);
}

/// 403 Forbidden
class ForbiddenException extends ApiException {
  ForbiddenException(String message) : super(message);
}

/// 404 Not Found
class NotFoundException extends ApiException {
  NotFoundException(String message) : super(message);
}

/// 409 Conflict
class ConflictException extends ApiException {
  ConflictException(String message) : super(message);
}

/// 422 Unprocessable Entity
class ValidationException extends ApiException {
  ValidationException(String message) : super(message);
}

/// 429 Too Many Requests
class TooManyRequestsException extends ApiException {
  TooManyRequestsException(String message) : super(message);
}

/// 500, 501, 502, 503 Server Errors
class ServerException extends ApiException {
  ServerException(String message) : super(message);
}