import 'dart:io';
import 'package:dio/dio.dart';
import 'package:flutter/services.dart';
import 'package:hive/hive.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:local_auth/local_auth.dart';

import 'exceptions.dart';
import 'failures.dart';
import '../utils/logger.dart';
import '../../config/app_config.dart';

/// Error handler utility class for converting exceptions to failures
class ErrorHandler {
  static final AppLogger _logger = AppLogger.withName('ErrorHandler');

  /// Convert any exception to a failure
  static Failure handleException(dynamic exception, [StackTrace? stackTrace]) {
    _logger.error('Handling exception: ${exception.runtimeType}', exception, stackTrace);

    // Handle custom app exceptions
    if (exception is AppException) {
      return _handleAppException(exception);
    }

    // Handle Dio exceptions (HTTP errors)
    if (exception is DioException) {
      return _handleDioException(exception);
    }

    // Handle Firebase Auth exceptions
    if (exception is FirebaseAuthException) {
      return _handleFirebaseAuthException(exception);
    }

    // Handle platform exceptions
    if (exception is PlatformException) {
      return _handlePlatformException(exception);
    }

    // Handle socket exceptions
    if (exception is SocketException) {
      return _handleSocketException(exception);
    }

    // Handle Hive exceptions
    if (exception is HiveError) {
      return _handleHiveException(exception);
    }

    // Handle file system exceptions
    if (exception is FileSystemException) {
      return _handleFileSystemException(exception);
    }

    // Handle format exceptions
    if (exception is FormatException) {
      return _handleFormatException(exception);
    }

    // Handle timeout exceptions
    if (exception is TimeoutException) {
      return const TimeoutFailure();
    }

    // Handle argument errors
    if (exception is ArgumentError) {
      return ValidationFailure(exception.message ?? 'Invalid argument');
    }

    // Handle state errors
    if (exception is StateError) {
      return ConfigurationFailure(exception.message);
    }

    // Handle unsupported errors
    if (exception is UnsupportedError) {
      return const NotImplementedFailure();
    }

    // Handle generic exceptions
    if (exception is Exception) {
      return UnknownFailure(exception.toString());
    }

    // Handle any other error
    return UnknownFailure(exception?.toString() ?? 'Unknown error occurred');
  }

  /// Handle custom app exceptions
  static Failure _handleAppException(AppException exception) {
    switch (exception.runtimeType) {
      // Network exceptions
      case ConnectionException:
        return const ConnectionFailure();
      case TimeoutException:
        return const TimeoutFailure();
      case ServerException:
        final serverException = exception as ServerException;
        return ServerFailure(
          serverException.message,
          statusCode: serverException.statusCode,
          code: serverException.code,
          details: serverException.details,
        );
      case BadRequestException:
        return const BadRequestFailure();
      case UnauthorizedException:
        return const UnauthorizedFailure();
      case ForbiddenException:
        return const ForbiddenFailure();
      case NotFoundException:
        return const NotFoundFailure();
      case ConflictException:
        return const ConflictFailure();
      case UnprocessableEntityException:
        return const UnprocessableEntityFailure();
      case TooManyRequestsException:
        return const TooManyRequestsFailure();
      case InternalServerException:
        return const InternalServerFailure();
      case ServiceUnavailableException:
        return const ServiceUnavailableFailure();

      // Auth exceptions
      case InvalidCredentialsException:
        return const InvalidCredentialsFailure();
      case TokenExpiredException:
        return const TokenExpiredFailure();
      case InvalidTokenException:
        return const InvalidTokenFailure();
      case AccountNotVerifiedException:
        return const AccountNotVerifiedFailure();
      case AccountLockedException:
        return const AccountLockedFailure();
      case AccountDisabledException:
        return const AccountDisabledFailure();
      case BiometricNotAvailableException:
        return const BiometricNotAvailableFailure();
      case BiometricNotEnrolledException:
        return const BiometricNotEnrolledFailure();
      case BiometricAuthFailedException:
        return const BiometricAuthFailedFailure();

      // Validation exceptions
      case ValidationException:
        final validationException = exception as ValidationException;
        return ValidationFailure(
          validationException.message,
          fieldErrors: validationException.fieldErrors,
          code: validationException.code,
          details: validationException.details,
        );
      case RequiredFieldException:
        return RequiredFieldFailure(exception.message.replaceAll(' is required', ''));
      case InvalidEmailException:
        return const InvalidEmailFailure();
      case InvalidPasswordException:
        return const InvalidPasswordFailure();
      case PasswordMismatchException:
        return const PasswordMismatchFailure();
      case InvalidPhoneException:
        return const InvalidPhoneFailure();
      case InvalidUsernameException:
        return const InvalidUsernameFailure();

      // Storage exceptions
      case StorageNotInitializedException:
        return const StorageNotInitializedFailure();
      case StorageReadException:
        return const StorageReadFailure();
      case StorageWriteException:
        return const StorageWriteFailure();
      case StorageFullException:
        return const StorageFullFailure();
      case StoragePermissionException:
        return const StoragePermissionFailure();

      // File exceptions
      case FileNotFoundException:
        return const FileNotFoundFailure();
      case FileAccessException:
        return const FileAccessFailure();
      case FileSizeException:
        return const FileSizeFailure();
      case UnsupportedFileFormatException:
        return const UnsupportedFileFormatFailure();
      case FileCorruptedException:
        return const FileCorruptedFailure();

      // Media exceptions
      case VideoLoadException:
        return const VideoLoadFailure();
      case AudioLoadException:
        return const AudioLoadFailure();
      case MediaPlaybackException:
        return const MediaPlaybackFailure();
      case MediaStreamException:
        return const MediaStreamFailure();

      // Course exceptions
      case CourseNotFoundException:
        return const CourseNotFoundFailure();
      case CourseNotEnrolledException:
        return const CourseNotEnrolledFailure();
      case CourseAlreadyEnrolledException:
        return const CourseAlreadyEnrolledFailure();
      case CourseAccessDeniedException:
        return const CourseAccessDeniedFailure();
      case CourseExpiredException:
        return const CourseExpiredFailure();
      case LessonNotFoundException:
        return const LessonNotFoundFailure();
      case LessonNotAvailableException:
        return const LessonNotAvailableFailure();
      case QuizNotFoundException:
        return const QuizNotFoundFailure();
      case QuizAlreadyCompletedException:
        return const QuizAlreadyCompletedFailure();
      case QuizAttemptsExceededException:
        return const QuizAttemptsExceededFailure();
      case AssignmentNotFoundException:
        return const AssignmentNotFoundFailure();
      case AssignmentDeadlinePassedException:
        return const AssignmentDeadlinePassedFailure();

      // Download exceptions
      case DownloadFailedException:
        return const DownloadFailedFailure();
      case DownloadCancelledException:
        return const DownloadCancelledFailure();
      case InsufficientStorageException:
        return const InsufficientStorageFailure();

      // Sync exceptions
      case SyncFailedException:
        return const SyncFailedFailure();
      case SyncConflictException:
        return const SyncConflictFailure();

      // Permission exceptions
      case CameraPermissionException:
        return const CameraPermissionFailure();
      case MicrophonePermissionException:
        return const MicrophonePermissionFailure();
      case LocationPermissionException:
        return const LocationPermissionFailure();
      case NotificationPermissionException:
        return const NotificationPermissionFailure();

      // Platform exceptions
      case UnsupportedPlatformException:
        return const UnsupportedPlatformFailure();
      case PlatformFeatureNotAvailableException:
        return const PlatformFeatureNotAvailableFailure();

      // Cache exceptions
      case CacheNotFoundException:
        return const CacheNotFoundFailure();
      case CacheExpiredException:
        return const CacheExpiredFailure();
      case CacheCorruptedException:
        return const CacheCorruptedFailure();

      // Generic exceptions
      case UnknownException:
        return const UnknownFailure();
      case NotImplementedException:
        return const NotImplementedFailure();
      case ConfigurationException:
        return ConfigurationFailure(exception.message, code: exception.code, details: exception.details);
      case DependencyException:
        return DependencyFailure(exception.message, code: exception.code, details: exception.details);

      default:
        return NetworkFailure(exception.message, code: exception.code, details: exception.details);
    }
  }

  /// Handle Dio exceptions
  static Failure _handleDioException(DioException exception) {
    switch (exception.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
        return const TimeoutFailure();
      
      case DioExceptionType.connectionError:
        if (exception.error is SocketException) {
          return const ConnectionFailure();
        }
        return NetworkFailure(exception.message ?? 'Connection error');
      
      case DioExceptionType.badResponse:
        final statusCode = exception.response?.statusCode;
        final message = _extractErrorMessage(exception.response?.data) ?? 
                       exception.message ?? 
                       'Server error';
        
        switch (statusCode) {
          case 400:
            return BadRequestFailure(message);
          case 401:
            return UnauthorizedFailure(message);
          case 403:
            return ForbiddenFailure(message);
          case 404:
            return NotFoundFailure(message);
          case 409:
            return ConflictFailure(message);
          case 422:
            return UnprocessableEntityFailure(message);
          case 429:
            return TooManyRequestsFailure(message);
          case 500:
            return InternalServerFailure(message);
          case 503:
            return ServiceUnavailableFailure(message);
          default:
            return ServerFailure(message, statusCode: statusCode);
        }
      
      case DioExceptionType.cancel:
        return const NetworkFailure('Request cancelled');
      
      case DioExceptionType.badCertificate:
        return const NetworkFailure('SSL certificate error');
      
      case DioExceptionType.unknown:
      default:
        if (exception.error is SocketException) {
          return const ConnectionFailure();
        }
        return NetworkFailure(exception.message ?? 'Unknown network error');
    }
  }

  /// Handle Firebase Auth exceptions
  static Failure _handleFirebaseAuthException(FirebaseAuthException exception) {
    switch (exception.code) {
      case 'user-not-found':
      case 'wrong-password':
      case 'invalid-credential':
        return const InvalidCredentialsFailure();
      
      case 'user-disabled':
        return const AccountDisabledFailure();
      
      case 'too-many-requests':
        return const AccountLockedFailure('Too many failed attempts. Account temporarily locked.');
      
      case 'email-already-in-use':
        return const ConflictFailure('Email already in use');
      
      case 'weak-password':
        return const InvalidPasswordFailure('Password is too weak');
      
      case 'invalid-email':
        return const InvalidEmailFailure();
      
      case 'operation-not-allowed':
        return const ForbiddenFailure('Operation not allowed');
      
      case 'requires-recent-login':
        return const AuthFailure('Please login again to continue');
      
      case 'network-request-failed':
        return const ConnectionFailure();
      
      default:
        return AuthFailure(exception.message ?? 'Authentication error');
    }
  }

  /// Handle platform exceptions
  static Failure _handlePlatformException(PlatformException exception) {
    switch (exception.code) {
      case 'NotAvailable':
      case 'NotEnrolled':
        if (exception.message?.contains('biometric') == true ||
            exception.message?.contains('fingerprint') == true ||
            exception.message?.contains('face') == true) {
          return exception.code == 'NotAvailable'
              ? const BiometricNotAvailableFailure()
              : const BiometricNotEnrolledFailure();
        }
        return PlatformFeatureNotAvailableFailure(exception.message ?? 'Feature not available');
      
      case 'LockedOut':
      case 'PermanentlyLockedOut':
        return const BiometricAuthFailedFailure('Biometric authentication locked');
      
      case 'UserCancel':
      case 'UserFallback':
        return const BiometricAuthFailedFailure('Biometric authentication cancelled');
      
      case 'BiometricError':
        return BiometricAuthFailedFailure(exception.message ?? 'Biometric authentication failed');
      
      case 'permission_denied':
        return PermissionFailure(exception.message ?? 'Permission denied');
      
      case 'camera_access_denied':
        return const CameraPermissionFailure();
      
      case 'microphone_access_denied':
        return const MicrophonePermissionFailure();
      
      case 'location_access_denied':
        return const LocationPermissionFailure();
      
      default:
        return PlatformFailure(exception.message ?? 'Platform error', code: exception.code);
    }
  }

  /// Handle socket exceptions
  static Failure _handleSocketException(SocketException exception) {
    if (exception.osError?.errorCode == 7 || // No address associated with hostname
        exception.osError?.errorCode == 8 || // Nodename nor servname provided
        exception.osError?.errorCode == 61 || // Connection refused
        exception.osError?.errorCode == 64 || // Host is down
        exception.osError?.errorCode == 65) { // No route to host
      return const ConnectionFailure();
    }
    return NetworkFailure(exception.message);
  }

  /// Handle Hive exceptions
  static Failure _handleHiveException(HiveError exception) {
    if (exception.message.contains('not found')) {
      return const StorageReadFailure('Data not found');
    }
    if (exception.message.contains('corrupted')) {
      return const StorageFailure('Storage corrupted');
    }
    if (exception.message.contains('permission')) {
      return const StoragePermissionFailure();
    }
    return StorageFailure(exception.message);
  }

  /// Handle file system exceptions
  static Failure _handleFileSystemException(FileSystemException exception) {
    switch (exception.osError?.errorCode) {
      case 2: // No such file or directory
        return const FileNotFoundFailure();
      case 13: // Permission denied
        return const FileAccessFailure();
      case 28: // No space left on device
        return const StorageFullFailure();
      default:
        return FileFailure(exception.message);
    }
  }

  /// Handle format exceptions
  static Failure _handleFormatException(FormatException exception) {
    if (exception.message.contains('JSON')) {
      return const NetworkFailure('Invalid server response');
    }
    return ValidationFailure(exception.message);
  }

  /// Extract error message from response data
  static String? _extractErrorMessage(dynamic data) {
    if (data == null) return null;
    
    try {
      if (data is Map<String, dynamic>) {
        // Try common error message fields
        return data['message'] ?? 
               data['error'] ?? 
               data['detail'] ?? 
               data['msg'];
      }
      
      if (data is String) {
        return data;
      }
    } catch (e) {
      _logger.warning('Failed to extract error message from response data: $e');
    }
    
    return null;
  }

  /// Get user-friendly error message for display
  static String getUserFriendlyMessage(Failure failure) {
    // In development, show detailed error messages
    if (AppConfig.isDevelopment) {
      return failure.message;
    }

    // In production, show user-friendly messages
    switch (failure.runtimeType) {
      // Network failures
      case ConnectionFailure:
        return 'Please check your internet connection and try again.';
      case TimeoutFailure:
        return 'Request timed out. Please try again.';
      case ServerFailure:
        final serverFailure = failure as ServerFailure;
        if (serverFailure.statusCode != null && serverFailure.statusCode! >= 500) {
          return 'Server is temporarily unavailable. Please try again later.';
        }
        return 'Something went wrong. Please try again.';

      // Auth failures
      case InvalidCredentialsFailure:
        return 'Invalid email or password. Please try again.';
      case TokenExpiredFailure:
        return 'Your session has expired. Please login again.';
      case AccountNotVerifiedFailure:
        return 'Please verify your email address to continue.';
      case AccountLockedFailure:
        return 'Your account has been temporarily locked. Please try again later.';
      case AccountDisabledFailure:
        return 'Your account has been disabled. Please contact support.';
      case BiometricNotAvailableFailure:
        return 'Biometric authentication is not available on this device.';
      case BiometricNotEnrolledFailure:
        return 'Please set up biometric authentication in your device settings.';
      case BiometricAuthFailedFailure:
        return 'Biometric authentication failed. Please try again.';

      // Validation failures
      case ValidationFailure:
        return failure.message;
      case InvalidEmailFailure:
        return 'Please enter a valid email address.';
      case InvalidPasswordFailure:
        return 'Password must be at least 8 characters with uppercase, lowercase, number and special character.';
      case PasswordMismatchFailure:
        return 'Passwords do not match. Please try again.';

      // Storage failures
      case StorageFullFailure:
        return 'Device storage is full. Please free up some space.';
      case StoragePermissionFailure:
        return 'Storage permission is required. Please grant permission in settings.';

      // File failures
      case FileNotFoundFailure:
        return 'File not found or has been moved.';
      case FileSizeFailure:
        return 'File size is too large. Please choose a smaller file.';
      case UnsupportedFileFormatFailure:
        return 'File format is not supported.';

      // Course failures
      case CourseNotFoundFailure:
        return 'Course not found. It may have been removed.';
      case CourseNotEnrolledFailure:
        return 'You are not enrolled in this course.';
      case CourseAlreadyEnrolledFailure:
        return 'You are already enrolled in this course.';
      case CourseAccessDeniedFailure:
        return 'You do not have access to this course.';
      case LessonNotAvailableFailure:
        return 'This lesson is not available yet.';
      case QuizAttemptsExceededFailure:
        return 'You have exceeded the maximum number of quiz attempts.';

      // Download failures
      case DownloadFailedFailure:
        return 'Download failed. Please check your connection and try again.';
      case InsufficientStorageFailure:
        return 'Not enough storage space. Please free up some space.';

      // Permission failures
      case CameraPermissionFailure:
        return 'Camera permission is required. Please grant permission in settings.';
      case MicrophonePermissionFailure:
        return 'Microphone permission is required. Please grant permission in settings.';
      case LocationPermissionFailure:
        return 'Location permission is required. Please grant permission in settings.';
      case NotificationPermissionFailure:
        return 'Notification permission is required. Please grant permission in settings.';

      default:
        return 'Something went wrong. Please try again.';
    }
  }

  /// Check if failure requires user authentication
  static bool requiresAuthentication(Failure failure) {
    return failure is UnauthorizedFailure ||
           failure is TokenExpiredFailure ||
           failure is InvalidTokenFailure;
  }

  /// Check if failure is retryable
  static bool isRetryable(Failure failure) {
    return failure is ConnectionFailure ||
           failure is TimeoutFailure ||
           failure is InternalServerFailure ||
           failure is ServiceUnavailableFailure ||
           failure is TooManyRequestsFailure;
  }

  /// Check if failure is due to network issues
  static bool isNetworkFailure(Failure failure) {
    return failure is NetworkFailure;
  }

  /// Check if failure requires user action
  static bool requiresUserAction(Failure failure) {
    return failure is ValidationFailure ||
           failure is PermissionFailure ||
           failure is AccountNotVerifiedFailure ||
           failure is BiometricNotEnrolledFailure;
  }
}