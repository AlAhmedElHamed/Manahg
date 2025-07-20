/// Base API exception class
class ApiException implements Exception {
  final String message;

  ApiException(this.message);

  @override
  String toString() => message;
}

/// 400 Bad Request
class BadRequestException extends ApiException {
  BadRequestException(super.message);
}

/// 401 Unauthorized
class UnauthorizedException extends ApiException {
  UnauthorizedException(super.message);
}

/// 403 Forbidden
class ForbiddenException extends ApiException {
  ForbiddenException(super.message);
}

/// 404 Not Found
class NotFoundException extends ApiException {
  NotFoundException(super.message);
}

/// 409 Conflict
class ConflictException extends ApiException {
  ConflictException(super.message);
}

/// 422 Unprocessable Entity
class ValidationException extends ApiException {
  ValidationException(super.message);
}

/// 429 Too Many Requests
class TooManyRequestsException extends ApiException {
  TooManyRequestsException(super.message);
}

/// 500, 501, 502, 503 Server Errors
class ServerException extends ApiException {
  ServerException(super.message);
}