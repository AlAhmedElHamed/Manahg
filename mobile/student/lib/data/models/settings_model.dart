import 'package:equatable/equatable.dart';
import 'package:hive/hive.dart';

part 'settings_model.g.dart';

/// App settings model
@HiveType(typeId: 80)
class AppSettingsModel extends Equatable {
  @HiveField(0)
  final String userId;
  
  @HiveField(1)
  final GeneralSettings general;
  
  @HiveField(2)
  final NotificationSettings notifications;
  
  @HiveField(3)
  final VideoSettings video;
  
  @HiveField(4)
  final DownloadSettings downloads;
  
  @HiveField(5)
  final PrivacySettings privacy;
  
  @HiveField(6)
  final AccessibilitySettings accessibility;
  
  @HiveField(7)
  final SecuritySettings security;
  
  @HiveField(8)
  final DataSettings data;
  
  @HiveField(9)
  final DateTime lastUpdated;
  
  @HiveField(10)
  final int version;

  const AppSettingsModel({
    required this.userId,
    required this.general,
    required this.notifications,
    required this.video,
    required this.downloads,
    required this.privacy,
    required this.accessibility,
    required this.security,
    required this.data,
    required this.lastUpdated,
    this.version = 1,
  });

  /// Create default settings
  factory AppSettingsModel.defaultSettings(String userId) {
    final now = DateTime.now();
    return AppSettingsModel(
      userId: userId,
      general: const GeneralSettings(),
      notifications: const NotificationSettings(),
      video: const VideoSettings(),
      downloads: const DownloadSettings(),
      privacy: const PrivacySettings(),
      accessibility: const AccessibilitySettings(),
      security: const SecuritySettings(),
      data: const DataSettings(),
      lastUpdated: now,
      version: 1,
    );
  }

  factory AppSettingsModel.fromJson(Map<String, dynamic> json) {
    return AppSettingsModel(
      userId: json['user_id'] as String,
      general: GeneralSettings.fromJson(json['general'] as Map<String, dynamic>),
      notifications: NotificationSettings.fromJson(json['notifications'] as Map<String, dynamic>),
      video: VideoSettings.fromJson(json['video'] as Map<String, dynamic>),
      downloads: DownloadSettings.fromJson(json['downloads'] as Map<String, dynamic>),
      privacy: PrivacySettings.fromJson(json['privacy'] as Map<String, dynamic>),
      accessibility: AccessibilitySettings.fromJson(json['accessibility'] as Map<String, dynamic>),
      security: SecuritySettings.fromJson(json['security'] as Map<String, dynamic>),
      data: DataSettings.fromJson(json['data'] as Map<String, dynamic>),
      lastUpdated: DateTime.parse(json['last_updated'] as String),
      version: json['version'] as int? ?? 1,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'user_id': userId,
      'general': general.toJson(),
      'notifications': notifications.toJson(),
      'video': video.toJson(),
      'downloads': downloads.toJson(),
      'privacy': privacy.toJson(),
      'accessibility': accessibility.toJson(),
      'security': security.toJson(),
      'data': data.toJson(),
      'last_updated': lastUpdated.toIso8601String(),
      'version': version,
    };
  }

  AppSettingsModel copyWith({
    String? userId,
    GeneralSettings? general,
    NotificationSettings? notifications,
    VideoSettings? video,
    DownloadSettings? downloads,
    PrivacySettings? privacy,
    AccessibilitySettings? accessibility,
    SecuritySettings? security,
    DataSettings? data,
    DateTime? lastUpdated,
    int? version,
  }) {
    return AppSettingsModel(
      userId: userId ?? this.userId,
      general: general ?? this.general,
      notifications: notifications ?? this.notifications,
      video: video ?? this.video,
      downloads: downloads ?? this.downloads,
      privacy: privacy ?? this.privacy,
      accessibility: accessibility ?? this.accessibility,
      security: security ?? this.security,
      data: data ?? this.data,
      lastUpdated: lastUpdated ?? DateTime.now(),
      version: version ?? this.version,
    );
  }

  @override
  List<Object?> get props => [
        userId,
        general,
        notifications,
        video,
        downloads,
        privacy,
        accessibility,
        security,
        data,
        lastUpdated,
        version,
      ];
}

/// General settings
@HiveType(typeId: 81)
class GeneralSettings extends Equatable {
  @HiveField(0)
  final AppLanguage language;
  
  @HiveField(1)
  final AppTheme theme;
  
  @HiveField(2)
  final bool isDarkMode;
  
  @HiveField(3)
  final bool useSystemTheme;
  
  @HiveField(4)
  final String timeZone;
  
  @HiveField(5)
  final DateFormat dateFormat;
  
  @HiveField(6)
  final TimeFormat timeFormat;
  
  @HiveField(7)
  final String currency;
  
  @HiveField(8)
  final bool showOnboarding;
  
  @HiveField(9)
  final bool enableAnalytics;
  
  @HiveField(10)
  final bool enableCrashReporting;
  
  @HiveField(11)
  final bool keepScreenOn;
  
  @HiveField(12)
  final bool enableHapticFeedback;
  
  @HiveField(13)
  final double animationSpeed;

  const GeneralSettings({
    this.language = AppLanguage.english,
    this.theme = AppTheme.system,
    this.isDarkMode = false,
    this.useSystemTheme = true,
    this.timeZone = 'UTC',
    this.dateFormat = DateFormat.ddMmYyyy,
    this.timeFormat = TimeFormat.hour24,
    this.currency = 'USD',
    this.showOnboarding = true,
    this.enableAnalytics = true,
    this.enableCrashReporting = true,
    this.keepScreenOn = false,
    this.enableHapticFeedback = true,
    this.animationSpeed = 1.0,
  });

  factory GeneralSettings.fromJson(Map<String, dynamic> json) {
    return GeneralSettings(
      language: AppLanguage.fromString(json['language'] as String? ?? 'en'),
      theme: AppTheme.fromString(json['theme'] as String? ?? 'system'),
      isDarkMode: json['is_dark_mode'] as bool? ?? false,
      useSystemTheme: json['use_system_theme'] as bool? ?? true,
      timeZone: json['time_zone'] as String? ?? 'UTC',
      dateFormat: DateFormat.fromString(json['date_format'] as String? ?? 'dd/mm/yyyy'),
      timeFormat: TimeFormat.fromString(json['time_format'] as String? ?? '24h'),
      currency: json['currency'] as String? ?? 'USD',
      showOnboarding: json['show_onboarding'] as bool? ?? true,
      enableAnalytics: json['enable_analytics'] as bool? ?? true,
      enableCrashReporting: json['enable_crash_reporting'] as bool? ?? true,
      keepScreenOn: json['keep_screen_on'] as bool? ?? false,
      enableHapticFeedback: json['enable_haptic_feedback'] as bool? ?? true,
      animationSpeed: (json['animation_speed'] as num?)?.toDouble() ?? 1.0,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'language': language.code,
      'theme': theme.value,
      'is_dark_mode': isDarkMode,
      'use_system_theme': useSystemTheme,
      'time_zone': timeZone,
      'date_format': dateFormat.value,
      'time_format': timeFormat.value,
      'currency': currency,
      'show_onboarding': showOnboarding,
      'enable_analytics': enableAnalytics,
      'enable_crash_reporting': enableCrashReporting,
      'keep_screen_on': keepScreenOn,
      'enable_haptic_feedback': enableHapticFeedback,
      'animation_speed': animationSpeed,
    };
  }

  GeneralSettings copyWith({
    AppLanguage? language,
    AppTheme? theme,
    bool? isDarkMode,
    bool? useSystemTheme,
    String? timeZone,
    DateFormat? dateFormat,
    TimeFormat? timeFormat,
    String? currency,
    bool? showOnboarding,
    bool? enableAnalytics,
    bool? enableCrashReporting,
    bool? keepScreenOn,
    bool? enableHapticFeedback,
    double? animationSpeed,
  }) {
    return GeneralSettings(
      language: language ?? this.language,
      theme: theme ?? this.theme,
      isDarkMode: isDarkMode ?? this.isDarkMode,
      useSystemTheme: useSystemTheme ?? this.useSystemTheme,
      timeZone: timeZone ?? this.timeZone,
      dateFormat: dateFormat ?? this.dateFormat,
      timeFormat: timeFormat ?? this.timeFormat,
      currency: currency ?? this.currency,
      showOnboarding: showOnboarding ?? this.showOnboarding,
      enableAnalytics: enableAnalytics ?? this.enableAnalytics,
      enableCrashReporting: enableCrashReporting ?? this.enableCrashReporting,
      keepScreenOn: keepScreenOn ?? this.keepScreenOn,
      enableHapticFeedback: enableHapticFeedback ?? this.enableHapticFeedback,
      animationSpeed: animationSpeed ?? this.animationSpeed,
    );
  }

  @override
  List<Object?> get props => [
        language,
        theme,
        isDarkMode,
        useSystemTheme,
        timeZone,
        dateFormat,
        timeFormat,
        currency,
        showOnboarding,
        enableAnalytics,
        enableCrashReporting,
        keepScreenOn,
        enableHapticFeedback,
        animationSpeed,
      ];
}

/// Notification settings
@HiveType(typeId: 82)
class NotificationSettings extends Equatable {
  @HiveField(0)
  final bool pushNotifications;
  
  @HiveField(1)
  final bool emailNotifications;
  
  @HiveField(2)
  final bool smsNotifications;
  
  @HiveField(3)
  final bool courseUpdates;
  
  @HiveField(4)
  final bool assignmentReminders;
  
  @HiveField(5)
  final bool quizReminders;
  
  @HiveField(6)
  final bool promotionalOffers;
  
  @HiveField(7)
  final bool systemUpdates;
  
  @HiveField(8)
  final bool socialInteractions;
  
  @HiveField(9)
  final bool achievementUnlocks;
  
  @HiveField(10)
  final bool studyReminders;
  
  @HiveField(11)
  final bool weeklyProgress;
  
  @HiveField(12)
  final bool sound;
  
  @HiveField(13)
  final bool vibration;
  
  @HiveField(14)
  final bool showOnLockScreen;
  
  @HiveField(15)
  final bool groupSimilar;
  
  @HiveField(16)
  final int dailyLimit;
  
  @HiveField(17)
  final QuietHours? quietHours;

  const NotificationSettings({
    this.pushNotifications = true,
    this.emailNotifications = true,
    this.smsNotifications = false,
    this.courseUpdates = true,
    this.assignmentReminders = true,
    this.quizReminders = true,
    this.promotionalOffers = false,
    this.systemUpdates = true,
    this.socialInteractions = true,
    this.achievementUnlocks = true,
    this.studyReminders = true,
    this.weeklyProgress = true,
    this.sound = true,
    this.vibration = true,
    this.showOnLockScreen = true,
    this.groupSimilar = true,
    this.dailyLimit = 50,
    this.quietHours,
  });

  factory NotificationSettings.fromJson(Map<String, dynamic> json) {
    return NotificationSettings(
      pushNotifications: json['push_notifications'] as bool? ?? true,
      emailNotifications: json['email_notifications'] as bool? ?? true,
      smsNotifications: json['sms_notifications'] as bool? ?? false,
      courseUpdates: json['course_updates'] as bool? ?? true,
      assignmentReminders: json['assignment_reminders'] as bool? ?? true,
      quizReminders: json['quiz_reminders'] as bool? ?? true,
      promotionalOffers: json['promotional_offers'] as bool? ?? false,
      systemUpdates: json['system_updates'] as bool? ?? true,
      socialInteractions: json['social_interactions'] as bool? ?? true,
      achievementUnlocks: json['achievement_unlocks'] as bool? ?? true,
      studyReminders: json['study_reminders'] as bool? ?? true,
      weeklyProgress: json['weekly_progress'] as bool? ?? true,
      sound: json['sound'] as bool? ?? true,
      vibration: json['vibration'] as bool? ?? true,
      showOnLockScreen: json['show_on_lock_screen'] as bool? ?? true,
      groupSimilar: json['group_similar'] as bool? ?? true,
      dailyLimit: json['daily_limit'] as int? ?? 50,
      quietHours: json['quiet_hours'] != null
          ? QuietHours.fromJson(json['quiet_hours'] as Map<String, dynamic>)
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'push_notifications': pushNotifications,
      'email_notifications': emailNotifications,
      'sms_notifications': smsNotifications,
      'course_updates': courseUpdates,
      'assignment_reminders': assignmentReminders,
      'quiz_reminders': quizReminders,
      'promotional_offers': promotionalOffers,
      'system_updates': systemUpdates,
      'social_interactions': socialInteractions,
      'achievement_unlocks': achievementUnlocks,
      'study_reminders': studyReminders,
      'weekly_progress': weeklyProgress,
      'sound': sound,
      'vibration': vibration,
      'show_on_lock_screen': showOnLockScreen,
      'group_similar': groupSimilar,
      'daily_limit': dailyLimit,
      'quiet_hours': quietHours?.toJson(),
    };
  }

  NotificationSettings copyWith({
    bool? pushNotifications,
    bool? emailNotifications,
    bool? smsNotifications,
    bool? courseUpdates,
    bool? assignmentReminders,
    bool? quizReminders,
    bool? promotionalOffers,
    bool? systemUpdates,
    bool? socialInteractions,
    bool? achievementUnlocks,
    bool? studyReminders,
    bool? weeklyProgress,
    bool? sound,
    bool? vibration,
    bool? showOnLockScreen,
    bool? groupSimilar,
    int? dailyLimit,
    QuietHours? quietHours,
  }) {
    return NotificationSettings(
      pushNotifications: pushNotifications ?? this.pushNotifications,
      emailNotifications: emailNotifications ?? this.emailNotifications,
      smsNotifications: smsNotifications ?? this.smsNotifications,
      courseUpdates: courseUpdates ?? this.courseUpdates,
      assignmentReminders: assignmentReminders ?? this.assignmentReminders,
      quizReminders: quizReminders ?? this.quizReminders,
      promotionalOffers: promotionalOffers ?? this.promotionalOffers,
      systemUpdates: systemUpdates ?? this.systemUpdates,
      socialInteractions: socialInteractions ?? this.socialInteractions,
      achievementUnlocks: achievementUnlocks ?? this.achievementUnlocks,
      studyReminders: studyReminders ?? this.studyReminders,
      weeklyProgress: weeklyProgress ?? this.weeklyProgress,
      sound: sound ?? this.sound,
      vibration: vibration ?? this.vibration,
      showOnLockScreen: showOnLockScreen ?? this.showOnLockScreen,
      groupSimilar: groupSimilar ?? this.groupSimilar,
      dailyLimit: dailyLimit ?? this.dailyLimit,
      quietHours: quietHours ?? this.quietHours,
    );
  }

  @override
  List<Object?> get props => [
        pushNotifications,
        emailNotifications,
        smsNotifications,
        courseUpdates,
        assignmentReminders,
        quizReminders,
        promotionalOffers,
        systemUpdates,
        socialInteractions,
        achievementUnlocks,
        studyReminders,
        weeklyProgress,
        sound,
        vibration,
        showOnLockScreen,
        groupSimilar,
        dailyLimit,
        quietHours,
      ];
}

/// Video settings
@HiveType(typeId: 83)
class VideoSettings extends Equatable {
  @HiveField(0)
  final VideoQuality defaultQuality;
  
  @HiveField(1)
  final bool autoPlay;
  
  @HiveField(2)
  final bool autoPlayNextLesson;
  
  @HiveField(3)
  final double playbackSpeed;
  
  @HiveField(4)
  final bool showSubtitles;
  
  @HiveField(5)
  final String subtitleLanguage;
  
  @HiveField(6)
  final double subtitleSize;
  
  @HiveField(7)
  final bool pictureInPicture;
  
  @HiveField(8)
  final bool backgroundPlayback;
  
  @HiveField(9)
  final bool skipIntro;
  
  @HiveField(10)
  final bool skipOutro;
  
  @HiveField(11)
  final int skipIntroSeconds;
  
  @HiveField(12)
  final int skipOutroSeconds;
  
  @HiveField(13)
  final bool rememberPosition;
  
  @HiveField(14)
  final bool showThumbnails;
  
  @HiveField(15)
  final bool gestureControls;
  
  @HiveField(16)
  final double brightness;
  
  @HiveField(17)
  final double volume;

  const VideoSettings({
    this.defaultQuality = VideoQuality.auto,
    this.autoPlay = false,
    this.autoPlayNextLesson = false,
    this.playbackSpeed = 1.0,
    this.showSubtitles = false,
    this.subtitleLanguage = 'en',
    this.subtitleSize = 16.0,
    this.pictureInPicture = true,
    this.backgroundPlayback = false,
    this.skipIntro = false,
    this.skipOutro = false,
    this.skipIntroSeconds = 10,
    this.skipOutroSeconds = 10,
    this.rememberPosition = true,
    this.showThumbnails = true,
    this.gestureControls = true,
    this.brightness = 0.5,
    this.volume = 1.0,
  });

  factory VideoSettings.fromJson(Map<String, dynamic> json) {
    return VideoSettings(
      defaultQuality: VideoQuality.fromString(json['default_quality'] as String? ?? 'auto'),
      autoPlay: json['auto_play'] as bool? ?? false,
      autoPlayNextLesson: json['auto_play_next_lesson'] as bool? ?? false,
      playbackSpeed: (json['playback_speed'] as num?)?.toDouble() ?? 1.0,
      showSubtitles: json['show_subtitles'] as bool? ?? false,
      subtitleLanguage: json['subtitle_language'] as String? ?? 'en',
      subtitleSize: (json['subtitle_size'] as num?)?.toDouble() ?? 16.0,
      pictureInPicture: json['picture_in_picture'] as bool? ?? true,
      backgroundPlayback: json['background_playback'] as bool? ?? false,
      skipIntro: json['skip_intro'] as bool? ?? false,
      skipOutro: json['skip_outro'] as bool? ?? false,
      skipIntroSeconds: json['skip_intro_seconds'] as int? ?? 10,
      skipOutroSeconds: json['skip_outro_seconds'] as int? ?? 10,
      rememberPosition: json['remember_position'] as bool? ?? true,
      showThumbnails: json['show_thumbnails'] as bool? ?? true,
      gestureControls: json['gesture_controls'] as bool? ?? true,
      brightness: (json['brightness'] as num?)?.toDouble() ?? 0.5,
      volume: (json['volume'] as num?)?.toDouble() ?? 1.0,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'default_quality': defaultQuality.value,
      'auto_play': autoPlay,
      'auto_play_next_lesson': autoPlayNextLesson,
      'playback_speed': playbackSpeed,
      'show_subtitles': showSubtitles,
      'subtitle_language': subtitleLanguage,
      'subtitle_size': subtitleSize,
      'picture_in_picture': pictureInPicture,
      'background_playback': backgroundPlayback,
      'skip_intro': skipIntro,
      'skip_outro': skipOutro,
      'skip_intro_seconds': skipIntroSeconds,
      'skip_outro_seconds': skipOutroSeconds,
      'remember_position': rememberPosition,
      'show_thumbnails': showThumbnails,
      'gesture_controls': gestureControls,
      'brightness': brightness,
      'volume': volume,
    };
  }

  VideoSettings copyWith({
    VideoQuality? defaultQuality,
    bool? autoPlay,
    bool? autoPlayNextLesson,
    double? playbackSpeed,
    bool? showSubtitles,
    String? subtitleLanguage,
    double? subtitleSize,
    bool? pictureInPicture,
    bool? backgroundPlayback,
    bool? skipIntro,
    bool? skipOutro,
    int? skipIntroSeconds,
    int? skipOutroSeconds,
    bool? rememberPosition,
    bool? showThumbnails,
    bool? gestureControls,
    double? brightness,
    double? volume,
  }) {
    return VideoSettings(
      defaultQuality: defaultQuality ?? this.defaultQuality,
      autoPlay: autoPlay ?? this.autoPlay,
      autoPlayNextLesson: autoPlayNextLesson ?? this.autoPlayNextLesson,
      playbackSpeed: playbackSpeed ?? this.playbackSpeed,
      showSubtitles: showSubtitles ?? this.showSubtitles,
      subtitleLanguage: subtitleLanguage ?? this.subtitleLanguage,
      subtitleSize: subtitleSize ?? this.subtitleSize,
      pictureInPicture: pictureInPicture ?? this.pictureInPicture,
      backgroundPlayback: backgroundPlayback ?? this.backgroundPlayback,
      skipIntro: skipIntro ?? this.skipIntro,
      skipOutro: skipOutro ?? this.skipOutro,
      skipIntroSeconds: skipIntroSeconds ?? this.skipIntroSeconds,
      skipOutroSeconds: skipOutroSeconds ?? this.skipOutroSeconds,
      rememberPosition: rememberPosition ?? this.rememberPosition,
      showThumbnails: showThumbnails ?? this.showThumbnails,
      gestureControls: gestureControls ?? this.gestureControls,
      brightness: brightness ?? this.brightness,
      volume: volume ?? this.volume,
    );
  }

  @override
  List<Object?> get props => [
        defaultQuality,
        autoPlay,
        autoPlayNextLesson,
        playbackSpeed,
        showSubtitles,
        subtitleLanguage,
        subtitleSize,
        pictureInPicture,
        backgroundPlayback,
        skipIntro,
        skipOutro,
        skipIntroSeconds,
        skipOutroSeconds,
        rememberPosition,
        showThumbnails,
        gestureControls,
        brightness,
        volume,
      ];
}

/// Download settings
@HiveType(typeId: 84)
class DownloadSettings extends Equatable {
  @HiveField(0)
  final bool autoDownload;
  
  @HiveField(1)
  final bool wifiOnly;
  
  @HiveField(2)
  final VideoQuality downloadQuality;
  
  @HiveField(3)
  final int maxConcurrentDownloads;
  
  @HiveField(4)
  final bool downloadSubtitles;
  
  @HiveField(5)
  final bool downloadThumbnails;
  
  @HiveField(6)
  final String downloadPath;
  
  @HiveField(7)
  final int maxStorageGB;
  
  @HiveField(8)
  final bool deleteWatched;
  
  @HiveField(9)
  final int deleteAfterDays;
  
  @HiveField(10)
  final bool pauseOnLowBattery;
  
  @HiveField(11)
  final int lowBatteryThreshold;
  
  @HiveField(12)
  final bool pauseOnLowStorage;
  
  @HiveField(13)
  final int lowStorageThresholdMB;

  const DownloadSettings({
    this.autoDownload = false,
    this.wifiOnly = true,
    this.downloadQuality = VideoQuality.medium,
    this.maxConcurrentDownloads = 3,
    this.downloadSubtitles = true,
    this.downloadThumbnails = true,
    this.downloadPath = '/storage/emulated/0/Download/CourseFunnels',
    this.maxStorageGB = 5,
    this.deleteWatched = false,
    this.deleteAfterDays = 30,
    this.pauseOnLowBattery = true,
    this.lowBatteryThreshold = 20,
    this.pauseOnLowStorage = true,
    this.lowStorageThresholdMB = 500,
  });

  factory DownloadSettings.fromJson(Map<String, dynamic> json) {
    return DownloadSettings(
      autoDownload: json['auto_download'] as bool? ?? false,
      wifiOnly: json['wifi_only'] as bool? ?? true,
      downloadQuality: VideoQuality.fromString(json['download_quality'] as String? ?? 'medium'),
      maxConcurrentDownloads: json['max_concurrent_downloads'] as int? ?? 3,
      downloadSubtitles: json['download_subtitles'] as bool? ?? true,
      downloadThumbnails: json['download_thumbnails'] as bool? ?? true,
      downloadPath: json['download_path'] as String? ?? '/storage/emulated/0/Download/CourseFunnels',
      maxStorageGB: json['max_storage_gb'] as int? ?? 5,
      deleteWatched: json['delete_watched'] as bool? ?? false,
      deleteAfterDays: json['delete_after_days'] as int? ?? 30,
      pauseOnLowBattery: json['pause_on_low_battery'] as bool? ?? true,
      lowBatteryThreshold: json['low_battery_threshold'] as int? ?? 20,
      pauseOnLowStorage: json['pause_on_low_storage'] as bool? ?? true,
      lowStorageThresholdMB: json['low_storage_threshold_mb'] as int? ?? 500,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'auto_download': autoDownload,
      'wifi_only': wifiOnly,
      'download_quality': downloadQuality.value,
      'max_concurrent_downloads': maxConcurrentDownloads,
      'download_subtitles': downloadSubtitles,
      'download_thumbnails': downloadThumbnails,
      'download_path': downloadPath,
      'max_storage_gb': maxStorageGB,
      'delete_watched': deleteWatched,
      'delete_after_days': deleteAfterDays,
      'pause_on_low_battery': pauseOnLowBattery,
      'low_battery_threshold': lowBatteryThreshold,
      'pause_on_low_storage': pauseOnLowStorage,
      'low_storage_threshold_mb': lowStorageThresholdMB,
    };
  }

  DownloadSettings copyWith({
    bool? autoDownload,
    bool? wifiOnly,
    VideoQuality? downloadQuality,
    int? maxConcurrentDownloads,
    bool? downloadSubtitles,
    bool? downloadThumbnails,
    String? downloadPath,
    int? maxStorageGB,
    bool? deleteWatched,
    int? deleteAfterDays,
    bool? pauseOnLowBattery,
    int? lowBatteryThreshold,
    bool? pauseOnLowStorage,
    int? lowStorageThresholdMB,
  }) {
    return DownloadSettings(
      autoDownload: autoDownload ?? this.autoDownload,
      wifiOnly: wifiOnly ?? this.wifiOnly,
      downloadQuality: downloadQuality ?? this.downloadQuality,
      maxConcurrentDownloads: maxConcurrentDownloads ?? this.maxConcurrentDownloads,
      downloadSubtitles: downloadSubtitles ?? this.downloadSubtitles,
      downloadThumbnails: downloadThumbnails ?? this.downloadThumbnails,
      downloadPath: downloadPath ?? this.downloadPath,
      maxStorageGB: maxStorageGB ?? this.maxStorageGB,
      deleteWatched: deleteWatched ?? this.deleteWatched,
      deleteAfterDays: deleteAfterDays ?? this.deleteAfterDays,
      pauseOnLowBattery: pauseOnLowBattery ?? this.pauseOnLowBattery,
      lowBatteryThreshold: lowBatteryThreshold ?? this.lowBatteryThreshold,
      pauseOnLowStorage: pauseOnLowStorage ?? this.pauseOnLowStorage,
      lowStorageThresholdMB: lowStorageThresholdMB ?? this.lowStorageThresholdMB,
    );
  }

  @override
  List<Object?> get props => [
        autoDownload,
        wifiOnly,
        downloadQuality,
        maxConcurrentDownloads,
        downloadSubtitles,
        downloadThumbnails,
        downloadPath,
        maxStorageGB,
        deleteWatched,
        deleteAfterDays,
        pauseOnLowBattery,
        lowBatteryThreshold,
        pauseOnLowStorage,
        lowStorageThresholdMB,
      ];
}

/// Privacy settings
@HiveType(typeId: 85)
class PrivacySettings extends Equatable {
  @HiveField(0)
  final bool profileVisibility;
  
  @HiveField(1)
  final bool showProgress;
  
  @HiveField(2)
  final bool showAchievements;
  
  @HiveField(3)
  final bool allowMessages;
  
  @HiveField(4)
  final bool allowFriendRequests;
  
  @HiveField(5)
  final bool shareActivity;
  
  @HiveField(6)
  final bool dataCollection;
  
  @HiveField(7)
  final bool personalizedAds;
  
  @HiveField(8)
  final bool locationTracking;
  
  @HiveField(9)
  final bool usageAnalytics;

  const PrivacySettings({
    this.profileVisibility = true,
    this.showProgress = true,
    this.showAchievements = true,
    this.allowMessages = true,
    this.allowFriendRequests = true,
    this.shareActivity = false,
    this.dataCollection = true,
    this.personalizedAds = false,
    this.locationTracking = false,
    this.usageAnalytics = true,
  });

  factory PrivacySettings.fromJson(Map<String, dynamic> json) {
    return PrivacySettings(
      profileVisibility: json['profile_visibility'] as bool? ?? true,
      showProgress: json['show_progress'] as bool? ?? true,
      showAchievements: json['show_achievements'] as bool? ?? true,
      allowMessages: json['allow_messages'] as bool? ?? true,
      allowFriendRequests: json['allow_friend_requests'] as bool? ?? true,
      shareActivity: json['share_activity'] as bool? ?? false,
      dataCollection: json['data_collection'] as bool? ?? true,
      personalizedAds: json['personalized_ads'] as bool? ?? false,
      locationTracking: json['location_tracking'] as bool? ?? false,
      usageAnalytics: json['usage_analytics'] as bool? ?? true,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'profile_visibility': profileVisibility,
      'show_progress': showProgress,
      'show_achievements': showAchievements,
      'allow_messages': allowMessages,
      'allow_friend_requests': allowFriendRequests,
      'share_activity': shareActivity,
      'data_collection': dataCollection,
      'personalized_ads': personalizedAds,
      'location_tracking': locationTracking,
      'usage_analytics': usageAnalytics,
    };
  }

  PrivacySettings copyWith({
    bool? profileVisibility,
    bool? showProgress,
    bool? showAchievements,
    bool? allowMessages,
    bool? allowFriendRequests,
    bool? shareActivity,
    bool? dataCollection,
    bool? personalizedAds,
    bool? locationTracking,
    bool? usageAnalytics,
  }) {
    return PrivacySettings(
      profileVisibility: profileVisibility ?? this.profileVisibility,
      showProgress: showProgress ?? this.showProgress,
      showAchievements: showAchievements ?? this.showAchievements,
      allowMessages: allowMessages ?? this.allowMessages,
      allowFriendRequests: allowFriendRequests ?? this.allowFriendRequests,
      shareActivity: shareActivity ?? this.shareActivity,
      dataCollection: dataCollection ?? this.dataCollection,
      personalizedAds: personalizedAds ?? this.personalizedAds,
      locationTracking: locationTracking ?? this.locationTracking,
      usageAnalytics: usageAnalytics ?? this.usageAnalytics,
    );
  }

  @override
  List<Object?> get props => [
        profileVisibility,
        showProgress,
        showAchievements,
        allowMessages,
        allowFriendRequests,
        shareActivity,
        dataCollection,
        personalizedAds,
        locationTracking,
        usageAnalytics,
      ];
}

/// Accessibility settings
@HiveType(typeId: 86)
class AccessibilitySettings extends Equatable {
  @HiveField(0)
  final double fontSize;
  
  @HiveField(1)
  final bool highContrast;
  
  @HiveField(2)
  final bool reduceMotion;
  
  @HiveField(3)
  final bool screenReader;
  
  @HiveField(4)
  final bool voiceOver;
  
  @HiveField(5)
  final bool largeText;
  
  @HiveField(6)
  final bool boldText;
  
  @HiveField(7)
  final bool colorBlindSupport;
  
  @HiveField(8)
  final ColorBlindType colorBlindType;
  
  @HiveField(9)
  final bool focusIndicator;
  
  @HiveField(10)
  final bool keyboardNavigation;

  const AccessibilitySettings({
    this.fontSize = 16.0,
    this.highContrast = false,
    this.reduceMotion = false,
    this.screenReader = false,
    this.voiceOver = false,
    this.largeText = false,
    this.boldText = false,
    this.colorBlindSupport = false,
    this.colorBlindType = ColorBlindType.none,
    this.focusIndicator = true,
    this.keyboardNavigation = false,
  });

  factory AccessibilitySettings.fromJson(Map<String, dynamic> json) {
    return AccessibilitySettings(
      fontSize: (json['font_size'] as num?)?.toDouble() ?? 16.0,
      highContrast: json['high_contrast'] as bool? ?? false,
      reduceMotion: json['reduce_motion'] as bool? ?? false,
      screenReader: json['screen_reader'] as bool? ?? false,
      voiceOver: json['voice_over'] as bool? ?? false,
      largeText: json['large_text'] as bool? ?? false,
      boldText: json['bold_text'] as bool? ?? false,
      colorBlindSupport: json['color_blind_support'] as bool? ?? false,
      colorBlindType: ColorBlindType.fromString(json['color_blind_type'] as String? ?? 'none'),
      focusIndicator: json['focus_indicator'] as bool? ?? true,
      keyboardNavigation: json['keyboard_navigation'] as bool? ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'font_size': fontSize,
      'high_contrast': highContrast,
      'reduce_motion': reduceMotion,
      'screen_reader': screenReader,
      'voice_over': voiceOver,
      'large_text': largeText,
      'bold_text': boldText,
      'color_blind_support': colorBlindSupport,
      'color_blind_type': colorBlindType.value,
      'focus_indicator': focusIndicator,
      'keyboard_navigation': keyboardNavigation,
    };
  }

  AccessibilitySettings copyWith({
    double? fontSize,
    bool? highContrast,
    bool? reduceMotion,
    bool? screenReader,
    bool? voiceOver,
    bool? largeText,
    bool? boldText,
    bool? colorBlindSupport,
    ColorBlindType? colorBlindType,
    bool? focusIndicator,
    bool? keyboardNavigation,
  }) {
    return AccessibilitySettings(
      fontSize: fontSize ?? this.fontSize,
      highContrast: highContrast ?? this.highContrast,
      reduceMotion: reduceMotion ?? this.reduceMotion,
      screenReader: screenReader ?? this.screenReader,
      voiceOver: voiceOver ?? this.voiceOver,
      largeText: largeText ?? this.largeText,
      boldText: boldText ?? this.boldText,
      colorBlindSupport: colorBlindSupport ?? this.colorBlindSupport,
      colorBlindType: colorBlindType ?? this.colorBlindType,
      focusIndicator: focusIndicator ?? this.focusIndicator,
      keyboardNavigation: keyboardNavigation ?? this.keyboardNavigation,
    );
  }

  @override
  List<Object?> get props => [
        fontSize,
        highContrast,
        reduceMotion,
        screenReader,
        voiceOver,
        largeText,
        boldText,
        colorBlindSupport,
        colorBlindType,
        focusIndicator,
        keyboardNavigation,
      ];
}

/// Security settings
@HiveType(typeId: 87)
class SecuritySettings extends Equatable {
  @HiveField(0)
  final bool biometricAuth;
  
  @HiveField(1)
  final bool pinAuth;
  
  @HiveField(2)
  final bool autoLock;
  
  @HiveField(3)
  final int autoLockMinutes;
  
  @HiveField(4)
  final bool twoFactorAuth;
  
  @HiveField(5)
  final bool sessionTimeout;
  
  @HiveField(6)
  final int sessionTimeoutMinutes;
  
  @HiveField(7)
  final bool deviceTrust;
  
  @HiveField(8)
  final bool loginNotifications;
  
  @HiveField(9)
  final bool suspiciousActivityAlerts;

  const SecuritySettings({
    this.biometricAuth = false,
    this.pinAuth = false,
    this.autoLock = false,
    this.autoLockMinutes = 5,
    this.twoFactorAuth = false,
    this.sessionTimeout = true,
    this.sessionTimeoutMinutes = 30,
    this.deviceTrust = true,
    this.loginNotifications = true,
    this.suspiciousActivityAlerts = true,
  });

  factory SecuritySettings.fromJson(Map<String, dynamic> json) {
    return SecuritySettings(
      biometricAuth: json['biometric_auth'] as bool? ?? false,
      pinAuth: json['pin_auth'] as bool? ?? false,
      autoLock: json['auto_lock'] as bool? ?? false,
      autoLockMinutes: json['auto_lock_minutes'] as int? ?? 5,
      twoFactorAuth: json['two_factor_auth'] as bool? ?? false,
      sessionTimeout: json['session_timeout'] as bool? ?? true,
      sessionTimeoutMinutes: json['session_timeout_minutes'] as int? ?? 30,
      deviceTrust: json['device_trust'] as bool? ?? true,
      loginNotifications: json['login_notifications'] as bool? ?? true,
      suspiciousActivityAlerts: json['suspicious_activity_alerts'] as bool? ?? true,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'biometric_auth': biometricAuth,
      'pin_auth': pinAuth,
      'auto_lock': autoLock,
      'auto_lock_minutes': autoLockMinutes,
      'two_factor_auth': twoFactorAuth,
      'session_timeout': sessionTimeout,
      'session_timeout_minutes': sessionTimeoutMinutes,
      'device_trust': deviceTrust,
      'login_notifications': loginNotifications,
      'suspicious_activity_alerts': suspiciousActivityAlerts,
    };
  }

  SecuritySettings copyWith({
    bool? biometricAuth,
    bool? pinAuth,
    bool? autoLock,
    int? autoLockMinutes,
    bool? twoFactorAuth,
    bool? sessionTimeout,
    int? sessionTimeoutMinutes,
    bool? deviceTrust,
    bool? loginNotifications,
    bool? suspiciousActivityAlerts,
  }) {
    return SecuritySettings(
      biometricAuth: biometricAuth ?? this.biometricAuth,
      pinAuth: pinAuth ?? this.pinAuth,
      autoLock: autoLock ?? this.autoLock,
      autoLockMinutes: autoLockMinutes ?? this.autoLockMinutes,
      twoFactorAuth: twoFactorAuth ?? this.twoFactorAuth,
      sessionTimeout: sessionTimeout ?? this.sessionTimeout,
      sessionTimeoutMinutes: sessionTimeoutMinutes ?? this.sessionTimeoutMinutes,
      deviceTrust: deviceTrust ?? this.deviceTrust,
      loginNotifications: loginNotifications ?? this.loginNotifications,
      suspiciousActivityAlerts: suspiciousActivityAlerts ?? this.suspiciousActivityAlerts,
    );
  }

  @override
  List<Object?> get props => [
        biometricAuth,
        pinAuth,
        autoLock,
        autoLockMinutes,
        twoFactorAuth,
        sessionTimeout,
        sessionTimeoutMinutes,
        deviceTrust,
        loginNotifications,
        suspiciousActivityAlerts,
      ];
}

/// Data settings
@HiveType(typeId: 88)
class DataSettings extends Equatable {
  @HiveField(0)
  final bool dataSaver;
  
  @HiveField(1)
  final bool preloadContent;
  
  @HiveField(2)
  final bool cacheVideos;
  
  @HiveField(3)
  final int cacheSize;
  
  @HiveField(4)
  final bool autoSync;
  
  @HiveField(5)
  final bool syncOnWifiOnly;
  
  @HiveField(6)
  final bool compressUploads;
  
  @HiveField(7)
  final bool backgroundSync;
  
  @HiveField(8)
  final int syncInterval;
  
  @HiveField(9)
  final bool clearCacheOnExit;

  const DataSettings({
    this.dataSaver = false,
    this.preloadContent = true,
    this.cacheVideos = true,
    this.cacheSize = 1024, // MB
    this.autoSync = true,
    this.syncOnWifiOnly = true,
    this.compressUploads = true,
    this.backgroundSync = true,
    this.syncInterval = 15, // minutes
    this.clearCacheOnExit = false,
  });

  factory DataSettings.fromJson(Map<String, dynamic> json) {
    return DataSettings(
      dataSaver: json['data_saver'] as bool? ?? false,
      preloadContent: json['preload_content'] as bool? ?? true,
      cacheVideos: json['cache_videos'] as bool? ?? true,
      cacheSize: json['cache_size'] as int? ?? 1024,
      autoSync: json['auto_sync'] as bool? ?? true,
      syncOnWifiOnly: json['sync_on_wifi_only'] as bool? ?? true,
      compressUploads: json['compress_uploads'] as bool? ?? true,
      backgroundSync: json['background_sync'] as bool? ?? true,
      syncInterval: json['sync_interval'] as int? ?? 15,
      clearCacheOnExit: json['clear_cache_on_exit'] as bool? ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'data_saver': dataSaver,
      'preload_content': preloadContent,
      'cache_videos': cacheVideos,
      'cache_size': cacheSize,
      'auto_sync': autoSync,
      'sync_on_wifi_only': syncOnWifiOnly,
      'compress_uploads': compressUploads,
      'background_sync': backgroundSync,
      'sync_interval': syncInterval,
      'clear_cache_on_exit': clearCacheOnExit,
    };
  }

  DataSettings copyWith({
    bool? dataSaver,
    bool? preloadContent,
    bool? cacheVideos,
    int? cacheSize,
    bool? autoSync,
    bool? syncOnWifiOnly,
    bool? compressUploads,
    bool? backgroundSync,
    int? syncInterval,
    bool? clearCacheOnExit,
  }) {
    return DataSettings(
      dataSaver: dataSaver ?? this.dataSaver,
      preloadContent: preloadContent ?? this.preloadContent,
      cacheVideos: cacheVideos ?? this.cacheVideos,
      cacheSize: cacheSize ?? this.cacheSize,
      autoSync: autoSync ?? this.autoSync,
      syncOnWifiOnly: syncOnWifiOnly ?? this.syncOnWifiOnly,
      compressUploads: compressUploads ?? this.compressUploads,
      backgroundSync: backgroundSync ?? this.backgroundSync,
      syncInterval: syncInterval ?? this.syncInterval,
      clearCacheOnExit: clearCacheOnExit ?? this.clearCacheOnExit,
    );
  }

  @override
  List<Object?> get props => [
        dataSaver,
        preloadContent,
        cacheVideos,
        cacheSize,
        autoSync,
        syncOnWifiOnly,
        compressUploads,
        backgroundSync,
        syncInterval,
        clearCacheOnExit,
      ];
}

/// Quiet hours model
@HiveType(typeId: 89)
class QuietHours extends Equatable {
  @HiveField(0)
  final bool enabled;
  
  @HiveField(1)
  final String startTime; // HH:mm format
  
  @HiveField(2)
  final String endTime; // HH:mm format
  
  @HiveField(3)
  final List<int> days; // 1-7 (Monday-Sunday)

  const QuietHours({
    this.enabled = false,
    this.startTime = '22:00',
    this.endTime = '08:00',
    this.days = const [1, 2, 3, 4, 5, 6, 7],
  });

  /// Check if current time is in quiet hours
  bool get isQuietTime {
    if (!enabled) return false;
    
    final now = DateTime.now();
    final currentDay = now.weekday;
    
    if (!days.contains(currentDay)) return false;
    
    final currentTime = '${now.hour.toString().padLeft(2, '0')}:${now.minute.toString().padLeft(2, '0')}';
    
    // Handle overnight quiet hours (e.g., 22:00 to 08:00)
    if (startTime.compareTo(endTime) > 0) {
      return currentTime.compareTo(startTime) >= 0 || currentTime.compareTo(endTime) <= 0;
    } else {
      return currentTime.compareTo(startTime) >= 0 && currentTime.compareTo(endTime) <= 0;
    }
  }

  factory QuietHours.fromJson(Map<String, dynamic> json) {
    return QuietHours(
      enabled: json['enabled'] as bool? ?? false,
      startTime: json['start_time'] as String? ?? '22:00',
      endTime: json['end_time'] as String? ?? '08:00',
      days: (json['days'] as List<dynamic>?)
          ?.map((day) => day as int)
          .toList() ?? [1, 2, 3, 4, 5, 6, 7],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'enabled': enabled,
      'start_time': startTime,
      'end_time': endTime,
      'days': days,
    };
  }

  QuietHours copyWith({
    bool? enabled,
    String? startTime,
    String? endTime,
    List<int>? days,
  }) {
    return QuietHours(
      enabled: enabled ?? this.enabled,
      startTime: startTime ?? this.startTime,
      endTime: endTime ?? this.endTime,
      days: days ?? this.days,
    );
  }

  @override
  List<Object?> get props => [enabled, startTime, endTime, days];
}

// Enums

@HiveType(typeId: 90)
enum AppLanguage {
  @HiveField(0)
  english('en', 'English'),
  @HiveField(1)
  spanish('es', 'Español'),
  @HiveField(2)
  french('fr', 'Français'),
  @HiveField(3)
  german('de', 'Deutsch'),
  @HiveField(4)
  italian('it', 'Italiano'),
  @HiveField(5)
  portuguese('pt', 'Português'),
  @HiveField(6)
  russian('ru', 'Русский'),
  @HiveField(7)
  chinese('zh', '中文'),
  @HiveField(8)
  japanese('ja', '日本語'),
  @HiveField(9)
  korean('ko', '한국어'),
  @HiveField(10)
  arabic('ar', 'العربية'),
  @HiveField(11)
  hindi('hi', 'हिन्दी');

  const AppLanguage(this.code, this.displayName);
  final String code;
  final String displayName;

  static AppLanguage fromString(String code) {
    return AppLanguage.values.firstWhere(
      (lang) => lang.code == code,
      orElse: () => AppLanguage.english,
    );
  }
}

@HiveType(typeId: 91)
enum AppTheme {
  @HiveField(0)
  light('light'),
  @HiveField(1)
  dark('dark'),
  @HiveField(2)
  system('system');

  const AppTheme(this.value);
  final String value;

  static AppTheme fromString(String value) {
    return AppTheme.values.firstWhere(
      (theme) => theme.value == value,
      orElse: () => AppTheme.system,
    );
  }
}

@HiveType(typeId: 92)
enum DateFormat {
  @HiveField(0)
  ddMmYyyy('dd/mm/yyyy'),
  @HiveField(1)
  mmDdYyyy('mm/dd/yyyy'),
  @HiveField(2)
  yyyyMmDd('yyyy-mm-dd'),
  @HiveField(3)
  ddMmmYyyy('dd MMM yyyy'),
  @HiveField(4)
  mmmDdYyyy('MMM dd, yyyy');

  const DateFormat(this.value);
  final String value;

  static DateFormat fromString(String value) {
    return DateFormat.values.firstWhere(
      (format) => format.value == value,
      orElse: () => DateFormat.ddMmYyyy,
    );
  }
}

@HiveType(typeId: 93)
enum TimeFormat {
  @HiveField(0)
  hour12('12h'),
  @HiveField(1)
  hour24('24h');

  const TimeFormat(this.value);
  final String value;

  static TimeFormat fromString(String value) {
    return TimeFormat.values.firstWhere(
      (format) => format.value == value,
      orElse: () => TimeFormat.hour24,
    );
  }
}

@HiveType(typeId: 94)
enum VideoQuality {
  @HiveField(0)
  low('low'),
  @HiveField(1)
  medium('medium'),
  @HiveField(2)
  high('high'),
  @HiveField(3)
  ultra('ultra'),
  @HiveField(4)
  auto('auto');

  const VideoQuality(this.value);
  final String value;

  static VideoQuality fromString(String value) {
    return VideoQuality.values.firstWhere(
      (quality) => quality.value == value,
      orElse: () => VideoQuality.auto,
    );
  }

  String get displayName {
    switch (this) {
      case VideoQuality.low:
        return 'Low (360p)';
      case VideoQuality.medium:
        return 'Medium (720p)';
      case VideoQuality.high:
        return 'High (1080p)';
      case VideoQuality.ultra:
        return 'Ultra (4K)';
      case VideoQuality.auto:
        return 'Auto';
    }
  }
}

@HiveType(typeId: 95)
enum ColorBlindType {
  @HiveField(0)
  none('none'),
  @HiveField(1)
  protanopia('protanopia'),
  @HiveField(2)
  deuteranopia('deuteranopia'),
  @HiveField(3)
  tritanopia('tritanopia'),
  @HiveField(4)
  achromatopsia('achromatopsia');

  const ColorBlindType(this.value);
  final String value;

  static ColorBlindType fromString(String value) {
    return ColorBlindType.values.firstWhere(
      (type) => type.value == value,
      orElse: () => ColorBlindType.none,
    );
  }

  String get displayName {
    switch (this) {
      case ColorBlindType.none:
        return 'None';
      case ColorBlindType.protanopia:
        return 'Protanopia (Red-blind)';
      case ColorBlindType.deuteranopia:
        return 'Deuteranopia (Green-blind)';
      case ColorBlindType.tritanopia:
        return 'Tritanopia (Blue-blind)';
      case ColorBlindType.achromatopsia:
        return 'Achromatopsia (Complete color blindness)';
    }
  }
}