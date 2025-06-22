import 'package:equatable/equatable.dart';

/// Base class for all failures in the application
abstract class Failure extends Equatable {
  final String message;
  final String? code;
  final dynamic details;

  const Failure(
    this.message, {
    this.code,
    this.details,
  });

  @override
  List<Object?> get props => [message, code, details];
}

/// Failure when server returns an error
class ServerFailure extends Failure {
  const ServerFailure({
    String message = 'Server error occurred',
    String? code,
    dynamic details,
  }) : super(message, code: code, details: details);
}

/// Failure when user is not authorized
class UnauthorizedFailure extends Failure {
  const UnauthorizedFailure({
    String message = 'Unauthorized access',
    String? code,
    dynamic details,
  }) : super(message, code: code, details: details);
}

/// Failure when resource is not found
class NotFoundFailure extends Failure {
  const NotFoundFailure({
    String message = 'Resource not found',
    String? code,
    dynamic details,
  }) : super(message, code: code, details: details);
}

/// Failure when validation fails
class ValidationFailure extends Failure {
  final Map<String, List<String>>? fieldErrors;

  const ValidationFailure({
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

  @override
  List<Object?> get props => [message, code, details, fieldErrors];
}

/// Failure when network connection fails
class NetworkFailure extends Failure {
  const NetworkFailure({
    String message = 'Network connection failed',
    String? code,
    dynamic details,
  }) : super(message, code: code, details: details);
}

/// Failure when request times out
class TimeoutFailure extends Failure {
  const TimeoutFailure({
    String message = 'Request timed out',
    String? code,
    dynamic details,
  }) : super(message, code: code, details: details);
}

/// Failure when cache operation fails
class CacheFailure extends Failure {
  const CacheFailure({
    String message = 'Cache operation failed',
    String? code,
    dynamic details,
  }) : super(message, code: code, details: details);
}

/// General application failure
class AppFailure extends Failure {
  const AppFailure({
    String message = 'An unexpected error occurred',
    String? code,
    dynamic details,
  }) : super(message, code: code, details: details);
}