/// Application configuration constants for CourseFunnels Student App
class AppConfig {
  // App Information
  static const String appName = 'CourseFunnels Student';
  static const String appVersion = '1.0.0';
  static const String buildNumber = '1';
  static const String packageName = 'com.coursefunnels.student';
  
  // API Configuration
  static const String baseUrl = 'https://api.coursefunnels.com';
  static const String apiVersion = 'v1';
  static const String studentApiPath = '/student';
  
  // Authentication
  static const String authTokenKey = 'student_auth_token';
  static const String refreshTokenKey = 'student_refresh_token';
  static const String userDataKey = 'student_user_data';
  static const int tokenExpiryBuffer = 300; // 5 minutes in seconds
  
  // Local Storage Keys
  static const String languageKey = 'student_language';
  static const String themeModeKey = 'student_theme_mode';
  static const String onboardingCompletedKey = 'student_onboarding_completed';
  static const String notificationsEnabledKey = 'student_notifications_enabled';
  static const String offlineModeKey = 'student_offline_mode';
  static const String downloadQualityKey = 'student_download_quality';
  
  // Course & Learning
  static const String enrolledCoursesKey = 'student_enrolled_courses';
  static const String bookmarksKey = 'student_bookmarks';
  static const String notesKey = 'student_notes';
  static const String progressKey = 'student_progress';
  static const String achievementsKey = 'student_achievements';
  static const String certificatesKey = 'student_certificates';
  
  // Offline Content
  static const String offlineContentPath = 'offline_content';
  static const String downloadedVideosPath = 'downloaded_videos';
  static const String downloadedDocumentsPath = 'downloaded_documents';
  static const int maxOfflineStorageGB = 5;
  
  // Media & Content
  static const List<String> supportedVideoFormats = ['mp4', 'mov', 'avi', 'mkv'];
  static const List<String> supportedDocumentFormats = ['pdf', 'doc', 'docx', 'ppt', 'pptx'];
  static const List<String> supportedImageFormats = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
  
  // Video Player Settings
  static const double defaultPlaybackSpeed = 1.0;
  static const List<double> availablePlaybackSpeeds = [0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0];
  static const int videoBufferDuration = 30; // seconds
  
  // Pagination
  static const int defaultPageSize = 20;
  static const int maxPageSize = 100;
  
  // Cache Settings
  static const int imageCacheMaxAge = 7; // days
  static const int apiCacheMaxAge = 1; // hours
  static const int maxCacheSize = 100; // MB
  
  // Network Settings
  static const int connectionTimeout = 30; // seconds
  static const int receiveTimeout = 30; // seconds
  static const int sendTimeout = 30; // seconds
  static const int maxRetries = 3;
  
  // Push Notifications
  static const String fcmTopicPrefix = 'student_';
  static const String generalNotificationsTopic = 'student_general';
  static const String courseUpdatesTopic = 'student_course_updates';
  static const String assignmentsTopic = 'student_assignments';
  static const String achievementsTopic = 'student_achievements';
  
  // Gamification
  static const int pointsPerLessonCompleted = 10;
  static const int pointsPerQuizPassed = 20;
  static const int pointsPerCourseCompleted = 100;
  static const int pointsPerCertificateEarned = 200;
  static const int streakBonusMultiplier = 2;
  
  // Social Features
  static const int maxDiscussionMessageLength = 500;
  static const int maxStudyGroupMembers = 50;
  static const int maxNotesLength = 1000;
  
  // Assessment Settings
  static const int defaultQuizTimeLimit = 30; // minutes
  static const int minPassingScore = 70; // percentage
  static const int maxQuizAttempts = 3;
  
  // UI Settings
  static const double defaultBorderRadius = 12.0;
  static const double defaultPadding = 16.0;
  static const double defaultMargin = 8.0;
  static const double defaultElevation = 2.0;
  
  // Animation Durations
  static const int shortAnimationDuration = 200; // milliseconds
  static const int mediumAnimationDuration = 300; // milliseconds
  static const int longAnimationDuration = 500; // milliseconds
  
  // Error Messages
  static const String networkErrorMessage = 'Please check your internet connection and try again.';
  static const String serverErrorMessage = 'Something went wrong. Please try again later.';
  static const String authErrorMessage = 'Please log in again to continue.';
  static const String permissionErrorMessage = 'Permission required to access this feature.';
  
  // Feature Flags
  static const bool enableOfflineMode = true;
  static const bool enableSocialFeatures = true;
  static const bool enableGamification = true;
  static const bool enableVideoDownload = true;
  static const bool enablePushNotifications = true;
  static const bool enableAnalytics = true;
  static const bool enableCrashReporting = true;
  
  // Development Settings
  static const bool isDebugMode = true;
  static const bool enableLogging = true;
  static const bool enablePerformanceMonitoring = true;
  
  // Environment-specific configurations
  static bool get isDevelopment => const String.fromEnvironment('ENVIRONMENT') == 'development';
  static bool get isProduction => const String.fromEnvironment('ENVIRONMENT') == 'production';
  static bool get isStaging => const String.fromEnvironment('ENVIRONMENT') == 'staging';
  
  // Get environment-specific base URL
  static String get environmentBaseUrl {
    if (isDevelopment) {
      return 'https://dev-api.coursefunnels.com';
    } else if (isStaging) {
      return 'https://staging-api.coursefunnels.com';
    } else {
      return baseUrl;
    }
  }
  
  // Get full API URL
  static String get fullApiUrl => '$environmentBaseUrl$studentApiPath/$apiVersion';
}

/// Environment-specific configuration
enum Environment {
  development,
  staging,
  production,
}

/// App theme configuration
class ThemeConfig {
  static const String lightTheme = 'light';
  static const String darkTheme = 'dark';
  static const String systemTheme = 'system';
  
  // Primary Colors
  static const int primaryColorValue = 0xFF2196F3; // Blue
  static const int secondaryColorValue = 0xFF03DAC6; // Teal
  static const int accentColorValue = 0xFFFF9800; // Orange
  
  // Status Colors
  static const int successColorValue = 0xFF4CAF50; // Green
  static const int warningColorValue = 0xFFFF9800; // Orange
  static const int errorColorValue = 0xFFF44336; // Red
  static const int infoColorValue = 0xFF2196F3; // Blue
}

/// Supported languages configuration
class LanguageConfig {
  static const String defaultLanguage = 'en';
  static const List<String> supportedLanguages = ['en', 'es', 'fr', 'de', 'ar'];
  
  static const Map<String, String> languageNames = {
    'en': 'English',
    'es': 'Español',
    'fr': 'Français',
    'de': 'Deutsch',
    'ar': 'العربية',
  };
}