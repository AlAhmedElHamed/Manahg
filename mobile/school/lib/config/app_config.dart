class AppConfig {
  static const String appName = 'CourseFunnels School';
  static const String appVersion = '1.0.0';
  static const String appBuildNumber = '1';
  
  // API Configuration
  static const String baseUrl = 'https://api.coursefunnels.com/api/v1';
  static const String websocketUrl = 'wss://api.coursefunnels.com/ws';
  
  // App Store URLs
  static const String iosAppStoreUrl = 'https://apps.apple.com/app/coursefunnels-school';
  static const String androidPlayStoreUrl = 'https://play.google.com/store/apps/details?id=com.coursefunnels.school';
  
  // Support URLs
  static const String supportEmail = 'support@coursefunnels.com';
  static const String supportUrl = 'https://coursefunnels.com/support';
  static const String privacyPolicyUrl = 'https://coursefunnels.com/privacy';
  static const String termsOfServiceUrl = 'https://coursefunnels.com/terms';
  
  // Social Media URLs
  static const String facebookUrl = 'https://facebook.com/coursefunnels';
  static const String twitterUrl = 'https://twitter.com/coursefunnels';
  static const String linkedinUrl = 'https://linkedin.com/company/coursefunnels';
  static const String instagramUrl = 'https://instagram.com/coursefunnels';
  
  // Feature Flags
  static const bool enableAnalytics = true;
  static const bool enableCrashReporting = true;
  static const bool enablePushNotifications = true;
  static const bool enableOfflineMode = true;
  static const bool enableDarkMode = true;
  static const bool enableMultiLanguage = true;
  
  // Cache Configuration
  static const Duration cacheExpiration = Duration(hours: 24);
  static const int maxCacheSize = 100; // MB
  
  // Network Configuration
  static const Duration connectionTimeout = Duration(seconds: 30);
  static const Duration receiveTimeout = Duration(seconds: 30);
  static const Duration sendTimeout = Duration(seconds: 30);
  
  // Pagination
  static const int defaultPageSize = 20;
  static const int maxPageSize = 100;
  
  // File Upload
  static const int maxFileSize = 10 * 1024 * 1024; // 10MB
  static const List<String> allowedImageTypes = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
  static const List<String> allowedVideoTypes = ['mp4', 'mov', 'avi', 'mkv'];
  static const List<String> allowedDocumentTypes = ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx'];
  
  // UI Configuration
  static const double borderRadius = 12.0;
  static const double cardElevation = 2.0;
  static const Duration animationDuration = Duration(milliseconds: 300);
  
  // Notification Configuration
  static const String fcmSenderId = '123456789';
  static const String fcmServerKey = 'your-fcm-server-key';
  
  // Environment-specific configurations
  static bool get isProduction => const String.fromEnvironment('ENVIRONMENT') == 'production';
  static bool get isDevelopment => const String.fromEnvironment('ENVIRONMENT') == 'development';
  static bool get isStaging => const String.fromEnvironment('ENVIRONMENT') == 'staging';
  
  // Get environment-specific base URL
  static String get apiBaseUrl {
    if (isProduction) {
      return 'https://api.coursefunnels.com/api/v1';
    } else if (isStaging) {
      return 'https://staging-api.coursefunnels.com/api/v1';
    } else {
      return 'https://dev-api.coursefunnels.com/api/v1';
    }
  }
  
  // Get environment-specific WebSocket URL
  static String get wsBaseUrl {
    if (isProduction) {
      return 'wss://api.coursefunnels.com/ws';
    } else if (isStaging) {
      return 'wss://staging-api.coursefunnels.com/ws';
    } else {
      return 'wss://dev-api.coursefunnels.com/ws';
    }
  }
  
  // Debug configuration
  static bool get enableDebugLogs => !isProduction;
  static bool get enableNetworkLogs => isDevelopment;
  
  // App-specific constants
  static const String schoolAppId = 'school';
  static const String defaultLanguage = 'en';
  static const String defaultCountry = 'US';
  
  // Role-based access
  static const List<String> schoolRoles = ['school_owner', 'instructor'];
  static const List<String> instructorPermissions = [
    'view_courses',
    'create_courses',
    'edit_courses',
    'delete_courses',
    'view_students',
    'manage_assessments',
    'view_analytics',
  ];
  
  static const List<String> schoolOwnerPermissions = [
    'view_courses',
    'create_courses',
    'edit_courses',
    'delete_courses',
    'view_students',
    'manage_students',
    'manage_instructors',
    'manage_assessments',
    'view_analytics',
    'manage_school_settings',
    'view_financial_reports',
  ];
  
  // Validation rules
  static const int minPasswordLength = 8;
  static const int maxPasswordLength = 128;
  static const int minUsernameLength = 3;
  static const int maxUsernameLength = 50;
  static const int maxBioLength = 500;
  static const int maxCourseDescriptionLength = 2000;
  
  // Course-specific constants
  static const int maxCoursesPerInstructor = 50;
  static const int maxStudentsPerCourse = 1000;
  static const int maxAssessmentsPerCourse = 100;
  static const int maxQuestionsPerAssessment = 100;
  
  // Analytics events
  static const String eventLogin = 'login';
  static const String eventLogout = 'logout';
  static const String eventCourseCreated = 'course_created';
  static const String eventCoursePublished = 'course_published';
  static const String eventStudentEnrolled = 'student_enrolled';
  static const String eventAssessmentCreated = 'assessment_created';
  static const String eventAssessmentCompleted = 'assessment_completed';
}