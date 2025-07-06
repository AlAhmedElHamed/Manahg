import 'package:equatable/equatable.dart';

/// Base failure class for all failures in the application
abstract class Failure extends Equatable {
  final String message;
  final String? code;
  final dynamic details;

  const Failure(this.message, {this.code, this.details});

  @override
  List<Object?> get props => [message, code, details];

  @override
  String toString() => 'Failure: $message${code != null ? ' (Code: $code)' : ''}';
}

/// Network related failures
class NetworkFailure extends Failure {
  const NetworkFailure(super.message, {super.code, super.details});

  @override
  String toString() => 'NetworkFailure: $message${code != null ? ' (Code: $code)' : ''}';
}

class ConnectionFailure extends NetworkFailure {
  const ConnectionFailure([String message = 'No internet connection'])
      : super(message, code: 'CONNECTION_ERROR');
}

class TimeoutFailure extends NetworkFailure {
  const TimeoutFailure([String message = 'Request timeout'])
      : super(message, code: 'TIMEOUT_ERROR');
}

class ServerFailure extends NetworkFailure {
  final int? statusCode;

  const ServerFailure(super.message, {this.statusCode, super.code, super.details});

  @override
  List<Object?> get props => [message, code, details, statusCode];

  @override
  String toString() => 'ServerFailure: $message${statusCode != null ? ' (Status: $statusCode)' : ''}${code != null ? ' (Code: $code)' : ''}';
}

class BadRequestFailure extends ServerFailure {
  const BadRequestFailure([String message = 'Bad request'])
      : super(message, statusCode: 400, code: 'BAD_REQUEST');
}

class UnauthorizedFailure extends ServerFailure {
  const UnauthorizedFailure([String message = 'Unauthorized access'])
      : super(message, statusCode: 401, code: 'UNAUTHORIZED');
}

class ForbiddenFailure extends ServerFailure {
  const ForbiddenFailure([String message = 'Access forbidden'])
      : super(message, statusCode: 403, code: 'FORBIDDEN');
}

class NotFoundFailure extends ServerFailure {
  const NotFoundFailure([String message = 'Resource not found'])
      : super(message, statusCode: 404, code: 'NOT_FOUND');
}

class ConflictFailure extends ServerFailure {
  const ConflictFailure([String message = 'Resource conflict'])
      : super(message, statusCode: 409, code: 'CONFLICT');
}

class UnprocessableEntityFailure extends ServerFailure {
  const UnprocessableEntityFailure([String message = 'Unprocessable entity'])
      : super(message, statusCode: 422, code: 'UNPROCESSABLE_ENTITY');
}

class TooManyRequestsFailure extends ServerFailure {
  const TooManyRequestsFailure([String message = 'Too many requests'])
      : super(message, statusCode: 429, code: 'TOO_MANY_REQUESTS');
}

class InternalServerFailure extends ServerFailure {
  const InternalServerFailure([String message = 'Internal server error'])
      : super(message, statusCode: 500, code: 'INTERNAL_SERVER_ERROR');
}

class ServiceUnavailableFailure extends ServerFailure {
  const ServiceUnavailableFailure([String message = 'Service unavailable'])
      : super(message, statusCode: 503, code: 'SERVICE_UNAVAILABLE');
}

/// Authentication related failures
class AuthFailure extends Failure {
  const AuthFailure(super.message, {super.code, super.details});

  @override
  String toString() => 'AuthFailure: $message${code != null ? ' (Code: $code)' : ''}';
}

class InvalidCredentialsFailure extends AuthFailure {
  const InvalidCredentialsFailure([String message = 'Invalid credentials'])
      : super(message, code: 'INVALID_CREDENTIALS');
}

class TokenExpiredFailure extends AuthFailure {
  const TokenExpiredFailure([String message = 'Token has expired'])
      : super(message, code: 'TOKEN_EXPIRED');
}

class InvalidTokenFailure extends AuthFailure {
  const InvalidTokenFailure([String message = 'Invalid token'])
      : super(message, code: 'INVALID_TOKEN');
}

class AccountNotVerifiedFailure extends AuthFailure {
  const AccountNotVerifiedFailure([String message = 'Account not verified'])
      : super(message, code: 'ACCOUNT_NOT_VERIFIED');
}

class AccountLockedFailure extends AuthFailure {
  const AccountLockedFailure([String message = 'Account is locked'])
      : super(message, code: 'ACCOUNT_LOCKED');
}

class AccountDisabledFailure extends AuthFailure {
  const AccountDisabledFailure([String message = 'Account is disabled'])
      : super(message, code: 'ACCOUNT_DISABLED');
}

class BiometricFailure extends AuthFailure {
  const BiometricFailure(super.message, {super.code, super.details});
}

class BiometricNotAvailableFailure extends BiometricFailure {
  const BiometricNotAvailableFailure([String message = 'Biometric authentication not available'])
      : super(message, code: 'BIOMETRIC_NOT_AVAILABLE');
}

class BiometricNotEnrolledFailure extends BiometricFailure {
  const BiometricNotEnrolledFailure([String message = 'No biometric credentials enrolled'])
      : super(message, code: 'BIOMETRIC_NOT_ENROLLED');
}

class BiometricAuthFailedFailure extends BiometricFailure {
  const BiometricAuthFailedFailure([String message = 'Biometric authentication failed'])
      : super(message, code: 'BIOMETRIC_AUTH_FAILED');
}

/// Validation related failures
class ValidationFailure extends Failure {
  final Map<String, List<String>>? fieldErrors;

  const ValidationFailure(super.message, {this.fieldErrors, super.code, super.details});

  @override
  List<Object?> get props => [message, code, details, fieldErrors];

  @override
  String toString() => 'ValidationFailure: $message${code != null ? ' (Code: $code)' : ''}';
}

class RequiredFieldFailure extends ValidationFailure {
  const RequiredFieldFailure(String field)
      : super('$field is required', code: 'REQUIRED_FIELD');
}

class InvalidEmailFailure extends ValidationFailure {
  const InvalidEmailFailure([String message = 'Invalid email format'])
      : super(message, code: 'INVALID_EMAIL');
}

class InvalidPasswordFailure extends ValidationFailure {
  const InvalidPasswordFailure([String message = 'Invalid password format'])
      : super(message, code: 'INVALID_PASSWORD');
}

class PasswordMismatchFailure extends ValidationFailure {
  const PasswordMismatchFailure([String message = 'Passwords do not match'])
      : super(message, code: 'PASSWORD_MISMATCH');
}

class InvalidPhoneFailure extends ValidationFailure {
  const InvalidPhoneFailure([String message = 'Invalid phone number format'])
      : super(message, code: 'INVALID_PHONE');
}

class InvalidUsernameFailure extends ValidationFailure {
  const InvalidUsernameFailure([String message = 'Invalid username format'])
      : super(message, code: 'INVALID_USERNAME');
}

/// Storage related failures
class StorageFailure extends Failure {
  const StorageFailure(super.message, {super.code, super.details});

  @override
  String toString() => 'StorageFailure: $message${code != null ? ' (Code: $code)' : ''}';
}

class StorageNotInitializedFailure extends StorageFailure {
  const StorageNotInitializedFailure([String message = 'Storage not initialized'])
      : super(message, code: 'STORAGE_NOT_INITIALIZED');
}

class StorageReadFailure extends StorageFailure {
  const StorageReadFailure([String message = 'Failed to read from storage'])
      : super(message, code: 'STORAGE_READ_ERROR');
}

class StorageWriteFailure extends StorageFailure {
  const StorageWriteFailure([String message = 'Failed to write to storage'])
      : super(message, code: 'STORAGE_WRITE_ERROR');
}

class StorageFullFailure extends StorageFailure {
  const StorageFullFailure([String message = 'Storage is full'])
      : super(message, code: 'STORAGE_FULL');
}

class StoragePermissionFailure extends StorageFailure {
  const StoragePermissionFailure([String message = 'Storage permission denied'])
      : super(message, code: 'STORAGE_PERMISSION_DENIED');
}

/// File related failures
class FileFailure extends Failure {
  const FileFailure(super.message, {super.code, super.details});

  @override
  String toString() => 'FileFailure: $message${code != null ? ' (Code: $code)' : ''}';
}

class FileNotFoundFailure extends FileFailure {
  const FileNotFoundFailure([String message = 'File not found'])
      : super(message, code: 'FILE_NOT_FOUND');
}

class FileAccessFailure extends FileFailure {
  const FileAccessFailure([String message = 'File access denied'])
      : super(message, code: 'FILE_ACCESS_DENIED');
}

class FileSizeFailure extends FileFailure {
  const FileSizeFailure([String message = 'File size exceeds limit'])
      : super(message, code: 'FILE_SIZE_EXCEEDED');
}

class UnsupportedFileFormatFailure extends FileFailure {
  const UnsupportedFileFormatFailure([String message = 'Unsupported file format'])
      : super(message, code: 'UNSUPPORTED_FILE_FORMAT');
}

class FileCorruptedFailure extends FileFailure {
  const FileCorruptedFailure([String message = 'File is corrupted'])
      : super(message, code: 'FILE_CORRUPTED');
}

/// Media related failures
class MediaFailure extends Failure {
  const MediaFailure(super.message, {super.code, super.details});

  @override
  String toString() => 'MediaFailure: $message${code != null ? ' (Code: $code)' : ''}';
}

class VideoLoadFailure extends MediaFailure {
  const VideoLoadFailure([String message = 'Failed to load video'])
      : super(message, code: 'VIDEO_LOAD_ERROR');
}

class AudioLoadFailure extends MediaFailure {
  const AudioLoadFailure([String message = 'Failed to load audio'])
      : super(message, code: 'AUDIO_LOAD_ERROR');
}

class MediaPlaybackFailure extends MediaFailure {
  const MediaPlaybackFailure([String message = 'Media playback error'])
      : super(message, code: 'MEDIA_PLAYBACK_ERROR');
}

class MediaStreamFailure extends MediaFailure {
  const MediaStreamFailure([String message = 'Media streaming error'])
      : super(message, code: 'MEDIA_STREAM_ERROR');
}

/// Course related failures
class CourseFailure extends Failure {
  const CourseFailure(super.message, {super.code, super.details});

  @override
  String toString() => 'CourseFailure: $message${code != null ? ' (Code: $code)' : ''}';
}

class CourseNotFoundFailure extends CourseFailure {
  const CourseNotFoundFailure([String message = 'Course not found'])
      : super(message, code: 'COURSE_NOT_FOUND');
}

class CourseNotEnrolledFailure extends CourseFailure {
  const CourseNotEnrolledFailure([String message = 'Not enrolled in course'])
      : super(message, code: 'COURSE_NOT_ENROLLED');
}

class CourseAlreadyEnrolledFailure extends CourseFailure {
  const CourseAlreadyEnrolledFailure([String message = 'Already enrolled in course'])
      : super(message, code: 'COURSE_ALREADY_ENROLLED');
}

class CourseAccessDeniedFailure extends CourseFailure {
  const CourseAccessDeniedFailure([String message = 'Course access denied'])
      : super(message, code: 'COURSE_ACCESS_DENIED');
}

class CourseExpiredFailure extends CourseFailure {
  const CourseExpiredFailure([String message = 'Course has expired'])
      : super(message, code: 'COURSE_EXPIRED');
}

class LessonNotFoundFailure extends CourseFailure {
  const LessonNotFoundFailure([String message = 'Lesson not found'])
      : super(message, code: 'LESSON_NOT_FOUND');
}

class LessonNotAvailableFailure extends CourseFailure {
  const LessonNotAvailableFailure([String message = 'Lesson not available'])
      : super(message, code: 'LESSON_NOT_AVAILABLE');
}

class QuizNotFoundFailure extends CourseFailure {
  const QuizNotFoundFailure([String message = 'Quiz not found'])
      : super(message, code: 'QUIZ_NOT_FOUND');
}

class QuizAlreadyCompletedFailure extends CourseFailure {
  const QuizAlreadyCompletedFailure([String message = 'Quiz already completed'])
      : super(message, code: 'QUIZ_ALREADY_COMPLETED');
}

class QuizAttemptsExceededFailure extends CourseFailure {
  const QuizAttemptsExceededFailure([String message = 'Quiz attempts exceeded'])
      : super(message, code: 'QUIZ_ATTEMPTS_EXCEEDED');
}

class AssignmentNotFoundFailure extends CourseFailure {
  const AssignmentNotFoundFailure([String message = 'Assignment not found'])
      : super(message, code: 'ASSIGNMENT_NOT_FOUND');
}

class AssignmentDeadlinePassedFailure extends CourseFailure {
  const AssignmentDeadlinePassedFailure([String message = 'Assignment deadline has passed'])
      : super(message, code: 'ASSIGNMENT_DEADLINE_PASSED');
}

/// Download related failures
class DownloadFailure extends Failure {
  const DownloadFailure(super.message, {super.code, super.details});

  @override
  String toString() => 'DownloadFailure: $message${code != null ? ' (Code: $code)' : ''}';
}

class DownloadFailedFailure extends DownloadFailure {
  const DownloadFailedFailure([String message = 'Download failed'])
      : super(message, code: 'DOWNLOAD_FAILED');
}

class DownloadCancelledFailure extends DownloadFailure {
  const DownloadCancelledFailure([String message = 'Download cancelled'])
      : super(message, code: 'DOWNLOAD_CANCELLED');
}

class InsufficientStorageFailure extends DownloadFailure {
  const InsufficientStorageFailure([String message = 'Insufficient storage space'])
      : super(message, code: 'INSUFFICIENT_STORAGE');
}

/// Sync related failures
class SyncFailure extends Failure {
  const SyncFailure(super.message, {super.code, super.details});

  @override
  String toString() => 'SyncFailure: $message${code != null ? ' (Code: $code)' : ''}';
}

class SyncFailedFailure extends SyncFailure {
  const SyncFailedFailure([String message = 'Sync failed'])
      : super(message, code: 'SYNC_FAILED');
}

class SyncConflictFailure extends SyncFailure {
  const SyncConflictFailure([String message = 'Sync conflict detected'])
      : super(message, code: 'SYNC_CONFLICT');
}

/// Permission related failures
class PermissionFailure extends Failure {
  const PermissionFailure(super.message, {super.code, super.details});

  @override
  String toString() => 'PermissionFailure: $message${code != null ? ' (Code: $code)' : ''}';
}

class CameraPermissionFailure extends PermissionFailure {
  const CameraPermissionFailure([String message = 'Camera permission denied'])
      : super(message, code: 'CAMERA_PERMISSION_DENIED');
}

class MicrophonePermissionFailure extends PermissionFailure {
  const MicrophonePermissionFailure([String message = 'Microphone permission denied'])
      : super(message, code: 'MICROPHONE_PERMISSION_DENIED');
}

class LocationPermissionFailure extends PermissionFailure {
  const LocationPermissionFailure([String message = 'Location permission denied'])
      : super(message, code: 'LOCATION_PERMISSION_DENIED');
}

class NotificationPermissionFailure extends PermissionFailure {
  const NotificationPermissionFailure([String message = 'Notification permission denied'])
      : super(message, code: 'NOTIFICATION_PERMISSION_DENIED');
}

/// Platform related failures
class PlatformFailure extends Failure {
  const PlatformFailure(super.message, {super.code, super.details});

  @override
  String toString() => 'PlatformFailure: $message${code != null ? ' (Code: $code)' : ''}';
}

class UnsupportedPlatformFailure extends PlatformFailure {
  const UnsupportedPlatformFailure([String message = 'Platform not supported'])
      : super(message, code: 'UNSUPPORTED_PLATFORM');
}

class PlatformFeatureNotAvailableFailure extends PlatformFailure {
  const PlatformFeatureNotAvailableFailure([String message = 'Platform feature not available'])
      : super(message, code: 'PLATFORM_FEATURE_NOT_AVAILABLE');
}

/// Cache related failures
class CacheFailure extends Failure {
  const CacheFailure(super.message, {super.code, super.details});

  @override
  String toString() => 'CacheFailure: $message${code != null ? ' (Code: $code)' : ''}';
}

class CacheNotFoundFailure extends CacheFailure {
  const CacheNotFoundFailure([String message = 'Cache not found'])
      : super(message, code: 'CACHE_NOT_FOUND');
}

class CacheExpiredFailure extends CacheFailure {
  const CacheExpiredFailure([String message = 'Cache has expired'])
      : super(message, code: 'CACHE_EXPIRED');
}

class CacheCorruptedFailure extends CacheFailure {
  const CacheCorruptedFailure([String message = 'Cache is corrupted'])
      : super(message, code: 'CACHE_CORRUPTED');
}

/// Generic failures
class UnknownFailure extends Failure {
  const UnknownFailure([String message = 'An unknown error occurred'])
      : super(message, code: 'UNKNOWN_ERROR');
}

class NotImplementedFailure extends Failure {
  const NotImplementedFailure([String message = 'Feature not implemented'])
      : super(message, code: 'NOT_IMPLEMENTED');
}

class ConfigurationFailure extends Failure {
  const ConfigurationFailure(super.message, {super.code, super.details});

  @override
  String toString() => 'ConfigurationFailure: $message${code != null ? ' (Code: $code)' : ''}';
}

class DependencyFailure extends Failure {
  const DependencyFailure(super.message, {super.code, super.details});

  @override
  String toString() => 'DependencyFailure: $message${code != null ? ' (Code: $code)' : ''}';
}