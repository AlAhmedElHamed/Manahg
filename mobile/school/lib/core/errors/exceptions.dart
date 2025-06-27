abstract class AppException implements Exception {
  final String message;
  final String? code;
  
  const AppException(this.message, [this.code]);
  
  @override
  String toString() => 'AppException: $message';
}

class NetworkException extends AppException {
  const NetworkException(String message, [String? code]) : super(message, code);
  
  @override
  String toString() => 'NetworkException: $message';
}

class ServerException extends AppException {
  const ServerException(String message, [String? code]) : super(message, code);
  
  @override
  String toString() => 'ServerException: $message';
}

class BadRequestException extends AppException {
  const BadRequestException(String message, [String? code]) : super(message, code);
  
  @override
  String toString() => 'BadRequestException: $message';
}

class UnauthorizedException extends AppException {
  const UnauthorizedException(String message, [String? code]) : super(message, code);
  
  @override
  String toString() => 'UnauthorizedException: $message';
}

class ForbiddenException extends AppException {
  const ForbiddenException(String message, [String? code]) : super(message, code);
  
  @override
  String toString() => 'ForbiddenException: $message';
}

class NotFoundException extends AppException {
  const NotFoundException(String message, [String? code]) : super(message, code);
  
  @override
  String toString() => 'NotFoundException: $message';
}

class ValidationException extends AppException {
  final Map<String, List<String>>? errors;
  
  const ValidationException(String message, [this.errors, String? code]) : super(message, code);
  
  @override
  String toString() => 'ValidationException: $message';
}

class CacheException extends AppException {
  const CacheException(String message, [String? code]) : super(message, code);
  
  @override
  String toString() => 'CacheException: $message';
}

class AuthenticationException extends AppException {
  const AuthenticationException(String message, [String? code]) : super(message, code);
  
  @override
  String toString() => 'AuthenticationException: $message';
}

class PermissionException extends AppException {
  const PermissionException(String message, [String? code]) : super(message, code);
  
  @override
  String toString() => 'PermissionException: $message';
}