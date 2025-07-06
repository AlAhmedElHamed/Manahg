/// Application constants for the student app
class AppConstants {
  // App Information
  static const String appName = 'CourseFunnels Student';
  static const String appVersion = '1.0.0';
  static const String appBuildNumber = '1';
  static const String packageName = 'com.coursefunnels.student';
  
  // API Endpoints
  static const String baseUrl = 'https://api.coursefunnels.com';
  static const String apiVersion = 'v1';
  static const String apiPrefix = '/api/$apiVersion';
  
  // Authentication
  static const String loginEndpoint = '$apiPrefix/auth/login';
  static const String registerEndpoint = '$apiPrefix/auth/register';
  static const String refreshTokenEndpoint = '$apiPrefix/auth/refresh';
  static const String logoutEndpoint = '$apiPrefix/auth/logout';
  static const String forgotPasswordEndpoint = '$apiPrefix/auth/forgot-password';
  static const String resetPasswordEndpoint = '$apiPrefix/auth/reset-password';
  static const String verifyEmailEndpoint = '$apiPrefix/auth/verify-email';
  static const String changePasswordEndpoint = '$apiPrefix/auth/change-password';
  
  // User Endpoints
  static const String userProfileEndpoint = '$apiPrefix/user/profile';
  static const String updateProfileEndpoint = '$apiPrefix/user/profile';
  static const String uploadAvatarEndpoint = '$apiPrefix/user/avatar';
  static const String userPreferencesEndpoint = '$apiPrefix/user/preferences';
  static const String userProgressEndpoint = '$apiPrefix/user/progress';
  static const String userAchievementsEndpoint = '$apiPrefix/user/achievements';
  static const String userCertificatesEndpoint = '$apiPrefix/user/certificates';
  
  // Course Endpoints
  static const String coursesEndpoint = '$apiPrefix/courses';
  static const String courseDetailsEndpoint = '$apiPrefix/courses/{id}';
  static const String courseEnrollEndpoint = '$apiPrefix/courses/{id}/enroll';
  static const String courseUnenrollEndpoint = '$apiPrefix/courses/{id}/unenroll';
  static const String courseProgressEndpoint = '$apiPrefix/courses/{id}/progress';
  static const String courseReviewsEndpoint = '$apiPrefix/courses/{id}/reviews';
  static const String courseCategoriesEndpoint = '$apiPrefix/courses/categories';
  static const String courseSearchEndpoint = '$apiPrefix/courses/search';
  static const String featuredCoursesEndpoint = '$apiPrefix/courses/featured';
  static const String recommendedCoursesEndpoint = '$apiPrefix/courses/recommended';
  
  // Learning Endpoints
  static const String lessonsEndpoint = '$apiPrefix/courses/{courseId}/lessons';
  static const String lessonDetailsEndpoint = '$apiPrefix/courses/{courseId}/lessons/{lessonId}';
  static const String lessonProgressEndpoint = '$apiPrefix/courses/{courseId}/lessons/{lessonId}/progress';
  static const String lessonCompleteEndpoint = '$apiPrefix/courses/{courseId}/lessons/{lessonId}/complete';
  static const String quizzesEndpoint = '$apiPrefix/courses/{courseId}/quizzes';
  static const String quizSubmitEndpoint = '$apiPrefix/courses/{courseId}/quizzes/{quizId}/submit';
  static const String assignmentsEndpoint = '$apiPrefix/courses/{courseId}/assignments';
  static const String assignmentSubmitEndpoint = '$apiPrefix/courses/{courseId}/assignments/{assignmentId}/submit';
  
  // Content Endpoints
  static const String videosEndpoint = '$apiPrefix/content/videos';
  static const String documentsEndpoint = '$apiPrefix/content/documents';
  static const String downloadEndpoint = '$apiPrefix/content/download';
  static const String streamEndpoint = '$apiPrefix/content/stream';
  
  // Social Endpoints
  static const String discussionsEndpoint = '$apiPrefix/courses/{courseId}/discussions';
  static const String discussionPostEndpoint = '$apiPrefix/courses/{courseId}/discussions/{discussionId}/posts';
  static const String studyGroupsEndpoint = '$apiPrefix/study-groups';
  static const String studyGroupJoinEndpoint = '$apiPrefix/study-groups/{groupId}/join';
  static const String studyGroupLeaveEndpoint = '$apiPrefix/study-groups/{groupId}/leave';
  
  // Notification Endpoints
  static const String notificationsEndpoint = '$apiPrefix/notifications';
  static const String markNotificationReadEndpoint = '$apiPrefix/notifications/{id}/read';
  static const String fcmTokenEndpoint = '$apiPrefix/notifications/fcm-token';
  
  // Storage Keys
  static const String accessTokenKey = 'access_token';
  static const String refreshTokenKey = 'refresh_token';
  static const String userIdKey = 'user_id';
  static const String userProfileKey = 'user_profile';
  static const String userPreferencesKey = 'user_preferences';
  static const String themeKey = 'theme_mode';
  static const String languageKey = 'language_code';
  static const String onboardingCompletedKey = 'onboarding_completed';
  static const String biometricEnabledKey = 'biometric_enabled';
  static const String notificationsEnabledKey = 'notifications_enabled';
  static const String analyticsEnabledKey = 'analytics_enabled';
  static const String autoDownloadKey = 'auto_download';
  static const String downloadQualityKey = 'download_quality';
  static const String playbackSpeedKey = 'playback_speed';
  static const String subtitlesEnabledKey = 'subtitles_enabled';
  static const String darkModeKey = 'dark_mode';
  static const String fontSizeKey = 'font_size';
  static const String lastSyncKey = 'last_sync';
  static const String offlineContentKey = 'offline_content';
  static const String cacheExpiryKey = 'cache_expiry';
  
  // Hive Box Names
  static const String userBox = 'user_box';
  static const String coursesBox = 'courses_box';
  static const String lessonsBox = 'lessons_box';
  static const String progressBox = 'progress_box';
  static const String settingsBox = 'settings_box';
  static const String cacheBox = 'cache_box';
  static const String downloadsBox = 'downloads_box';
  static const String notificationsBox = 'notifications_box';
  
  // Network Configuration
  static const int connectTimeout = 30000; // 30 seconds
  static const int receiveTimeout = 30000; // 30 seconds
  static const int sendTimeout = 30000; // 30 seconds
  static const int maxRetries = 3;
  static const int retryDelay = 1000; // 1 second
  
  // Pagination
  static const int defaultPageSize = 20;
  static const int maxPageSize = 100;
  static const int coursesPageSize = 10;
  static const int lessonsPageSize = 20;
  static const int discussionsPageSize = 15;
  static const int notificationsPageSize = 25;
  
  // Cache Configuration
  static const int cacheMaxAge = 3600000; // 1 hour in milliseconds
  static const int imageCacheMaxAge = 86400000; // 24 hours in milliseconds
  static const int videoCacheMaxAge = 604800000; // 7 days in milliseconds
  static const int maxCacheSize = 100 * 1024 * 1024; // 100 MB
  static const int maxImageCacheSize = 50 * 1024 * 1024; // 50 MB
  
  // File Sizes
  static const int maxAvatarSize = 5 * 1024 * 1024; // 5 MB
  static const int maxDocumentSize = 50 * 1024 * 1024; // 50 MB
  static const int maxVideoSize = 500 * 1024 * 1024; // 500 MB
  static const int maxAssignmentFileSize = 25 * 1024 * 1024; // 25 MB
  
  // Video Configuration
  static const List<String> supportedVideoFormats = ['mp4', 'mov', 'avi', 'mkv', 'webm'];
  static const List<String> supportedAudioFormats = ['mp3', 'wav', 'aac', 'm4a'];
  static const List<String> supportedDocumentFormats = ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'txt'];
  static const List<String> supportedImageFormats = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
  
  // Video Quality Options
  static const List<String> videoQualities = ['240p', '360p', '480p', '720p', '1080p'];
  static const String defaultVideoQuality = '720p';
  
  // Playback Speed Options
  static const List<double> playbackSpeeds = [0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0];
  static const double defaultPlaybackSpeed = 1.0;
  
  // Learning Configuration
  static const int minLessonDuration = 30; // 30 seconds
  static const int maxLessonDuration = 7200; // 2 hours
  static const int progressUpdateInterval = 10; // 10 seconds
  static const double lessonCompletionThreshold = 0.8; // 80%
  static const int maxQuizAttempts = 3;
  static const int quizTimeLimit = 3600; // 1 hour
  static const double passingScore = 0.7; // 70%
  
  // Gamification
  static const int pointsPerLessonComplete = 10;
  static const int pointsPerQuizPass = 25;
  static const int pointsPerCourseComplete = 100;
  static const int pointsPerAssignmentSubmit = 15;
  static const int pointsPerDiscussionPost = 5;
  static const int pointsPerDailyLogin = 2;
  static const int streakBonusMultiplier = 2;
  static const int maxDailyPoints = 200;
  
  // Achievement Thresholds
  static const int firstCourseAchievement = 1;
  static const int courseMasterAchievement = 10;
  static const int speedLearnerAchievement = 5; // courses in a week
  static const int socialLearnerAchievement = 50; // discussion posts
  static const int perfectScoreAchievement = 10; // perfect quiz scores
  static const int streakAchievement = 7; // days
  static const int longStreakAchievement = 30; // days
  
  // UI Configuration
  static const double defaultPadding = 16.0;
  static const double smallPadding = 8.0;
  static const double largePadding = 24.0;
  static const double defaultBorderRadius = 8.0;
  static const double cardBorderRadius = 12.0;
  static const double buttonBorderRadius = 8.0;
  static const double avatarRadius = 25.0;
  static const double iconSize = 24.0;
  static const double smallIconSize = 16.0;
  static const double largeIconSize = 32.0;
  
  // Animation Durations
  static const int shortAnimationDuration = 200;
  static const int mediumAnimationDuration = 300;
  static const int longAnimationDuration = 500;
  static const int pageTransitionDuration = 250;
  static const int splashScreenDuration = 2000;
  static const int snackBarDuration = 3000;
  static const int toastDuration = 2000;
  
  // Font Sizes
  static const double smallFontSize = 12.0;
  static const double defaultFontSize = 14.0;
  static const double mediumFontSize = 16.0;
  static const double largeFontSize = 18.0;
  static const double titleFontSize = 20.0;
  static const double headingFontSize = 24.0;
  static const double displayFontSize = 32.0;
  
  // Error Messages
  static const String networkErrorMessage = 'Network connection error. Please check your internet connection.';
  static const String serverErrorMessage = 'Server error. Please try again later.';
  static const String authErrorMessage = 'Authentication failed. Please login again.';
  static const String validationErrorMessage = 'Please check your input and try again.';
  static const String fileNotFoundMessage = 'File not found or has been moved.';
  static const String permissionDeniedMessage = 'Permission denied. Please check your permissions.';
  static const String storageFullMessage = 'Storage is full. Please free up some space.';
  static const String unsupportedFormatMessage = 'Unsupported file format.';
  static const String downloadFailedMessage = 'Download failed. Please try again.';
  static const String uploadFailedMessage = 'Upload failed. Please try again.';
  
  // Success Messages
  static const String loginSuccessMessage = 'Login successful!';
  static const String registrationSuccessMessage = 'Registration successful! Please verify your email.';
  static const String passwordResetMessage = 'Password reset link sent to your email.';
  static const String profileUpdatedMessage = 'Profile updated successfully!';
  static const String enrollmentSuccessMessage = 'Successfully enrolled in course!';
  static const String lessonCompleteMessage = 'Lesson completed!';
  static const String quizPassedMessage = 'Quiz passed! Well done!';
  static const String achievementUnlockedMessage = 'Achievement unlocked!';
  static const String downloadCompleteMessage = 'Download completed!';
  static const String syncCompleteMessage = 'Sync completed!';
  
  // Validation Rules
  static const int minPasswordLength = 8;
  static const int maxPasswordLength = 128;
  static const int minUsernameLength = 3;
  static const int maxUsernameLength = 30;
  static const int maxNameLength = 50;
  static const int maxBioLength = 500;
  static const int maxCommentLength = 1000;
  static const int maxReviewLength = 2000;
  
  // Regular Expressions
  static const String emailRegex = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$';
  static const String phoneRegex = r'^\+?[1-9]\d{1,14}$';
  static const String usernameRegex = r'^[a-zA-Z0-9_]{3,30}$';
  static const String passwordRegex = r'^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$';
  
  // Supported Languages
  static const List<String> supportedLanguages = ['en', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'ko', 'ar'];
  static const String defaultLanguage = 'en';
  
  // Theme Configuration
  static const String lightTheme = 'light';
  static const String darkTheme = 'dark';
  static const String systemTheme = 'system';
  static const String defaultTheme = systemTheme;
  
  // Feature Flags
  static const bool enableBiometricAuth = true;
  static const bool enableOfflineMode = true;
  static const bool enableSocialFeatures = true;
  static const bool enableGamification = true;
  static const bool enableAnalytics = true;
  static const bool enableCrashReporting = true;
  static const bool enablePushNotifications = true;
  static const bool enableVideoDownload = true;
  static const bool enableLiveStreaming = false;
  static const bool enableAIRecommendations = true;
  static const bool enableDarkMode = true;
  static const bool enableMultiLanguage = true;
  
  // Development Configuration
  static const bool isDevelopment = true;
  static const bool enableDebugLogging = true;
  static const bool enableNetworkLogging = true;
  static const bool enablePerformanceMonitoring = true;
  static const bool skipOnboarding = false;
  static const bool mockApiResponses = false;
  
  // Firebase Configuration
  static const String firebaseProjectId = 'coursefunnels-student';
  static const String firebaseStorageBucket = 'coursefunnels-student.appspot.com';
  static const String firebaseMessagingSenderId = '123456789';
  
  // Push Notification Topics
  static const String generalNotificationsTopic = 'general';
  static const String courseUpdatesTopic = 'course_updates';
  static const String assignmentsTopic = 'assignments';
  static const String achievementsTopic = 'achievements';
  static const String socialTopic = 'social';
  
  // Deep Link Configuration
  static const String deepLinkScheme = 'coursefunnels';
  static const String deepLinkHost = 'student';
  static const String courseDeepLink = '$deepLinkScheme://$deepLinkHost/course';
  static const String lessonDeepLink = '$deepLinkScheme://$deepLinkHost/lesson';
  static const String profileDeepLink = '$deepLinkScheme://$deepLinkHost/profile';
  
  // Social Media
  static const String facebookUrl = 'https://facebook.com/coursefunnels';
  static const String twitterUrl = 'https://twitter.com/coursefunnels';
  static const String instagramUrl = 'https://instagram.com/coursefunnels';
  static const String linkedinUrl = 'https://linkedin.com/company/coursefunnels';
  static const String youtubeUrl = 'https://youtube.com/coursefunnels';
  
  // Legal
  static const String privacyPolicyUrl = 'https://coursefunnels.com/privacy';
  static const String termsOfServiceUrl = 'https://coursefunnels.com/terms';
  static const String supportUrl = 'https://support.coursefunnels.com';
  static const String contactEmail = 'support@coursefunnels.com';
  
  // App Store
  static const String appStoreId = '123456789';
  static const String playStoreId = 'com.coursefunnels.student';
  static const String appStoreUrl = 'https://apps.apple.com/app/id$appStoreId';
  static const String playStoreUrl = 'https://play.google.com/store/apps/details?id=$playStoreId';
}

/// Route names for navigation
class RouteNames {
  static const String splash = '/splash';
  static const String onboarding = '/onboarding';
  static const String login = '/login';
  static const String register = '/register';
  static const String forgotPassword = '/forgot-password';
  static const String resetPassword = '/reset-password';
  static const String verifyEmail = '/verify-email';
  
  static const String home = '/home';
  static const String dashboard = '/dashboard';
  static const String courses = '/courses';
  static const String courseDetails = '/course-details';
  static const String lesson = '/lesson';
  static const String quiz = '/quiz';
  static const String assignment = '/assignment';
  
  static const String profile = '/profile';
  static const String editProfile = '/edit-profile';
  static const String settings = '/settings';
  static const String notifications = '/notifications';
  static const String achievements = '/achievements';
  static const String certificates = '/certificates';
  static const String progress = '/progress';
  
  static const String search = '/search';
  static const String favorites = '/favorites';
  static const String downloads = '/downloads';
  static const String history = '/history';
  
  static const String discussions = '/discussions';
  static const String studyGroups = '/study-groups';
  static const String chat = '/chat';
  
  static const String help = '/help';
  static const String about = '/about';
  static const String feedback = '/feedback';
}

/// Asset paths
class AssetPaths {
  // Images
  static const String imagesPath = 'assets/images';
  static const String logo = '$imagesPath/logo.png';
  static const String logoWhite = '$imagesPath/logo_white.png';
  static const String placeholder = '$imagesPath/placeholder.png';
  static const String avatar = '$imagesPath/default_avatar.png';
  static const String onboarding1 = '$imagesPath/onboarding_1.png';
  static const String onboarding2 = '$imagesPath/onboarding_2.png';
  static const String onboarding3 = '$imagesPath/onboarding_3.png';
  static const String emptyState = '$imagesPath/empty_state.png';
  static const String errorState = '$imagesPath/error_state.png';
  static const String noInternet = '$imagesPath/no_internet.png';
  
  // Icons
  static const String iconsPath = 'assets/icons';
  static const String homeIcon = '$iconsPath/home.svg';
  static const String coursesIcon = '$iconsPath/courses.svg';
  static const String searchIcon = '$iconsPath/search.svg';
  static const String profileIcon = '$iconsPath/profile.svg';
  static const String settingsIcon = '$iconsPath/settings.svg';
  static const String achievementIcon = '$iconsPath/achievement.svg';
  static const String certificateIcon = '$iconsPath/certificate.svg';
  static const String downloadIcon = '$iconsPath/download.svg';
  static const String playIcon = '$iconsPath/play.svg';
  static const String pauseIcon = '$iconsPath/pause.svg';
  static const String bookmarkIcon = '$iconsPath/bookmark.svg';
  static const String shareIcon = '$iconsPath/share.svg';
  
  // Animations
  static const String animationsPath = 'assets/animations';
  static const String loadingAnimation = '$animationsPath/loading.json';
  static const String successAnimation = '$animationsPath/success.json';
  static const String errorAnimation = '$animationsPath/error.json';
  static const String emptyAnimation = '$animationsPath/empty.json';
  static const String achievementAnimation = '$animationsPath/achievement.json';
  
  // Languages
  static const String langPath = 'assets/lang';
  static const String enLang = '$langPath/en.json';
  static const String esLang = '$langPath/es.json';
  static const String frLang = '$langPath/fr.json';
  static const String deLang = '$langPath/de.json';
  static const String itLang = '$langPath/it.json';
  static const String ptLang = '$langPath/pt.json';
  static const String ruLang = '$langPath/ru.json';
  static const String zhLang = '$langPath/zh.json';
  static const String jaLang = '$langPath/ja.json';
  static const String koLang = '$langPath/ko.json';
  static const String arLang = '$langPath/ar.json';
}