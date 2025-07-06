import 'package:equatable/equatable.dart';

/// Base exception class for all custom exceptions
abstract class AppException extends Equatable implements Exception {
  final String message;
  final String? code;
  final dynamic details;

  const AppException(this.message, {this.code, this.details});

  @override
  List<Object?> get props => [message, code, details];

  @override
  String toString() => 'AppException: $message${code != null ? ' (Code: $code)' : ''}';
}

/// Network related exceptions
class NetworkException extends AppException {
  const NetworkException(super.message, {super.code, super.details});

  @override
  String toString() => 'NetworkException: $message${code != null ? ' (Code: $code)' : ''}';
}

class ConnectionException extends NetworkException {
  const ConnectionException([String message = 'No internet connection'])
      : super(message, code: 'CONNECTION_ERROR');
}

class TimeoutException extends NetworkException {
  const TimeoutException([String message = 'Request timeout'])
      : super(message, code: 'TIMEOUT_ERROR');
}

class ServerException extends NetworkException {
  final int? statusCode;

  const ServerException(super.message, {this.statusCode, super.code, super.details});

  @override
  List<Object?> get props => [message, code, details, statusCode];

  @override
  String toString() => 'ServerException: $message${statusCode != null ? ' (Status: $statusCode)' : ''}${code != null ? ' (Code: $code)' : ''}';
}

class BadRequestException extends ServerException {
  const BadRequestException([String message = 'Bad request'])
      : super(message, statusCode: 400, code: 'BAD_REQUEST');
}

class UnauthorizedException extends ServerException {
  const UnauthorizedException([String message = 'Unauthorized access'])
      : super(message, statusCode: 401, code: 'UNAUTHORIZED');
}

class ForbiddenException extends ServerException {
  const ForbiddenException([String message = 'Access forbidden'])
      : super(message, statusCode: 403, code: 'FORBIDDEN');
}

class NotFoundException extends ServerException {
  const NotFoundException([String message = 'Resource not found'])
      : super(message, statusCode: 404, code: 'NOT_FOUND');
}

class ConflictException extends ServerException {
  const ConflictException([String message = 'Resource conflict'])
      : super(message, statusCode: 409, code: 'CONFLICT');
}

class UnprocessableEntityException extends ServerException {
  const UnprocessableEntityException([String message = 'Unprocessable entity'])
      : super(message, statusCode: 422, code: 'UNPROCESSABLE_ENTITY');
}

class TooManyRequestsException extends ServerException {
  const TooManyRequestsException([String message = 'Too many requests'])
      : super(message, statusCode: 429, code: 'TOO_MANY_REQUESTS');
}

class InternalServerException extends ServerException {
  const InternalServerException([String message = 'Internal server error'])
      : super(message, statusCode: 500, code: 'INTERNAL_SERVER_ERROR');
}

class ServiceUnavailableException extends ServerException {
  const ServiceUnavailableException([String message = 'Service unavailable'])
      : super(message, statusCode: 503, code: 'SERVICE_UNAVAILABLE');
}

/// Authentication related exceptions
class AuthException extends AppException {
  const AuthException(super.message, {super.code, super.details});

  @override
  String toString() => 'AuthException: $message${code != null ? ' (Code: $code)' : ''}';
}

class InvalidCredentialsException extends AuthException {
  const InvalidCredentialsException([String message = 'Invalid credentials'])
      : super(message, code: 'INVALID_CREDENTIALS');
}

class TokenExpiredException extends AuthException {
  const TokenExpiredException([String message = 'Token has expired'])
      : super(message, code: 'TOKEN_EXPIRED');
}

class InvalidTokenException extends AuthException {
  const InvalidTokenException([String message = 'Invalid token'])
      : super(message, code: 'INVALID_TOKEN');
}

class AccountNotVerifiedException extends AuthException {
  const AccountNotVerifiedException([String message = 'Account not verified'])
      : super(message, code: 'ACCOUNT_NOT_VERIFIED');
}

class AccountLockedException extends AuthException {
  const AccountLockedException([String message = 'Account is locked'])
      : super(message, code: 'ACCOUNT_LOCKED');
}

class AccountDisabledException extends AuthException {
  const AccountDisabledException([String message = 'Account is disabled'])
      : super(message, code: 'ACCOUNT_DISABLED');
}

class BiometricException extends AuthException {
  const BiometricException(super.message, {super.code, super.details});
}

class BiometricNotAvailableException extends BiometricException {
  const BiometricNotAvailableException([String message = 'Biometric authentication not available'])
      : super(message, code: 'BIOMETRIC_NOT_AVAILABLE');
}

class BiometricNotEnrolledException extends BiometricException {
  const BiometricNotEnrolledException([String message = 'No biometric credentials enrolled'])
      : super(message, code: 'BIOMETRIC_NOT_ENROLLED');
}

class BiometricAuthFailedException extends BiometricException {
  const BiometricAuthFailedException([String message = 'Biometric authentication failed'])
      : super(message, code: 'BIOMETRIC_AUTH_FAILED');
}

/// Validation related exceptions
class ValidationException extends AppException {
  final Map<String, List<String>>? fieldErrors;

  const ValidationException(super.message, {this.fieldErrors, super.code, super.details});

  @override
  List<Object?> get props => [message, code, details, fieldErrors];

  @override
  String toString() => 'ValidationException: $message${code != null ? ' (Code: $code)' : ''}';
}

class RequiredFieldException extends ValidationException {
  const RequiredFieldException(String field)
      : super('$field is required', code: 'REQUIRED_FIELD');
}

class InvalidEmailException extends ValidationException {
  const InvalidEmailException([String message = 'Invalid email format'])
      : super(message, code: 'INVALID_EMAIL');
}

class InvalidPasswordException extends ValidationException {
  const InvalidPasswordException([String message = 'Invalid password format'])
      : super(message, code: 'INVALID_PASSWORD');
}

class PasswordMismatchException extends ValidationException {
  const PasswordMismatchException([String message = 'Passwords do not match'])
      : super(message, code: 'PASSWORD_MISMATCH');
}

class InvalidPhoneException extends ValidationException {
  const InvalidPhoneException([String message = 'Invalid phone number format'])
      : super(message, code: 'INVALID_PHONE');
}

class InvalidUsernameException extends ValidationException {
  const InvalidUsernameException([String message = 'Invalid username format'])
      : super(message, code: 'INVALID_USERNAME');
}

/// Storage related exceptions
class StorageException extends AppException {
  const StorageException(super.message, {super.code, super.details});

  @override
  String toString() => 'StorageException: $message${code != null ? ' (Code: $code)' : ''}';
}

class StorageNotInitializedException extends StorageException {
  const StorageNotInitializedException([String message = 'Storage not initialized'])
      : super(message, code: 'STORAGE_NOT_INITIALIZED');
}

class StorageReadException extends StorageException {
  const StorageReadException([String message = 'Failed to read from storage'])
      : super(message, code: 'STORAGE_READ_ERROR');
}

class StorageWriteException extends StorageException {
  const StorageWriteException([String message = 'Failed to write to storage'])
      : super(message, code: 'STORAGE_WRITE_ERROR');
}

class StorageFullException extends StorageException {
  const StorageFullException([String message = 'Storage is full'])
      : super(message, code: 'STORAGE_FULL');
}

class StoragePermissionException extends StorageException {
  const StoragePermissionException([String message = 'Storage permission denied'])
      : super(message, code: 'STORAGE_PERMISSION_DENIED');
}

/// File related exceptions
class FileException extends AppException {
  const FileException(super.message, {super.code, super.details});

  @override
  String toString() => 'FileException: $message${code != null ? ' (Code: $code)' : ''}';
}

class FileNotFoundException extends FileException {
  const FileNotFoundException([String message = 'File not found'])
      : super(message, code: 'FILE_NOT_FOUND');
}

class FileAccessException extends FileException {
  const FileAccessException([String message = 'File access denied'])
      : super(message, code: 'FILE_ACCESS_DENIED');
}

class FileSizeException extends FileException {
  const FileSizeException([String message = 'File size exceeds limit'])
      : super(message, code: 'FILE_SIZE_EXCEEDED');
}

class UnsupportedFileFormatException extends FileException {
  const UnsupportedFileFormatException([String message = 'Unsupported file format'])
      : super(message, code: 'UNSUPPORTED_FILE_FORMAT');
}

class FileCorruptedException extends FileException {
  const FileCorruptedException([String message = 'File is corrupted'])
      : super(message, code: 'FILE_CORRUPTED');
}

/// Media related exceptions
class MediaException extends AppException {
  const MediaException(super.message, {super.code, super.details});

  @override
  String toString() => 'MediaException: $message${code != null ? ' (Code: $code)' : ''}';
}

class VideoLoadException extends MediaException {
  const VideoLoadException([String message = 'Failed to load video'])
      : super(message, code: 'VIDEO_LOAD_ERROR');
}

class AudioLoadException extends MediaException {
  const AudioLoadException([String message = 'Failed to load audio'])
      : super(message, code: 'AUDIO_LOAD_ERROR');
}

class MediaPlaybackException extends MediaException {
  const MediaPlaybackException([String message = 'Media playback error'])
      : super(message, code: 'MEDIA_PLAYBACK_ERROR');
}

class MediaStreamException extends MediaException {
  const MediaStreamException([String message = 'Media streaming error'])
      : super(message, code: 'MEDIA_STREAM_ERROR');
}

/// Course related exceptions
class CourseException extends AppException {
  const CourseException(super.message, {super.code, super.details});

  @override
  String toString() => 'CourseException: $message${code != null ? ' (Code: $code)' : ''}';
}

class CourseNotFoundException extends CourseException {
  const CourseNotFoundException([String message = 'Course not found'])
      : super(message, code: 'COURSE_NOT_FOUND');
}

class CourseNotEnrolledException extends CourseException {
  const CourseNotEnrolledException([String message = 'Not enrolled in course'])
      : super(message, code: 'COURSE_NOT_ENROLLED');
}

class CourseAlreadyEnrolledException extends CourseException {
  const CourseAlreadyEnrolledException([String message = 'Already enrolled in course'])
      : super(message, code: 'COURSE_ALREADY_ENROLLED');
}

class CourseAccessDeniedException extends CourseException {
  const CourseAccessDeniedException([String message = 'Course access denied'])
      : super(message, code: 'COURSE_ACCESS_DENIED');
}

class CourseExpiredException extends CourseException {
  const CourseExpiredException([String message = 'Course has expired'])
      : super(message, code: 'COURSE_EXPIRED');
}

class LessonNotFoundException extends CourseException {
  const LessonNotFoundException([String message = 'Lesson not found'])
      : super(message, code: 'LESSON_NOT_FOUND');
}

class LessonNotAvailableException extends CourseException {
  const LessonNotAvailableException([String message = 'Lesson not available'])
      : super(message, code: 'LESSON_NOT_AVAILABLE');
}

class QuizNotFoundException extends CourseException {
  const QuizNotFoundException([String message = 'Quiz not found'])
      : super(message, code: 'QUIZ_NOT_FOUND');
}

class QuizAlreadyCompletedException extends CourseException {
  const QuizAlreadyCompletedException([String message = 'Quiz already completed'])
      : super(message, code: 'QUIZ_ALREADY_COMPLETED');
}

class QuizAttemptsExceededException extends CourseException {
  const QuizAttemptsExceededException([String message = 'Quiz attempts exceeded'])
      : super(message, code: 'QUIZ_ATTEMPTS_EXCEEDED');
}

class AssignmentNotFoundException extends CourseException {
  const AssignmentNotFoundException([String message = 'Assignment not found'])
      : super(message, code: 'ASSIGNMENT_NOT_FOUND');
}

class AssignmentDeadlinePassedException extends CourseException {
  const AssignmentDeadlinePassedException([String message = 'Assignment deadline has passed'])
      : super(message, code: 'ASSIGNMENT_DEADLINE_PASSED');
}

/// Download related exceptions
class DownloadException extends AppException {
  const DownloadException(super.message, {super.code, super.details});

  @override
  String toString() => 'DownloadException: $message${code != null ? ' (Code: $code)' : ''}';
}

class DownloadFailedException extends DownloadException {
  const DownloadFailedException([String message = 'Download failed'])
      : super(message, code: 'DOWNLOAD_FAILED');
}

class DownloadCancelledException extends DownloadException {
  const DownloadCancelledException([String message = 'Download cancelled'])
      : super(message, code: 'DOWNLOAD_CANCELLED');
}

class InsufficientStorageException extends DownloadException {
  const InsufficientStorageException([String message = 'Insufficient storage space'])
      : super(message, code: 'INSUFFICIENT_STORAGE');
}

/// Sync related exceptions
class SyncException extends AppException {
  const SyncException(super.message, {super.code, super.details});

  @override
  String toString() => 'SyncException: $message${code != null ? ' (Code: $code)' : ''}';
}

class SyncFailedException extends SyncException {
  const SyncFailedException([String message = 'Sync failed'])
      : super(message, code: 'SYNC_FAILED');
}

class SyncConflictException extends SyncException {
  const SyncConflictException([String message = 'Sync conflict detected'])
      : super(message, code: 'SYNC_CONFLICT');
}

/// Permission related exceptions
class PermissionException extends AppException {
  const PermissionException(super.message, {super.code, super.details});

  @override
  String toString() => 'PermissionException: $message${code != null ? ' (Code: $code)' : ''}';
}

class CameraPermissionException extends PermissionException {
  const CameraPermissionException([String message = 'Camera permission denied'])
      : super(message, code: 'CAMERA_PERMISSION_DENIED');
}

class MicrophonePermissionException extends PermissionException {
  const MicrophonePermissionException([String message = 'Microphone permission denied'])
      : super(message, code: 'MICROPHONE_PERMISSION_DENIED');
}

class LocationPermissionException extends PermissionException {
  const LocationPermissionException([String message = 'Location permission denied'])
      : super(message, code: 'LOCATION_PERMISSION_DENIED');
}

class NotificationPermissionException extends PermissionException {
  const NotificationPermissionException([String message = 'Notification permission denied'])
      : super(message, code: 'NOTIFICATION_PERMISSION_DENIED');
}

/// Platform related exceptions
class PlatformException extends AppException {
  const PlatformException(super.message, {super.code, super.details});

  @override
  String toString() => 'PlatformException: $message${code != null ? ' (Code: $code)' : ''}';
}

class UnsupportedPlatformException extends PlatformException {
  const UnsupportedPlatformException([String message = 'Platform not supported'])
      : super(message, code: 'UNSUPPORTED_PLATFORM');
}

class PlatformFeatureNotAvailableException extends PlatformException {
  const PlatformFeatureNotAvailableException([String message = 'Platform feature not available'])
      : super(message, code: 'PLATFORM_FEATURE_NOT_AVAILABLE');
}

/// Cache related exceptions
class CacheException extends AppException {
  const CacheException(super.message, {super.code, super.details});

  @override
  String toString() => 'CacheException: $message${code != null ? ' (Code: $code)' : ''}';
}

class CacheNotFoundException extends CacheException {
  const CacheNotFoundException([String message = 'Cache not found'])
      : super(message, code: 'CACHE_NOT_FOUND');
}

class CacheExpiredException extends CacheException {
  const CacheExpiredException([String message = 'Cache has expired'])
      : super(message, code: 'CACHE_EXPIRED');
}

class CacheCorruptedException extends CacheException {
  const CacheCorruptedException([String message = 'Cache is corrupted'])
      : super(message, code: 'CACHE_CORRUPTED');
}

/// Generic exceptions
class UnknownException extends AppException {
  const UnknownException([String message = 'An unknown error occurred'])
      : super(message, code: 'UNKNOWN_ERROR');
}

class NotImplementedException extends AppException {
  const NotImplementedException([String message = 'Feature not implemented'])
      : super(message, code: 'NOT_IMPLEMENTED');
}

class ConfigurationException extends AppException {
  const ConfigurationException(super.message, {super.code, super.details});

  @override
  String toString() => 'ConfigurationException: $message${code != null ? ' (Code: $code)' : ''}';
}

class DependencyException extends AppException {
  const DependencyException(super.message, {super.code, super.details});

  @override
  String toString() => 'DependencyException: $message${code != null ? ' (Code: $code)' : ''}';
}