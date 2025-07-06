import 'dart:async';
import 'package:firebase_analytics/firebase_analytics.dart';
import 'package:firebase_crashlytics/firebase_crashlytics.dart';
import 'package:flutter/foundation.dart';

import '../../config/app_config.dart';
import '../utils/logger.dart';
import 'storage_service.dart';
import '../di/injection_container.dart' as di;

/// Analytics events for student app
class AnalyticsEvents {
  // Authentication Events
  static const String login = 'student_login';
  static const String logout = 'student_logout';
  static const String register = 'student_register';
  static const String passwordReset = 'student_password_reset';
  
  // Course Events
  static const String courseView = 'course_view';
  static const String courseEnroll = 'course_enroll';
  static const String courseComplete = 'course_complete';
  static const String courseSearch = 'course_search';
  static const String courseShare = 'course_share';
  
  // Learning Events
  static const String lessonStart = 'lesson_start';
  static const String lessonComplete = 'lesson_complete';
  static const String videoPlay = 'video_play';
  static const String videoPause = 'video_pause';
  static const String videoComplete = 'video_complete';
  static const String documentView = 'document_view';
  static const String quizStart = 'quiz_start';
  static const String quizComplete = 'quiz_complete';
  static const String assignmentSubmit = 'assignment_submit';
  
  // Progress Events
  static const String achievementUnlock = 'achievement_unlock';
  static const String certificateEarn = 'certificate_earn';
  static const String streakUpdate = 'streak_update';
  static const String pointsEarn = 'points_earn';
  
  // Social Events
  static const String discussionPost = 'discussion_post';
  static const String discussionReply = 'discussion_reply';
  static const String studyGroupJoin = 'study_group_join';
  static const String studyGroupLeave = 'study_group_leave';
  
  // Content Events
  static const String bookmarkAdd = 'bookmark_add';
  static const String bookmarkRemove = 'bookmark_remove';
  static const String noteCreate = 'note_create';
  static const String noteEdit = 'note_edit';
  static const String contentDownload = 'content_download';
  static const String contentOfflineView = 'content_offline_view';
  
  // App Events
  static const String appOpen = 'app_open';
  static const String appBackground = 'app_background';
  static const String settingsChange = 'settings_change';
  static const String languageChange = 'language_change';
  static const String themeChange = 'theme_change';
  static const String notificationReceive = 'notification_receive';
  static const String notificationTap = 'notification_tap';
  
  // Error Events
  static const String error = 'error';
  static const String crashReport = 'crash_report';
  static const String networkError = 'network_error';
  static const String authError = 'auth_error';
}

/// Analytics parameters
class AnalyticsParameters {
  static const String userId = 'user_id';
  static const String courseId = 'course_id';
  static const String lessonId = 'lesson_id';
  static const String quizId = 'quiz_id';
  static const String assignmentId = 'assignment_id';
  static const String achievementId = 'achievement_id';
  static const String certificateId = 'certificate_id';
  static const String contentType = 'content_type';
  static const String contentId = 'content_id';
  static const String searchQuery = 'search_query';
  static const String errorMessage = 'error_message';
  static const String errorCode = 'error_code';
  static const String duration = 'duration';
  static const String progress = 'progress';
  static const String score = 'score';
  static const String points = 'points';
  static const String streak = 'streak';
  static const String category = 'category';
  static const String source = 'source';
  static const String method = 'method';
  static const String platform = 'platform';
  static const String appVersion = 'app_version';
}

/// Abstract class defining analytics service interface
abstract class AnalyticsService {
  Future<void> initialize();
  Future<void> setUserId(String userId);
  Future<void> setUserProperties(Map<String, dynamic> properties);
  Future<void> logEvent(String eventName, {Map<String, dynamic>? parameters});
  Future<void> logScreen(String screenName, {Map<String, dynamic>? parameters});
  Future<void> logError(String error, {String? stackTrace, Map<String, dynamic>? parameters});
  Future<void> setAnalyticsEnabled(bool enabled);
  Future<void> resetAnalyticsData();
}

/// Implementation of AnalyticsService using Firebase Analytics
class AnalyticsServiceImpl implements AnalyticsService {
  final FirebaseAnalytics _analytics = FirebaseAnalytics.instance;
  final FirebaseCrashlytics _crashlytics = FirebaseCrashlytics.instance;
  final AppLogger _logger = AppLogger();
  
  bool _isInitialized = false;
  bool _isEnabled = true;
  String? _currentUserId;

  @override
  Future<void> initialize() async {
    if (_isInitialized) return;
    
    try {
      _logger.info('Initializing analytics service');
      
      // Check if analytics is enabled in settings
      final storageService = di.sl<StorageService>();
      _isEnabled = await storageService.getBool('analytics_enabled') ?? AppConfig.enableAnalytics;
      
      if (_isEnabled) {
        // Set default properties
        await _setDefaultProperties();
        
        // Configure Crashlytics
        await _configureCrashlytics();
        
        // Log app open event
        await logEvent(AnalyticsEvents.appOpen, parameters: {
          AnalyticsParameters.platform: defaultTargetPlatform.name,
          AnalyticsParameters.appVersion: AppConfig.appVersion,
        });
      }
      
      _isInitialized = true;
      _logger.info('Analytics service initialized (enabled: $_isEnabled)');
    } catch (e) {
      _logger.error('Failed to initialize analytics service: $e');
      _isInitialized = true; // Mark as initialized to prevent retry loops
    }
  }

  @override
  Future<void> setUserId(String userId) async {
    if (!_isEnabled) return;
    
    try {
      _currentUserId = userId;
      await _analytics.setUserId(id: userId);
      await _crashlytics.setUserIdentifier(userId);
      
      _logger.debug('Analytics user ID set: $userId');
    } catch (e) {
      _logger.error('Failed to set analytics user ID: $e');
    }
  }

  @override
  Future<void> setUserProperties(Map<String, dynamic> properties) async {
    if (!_isEnabled) return;
    
    try {
      for (final entry in properties.entries) {
        await _analytics.setUserProperty(
          name: entry.key,
          value: entry.value?.toString(),
        );
      }
      
      _logger.debug('Analytics user properties set: ${properties.keys.join(', ')}');
    } catch (e) {
      _logger.error('Failed to set analytics user properties: $e');
    }
  }

  @override
  Future<void> logEvent(String eventName, {Map<String, dynamic>? parameters}) async {
    if (!_isEnabled) return;
    
    try {
      // Add common parameters
      final enrichedParameters = {
        ...?parameters,
        AnalyticsParameters.platform: defaultTargetPlatform.name,
        AnalyticsParameters.appVersion: AppConfig.appVersion,
        'timestamp': DateTime.now().millisecondsSinceEpoch,
      };
      
      // Add user ID if available
      if (_currentUserId != null) {
        enrichedParameters[AnalyticsParameters.userId] = _currentUserId!;
      }
      
      await _analytics.logEvent(
        name: eventName,
        parameters: enrichedParameters,
      );
      
      _logger.debug('Analytics event logged: $eventName');
    } catch (e) {
      _logger.error('Failed to log analytics event $eventName: $e');
    }
  }

  @override
  Future<void> logScreen(String screenName, {Map<String, dynamic>? parameters}) async {
    if (!_isEnabled) return;
    
    try {
      await _analytics.logScreenView(
        screenName: screenName,
        parameters: parameters,
      );
      
      _logger.debug('Analytics screen logged: $screenName');
    } catch (e) {
      _logger.error('Failed to log analytics screen $screenName: $e');
    }
  }

  @override
  Future<void> logError(String error, {String? stackTrace, Map<String, dynamic>? parameters}) async {
    try {
      // Log to analytics if enabled
      if (_isEnabled) {
        await logEvent(AnalyticsEvents.error, parameters: {
          ...?parameters,
          AnalyticsParameters.errorMessage: error,
        });
      }
      
      // Always log to Crashlytics for debugging
      if (AppConfig.enableCrashReporting) {
        await _crashlytics.recordError(
          error,
          stackTrace != null ? StackTrace.fromString(stackTrace) : StackTrace.current,
          information: parameters?.entries.map((e) => '${e.key}: ${e.value}').toList() ?? [],
        );
      }
      
      _logger.error('Error logged to analytics: $error');
    } catch (e) {
      _logger.error('Failed to log error to analytics: $e');
    }
  }

  @override
  Future<void> setAnalyticsEnabled(bool enabled) async {
    try {
      _isEnabled = enabled;
      
      await _analytics.setAnalyticsCollectionEnabled(enabled);
      await _crashlytics.setCrashlyticsCollectionEnabled(enabled);
      
      // Save preference
      final storageService = di.sl<StorageService>();
      await storageService.setBool('analytics_enabled', enabled);
      
      _logger.info('Analytics ${enabled ? 'enabled' : 'disabled'}');
    } catch (e) {
      _logger.error('Failed to set analytics enabled state: $e');
    }
  }

  @override
  Future<void> resetAnalyticsData() async {
    if (!_isEnabled) return;
    
    try {
      await _analytics.resetAnalyticsData();
      _currentUserId = null;
      
      _logger.info('Analytics data reset');
    } catch (e) {
      _logger.error('Failed to reset analytics data: $e');
    }
  }

  /// Set default analytics properties
  Future<void> _setDefaultProperties() async {
    await setUserProperties({
      'app_name': AppConfig.appName,
      'app_version': AppConfig.appVersion,
      'platform': defaultTargetPlatform.name,
      'environment': AppConfig.isDevelopment ? 'development' : 'production',
    });
  }

  /// Configure Crashlytics
  Future<void> _configureCrashlytics() async {
    if (!AppConfig.enableCrashReporting) return;
    
    try {
      // Set custom keys
      await _crashlytics.setCustomKey('app_version', AppConfig.appVersion);
      await _crashlytics.setCustomKey('platform', defaultTargetPlatform.name);
      await _crashlytics.setCustomKey('environment', AppConfig.isDevelopment ? 'development' : 'production');
      
      _logger.debug('Crashlytics configured');
    } catch (e) {
      _logger.error('Failed to configure Crashlytics: $e');
    }
  }

  // Convenience methods for common events
  
  /// Log course enrollment
  Future<void> logCourseEnrollment(String courseId, String courseName) async {
    await logEvent(AnalyticsEvents.courseEnroll, parameters: {
      AnalyticsParameters.courseId: courseId,
      'course_name': courseName,
    });
  }

  /// Log lesson completion
  Future<void> logLessonCompletion(String courseId, String lessonId, int duration) async {
    await logEvent(AnalyticsEvents.lessonComplete, parameters: {
      AnalyticsParameters.courseId: courseId,
      AnalyticsParameters.lessonId: lessonId,
      AnalyticsParameters.duration: duration,
    });
  }

  /// Log quiz completion
  Future<void> logQuizCompletion(String courseId, String quizId, int score, int duration) async {
    await logEvent(AnalyticsEvents.quizComplete, parameters: {
      AnalyticsParameters.courseId: courseId,
      AnalyticsParameters.quizId: quizId,
      AnalyticsParameters.score: score,
      AnalyticsParameters.duration: duration,
    });
  }

  /// Log achievement unlock
  Future<void> logAchievementUnlock(String achievementId, String achievementName, int points) async {
    await logEvent(AnalyticsEvents.achievementUnlock, parameters: {
      AnalyticsParameters.achievementId: achievementId,
      'achievement_name': achievementName,
      AnalyticsParameters.points: points,
    });
  }

  /// Log content download
  Future<void> logContentDownload(String contentId, String contentType, int fileSize) async {
    await logEvent(AnalyticsEvents.contentDownload, parameters: {
      AnalyticsParameters.contentId: contentId,
      AnalyticsParameters.contentType: contentType,
      'file_size': fileSize,
    });
  }

  /// Log search query
  Future<void> logSearch(String query, int resultCount) async {
    await logEvent(AnalyticsEvents.courseSearch, parameters: {
      AnalyticsParameters.searchQuery: query,
      'result_count': resultCount,
    });
  }

  /// Log app background event
  Future<void> logAppBackground(int sessionDuration) async {
    await logEvent(AnalyticsEvents.appBackground, parameters: {
      'session_duration': sessionDuration,
    });
  }

  /// Log settings change
  Future<void> logSettingsChange(String setting, String oldValue, String newValue) async {
    await logEvent(AnalyticsEvents.settingsChange, parameters: {
      'setting': setting,
      'old_value': oldValue,
      'new_value': newValue,
    });
  }
}