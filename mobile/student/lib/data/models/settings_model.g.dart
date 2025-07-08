// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'settings_model.dart';

// **************************************************************************
// TypeAdapterGenerator
// **************************************************************************

class AppSettingsModelAdapter extends TypeAdapter<AppSettingsModel> {
  @override
  final int typeId = 80;

  @override
  AppSettingsModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return AppSettingsModel(
      userId: fields[0] as String,
      general: fields[1] as GeneralSettings,
      notifications: fields[2] as NotificationSettings,
      video: fields[3] as VideoSettings,
      downloads: fields[4] as DownloadSettings,
      privacy: fields[5] as PrivacySettings,
      accessibility: fields[6] as AccessibilitySettings,
      security: fields[7] as SecuritySettings,
      data: fields[8] as DataSettings,
      lastUpdated: fields[9] as DateTime,
      version: fields[10] as int,
    );
  }

  @override
  void write(BinaryWriter writer, AppSettingsModel obj) {
    writer
      ..writeByte(11)
      ..writeByte(0)
      ..write(obj.userId)
      ..writeByte(1)
      ..write(obj.general)
      ..writeByte(2)
      ..write(obj.notifications)
      ..writeByte(3)
      ..write(obj.video)
      ..writeByte(4)
      ..write(obj.downloads)
      ..writeByte(5)
      ..write(obj.privacy)
      ..writeByte(6)
      ..write(obj.accessibility)
      ..writeByte(7)
      ..write(obj.security)
      ..writeByte(8)
      ..write(obj.data)
      ..writeByte(9)
      ..write(obj.lastUpdated)
      ..writeByte(10)
      ..write(obj.version);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AppSettingsModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class GeneralSettingsAdapter extends TypeAdapter<GeneralSettings> {
  @override
  final int typeId = 81;

  @override
  GeneralSettings read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return GeneralSettings(
      language: fields[0] as AppLanguage,
      theme: fields[1] as AppTheme,
      isDarkMode: fields[2] as bool,
      useSystemTheme: fields[3] as bool,
      timeZone: fields[4] as String,
      dateFormat: fields[5] as DateFormat,
      timeFormat: fields[6] as TimeFormat,
      currency: fields[7] as String,
      showOnboarding: fields[8] as bool,
      enableAnalytics: fields[9] as bool,
      enableCrashReporting: fields[10] as bool,
      keepScreenOn: fields[11] as bool,
      enableHapticFeedback: fields[12] as bool,
      animationSpeed: fields[13] as double,
    );
  }

  @override
  void write(BinaryWriter writer, GeneralSettings obj) {
    writer
      ..writeByte(14)
      ..writeByte(0)
      ..write(obj.language)
      ..writeByte(1)
      ..write(obj.theme)
      ..writeByte(2)
      ..write(obj.isDarkMode)
      ..writeByte(3)
      ..write(obj.useSystemTheme)
      ..writeByte(4)
      ..write(obj.timeZone)
      ..writeByte(5)
      ..write(obj.dateFormat)
      ..writeByte(6)
      ..write(obj.timeFormat)
      ..writeByte(7)
      ..write(obj.currency)
      ..writeByte(8)
      ..write(obj.showOnboarding)
      ..writeByte(9)
      ..write(obj.enableAnalytics)
      ..writeByte(10)
      ..write(obj.enableCrashReporting)
      ..writeByte(11)
      ..write(obj.keepScreenOn)
      ..writeByte(12)
      ..write(obj.enableHapticFeedback)
      ..writeByte(13)
      ..write(obj.animationSpeed);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is GeneralSettingsAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class NotificationSettingsAdapter extends TypeAdapter<NotificationSettings> {
  @override
  final int typeId = 82;

  @override
  NotificationSettings read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return NotificationSettings(
      pushNotifications: fields[0] as bool,
      emailNotifications: fields[1] as bool,
      smsNotifications: fields[2] as bool,
      courseUpdates: fields[3] as bool,
      assignmentReminders: fields[4] as bool,
      quizReminders: fields[5] as bool,
      promotionalOffers: fields[6] as bool,
      systemUpdates: fields[7] as bool,
      socialInteractions: fields[8] as bool,
      achievementUnlocks: fields[9] as bool,
      studyReminders: fields[10] as bool,
      weeklyProgress: fields[11] as bool,
      sound: fields[12] as bool,
      vibration: fields[13] as bool,
      showOnLockScreen: fields[14] as bool,
      groupSimilar: fields[15] as bool,
      dailyLimit: fields[16] as int,
      quietHours: fields[17] as QuietHours?,
    );
  }

  @override
  void write(BinaryWriter writer, NotificationSettings obj) {
    writer
      ..writeByte(18)
      ..writeByte(0)
      ..write(obj.pushNotifications)
      ..writeByte(1)
      ..write(obj.emailNotifications)
      ..writeByte(2)
      ..write(obj.smsNotifications)
      ..writeByte(3)
      ..write(obj.courseUpdates)
      ..writeByte(4)
      ..write(obj.assignmentReminders)
      ..writeByte(5)
      ..write(obj.quizReminders)
      ..writeByte(6)
      ..write(obj.promotionalOffers)
      ..writeByte(7)
      ..write(obj.systemUpdates)
      ..writeByte(8)
      ..write(obj.socialInteractions)
      ..writeByte(9)
      ..write(obj.achievementUnlocks)
      ..writeByte(10)
      ..write(obj.studyReminders)
      ..writeByte(11)
      ..write(obj.weeklyProgress)
      ..writeByte(12)
      ..write(obj.sound)
      ..writeByte(13)
      ..write(obj.vibration)
      ..writeByte(14)
      ..write(obj.showOnLockScreen)
      ..writeByte(15)
      ..write(obj.groupSimilar)
      ..writeByte(16)
      ..write(obj.dailyLimit)
      ..writeByte(17)
      ..write(obj.quietHours);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is NotificationSettingsAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class VideoSettingsAdapter extends TypeAdapter<VideoSettings> {
  @override
  final int typeId = 83;

  @override
  VideoSettings read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return VideoSettings(
      defaultQuality: fields[0] as VideoQuality,
      autoPlay: fields[1] as bool,
      autoPlayNextLesson: fields[2] as bool,
      playbackSpeed: fields[3] as double,
      showSubtitles: fields[4] as bool,
      subtitleLanguage: fields[5] as String,
      subtitleSize: fields[6] as double,
      pictureInPicture: fields[7] as bool,
      backgroundPlayback: fields[8] as bool,
      skipIntro: fields[9] as bool,
      skipOutro: fields[10] as bool,
      skipIntroSeconds: fields[11] as int,
      skipOutroSeconds: fields[12] as int,
      rememberPosition: fields[13] as bool,
      showThumbnails: fields[14] as bool,
      gestureControls: fields[15] as bool,
      brightness: fields[16] as double,
      volume: fields[17] as double,
    );
  }

  @override
  void write(BinaryWriter writer, VideoSettings obj) {
    writer
      ..writeByte(18)
      ..writeByte(0)
      ..write(obj.defaultQuality)
      ..writeByte(1)
      ..write(obj.autoPlay)
      ..writeByte(2)
      ..write(obj.autoPlayNextLesson)
      ..writeByte(3)
      ..write(obj.playbackSpeed)
      ..writeByte(4)
      ..write(obj.showSubtitles)
      ..writeByte(5)
      ..write(obj.subtitleLanguage)
      ..writeByte(6)
      ..write(obj.subtitleSize)
      ..writeByte(7)
      ..write(obj.pictureInPicture)
      ..writeByte(8)
      ..write(obj.backgroundPlayback)
      ..writeByte(9)
      ..write(obj.skipIntro)
      ..writeByte(10)
      ..write(obj.skipOutro)
      ..writeByte(11)
      ..write(obj.skipIntroSeconds)
      ..writeByte(12)
      ..write(obj.skipOutroSeconds)
      ..writeByte(13)
      ..write(obj.rememberPosition)
      ..writeByte(14)
      ..write(obj.showThumbnails)
      ..writeByte(15)
      ..write(obj.gestureControls)
      ..writeByte(16)
      ..write(obj.brightness)
      ..writeByte(17)
      ..write(obj.volume);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is VideoSettingsAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class DownloadSettingsAdapter extends TypeAdapter<DownloadSettings> {
  @override
  final int typeId = 84;

  @override
  DownloadSettings read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return DownloadSettings(
      autoDownload: fields[0] as bool,
      wifiOnly: fields[1] as bool,
      downloadQuality: fields[2] as VideoQuality,
      maxConcurrentDownloads: fields[3] as int,
      downloadSubtitles: fields[4] as bool,
      downloadThumbnails: fields[5] as bool,
      downloadPath: fields[6] as String,
      maxStorageGB: fields[7] as int,
      deleteWatched: fields[8] as bool,
      deleteAfterDays: fields[9] as int,
      pauseOnLowBattery: fields[10] as bool,
      lowBatteryThreshold: fields[11] as int,
      pauseOnLowStorage: fields[12] as bool,
      lowStorageThresholdMB: fields[13] as int,
    );
  }

  @override
  void write(BinaryWriter writer, DownloadSettings obj) {
    writer
      ..writeByte(14)
      ..writeByte(0)
      ..write(obj.autoDownload)
      ..writeByte(1)
      ..write(obj.wifiOnly)
      ..writeByte(2)
      ..write(obj.downloadQuality)
      ..writeByte(3)
      ..write(obj.maxConcurrentDownloads)
      ..writeByte(4)
      ..write(obj.downloadSubtitles)
      ..writeByte(5)
      ..write(obj.downloadThumbnails)
      ..writeByte(6)
      ..write(obj.downloadPath)
      ..writeByte(7)
      ..write(obj.maxStorageGB)
      ..writeByte(8)
      ..write(obj.deleteWatched)
      ..writeByte(9)
      ..write(obj.deleteAfterDays)
      ..writeByte(10)
      ..write(obj.pauseOnLowBattery)
      ..writeByte(11)
      ..write(obj.lowBatteryThreshold)
      ..writeByte(12)
      ..write(obj.pauseOnLowStorage)
      ..writeByte(13)
      ..write(obj.lowStorageThresholdMB);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is DownloadSettingsAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class PrivacySettingsAdapter extends TypeAdapter<PrivacySettings> {
  @override
  final int typeId = 85;

  @override
  PrivacySettings read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return PrivacySettings(
      profileVisibility: fields[0] as bool,
      showProgress: fields[1] as bool,
      showAchievements: fields[2] as bool,
      allowMessages: fields[3] as bool,
      allowFriendRequests: fields[4] as bool,
      shareActivity: fields[5] as bool,
      dataCollection: fields[6] as bool,
      personalizedAds: fields[7] as bool,
      locationTracking: fields[8] as bool,
      usageAnalytics: fields[9] as bool,
    );
  }

  @override
  void write(BinaryWriter writer, PrivacySettings obj) {
    writer
      ..writeByte(10)
      ..writeByte(0)
      ..write(obj.profileVisibility)
      ..writeByte(1)
      ..write(obj.showProgress)
      ..writeByte(2)
      ..write(obj.showAchievements)
      ..writeByte(3)
      ..write(obj.allowMessages)
      ..writeByte(4)
      ..write(obj.allowFriendRequests)
      ..writeByte(5)
      ..write(obj.shareActivity)
      ..writeByte(6)
      ..write(obj.dataCollection)
      ..writeByte(7)
      ..write(obj.personalizedAds)
      ..writeByte(8)
      ..write(obj.locationTracking)
      ..writeByte(9)
      ..write(obj.usageAnalytics);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is PrivacySettingsAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class AccessibilitySettingsAdapter extends TypeAdapter<AccessibilitySettings> {
  @override
  final int typeId = 86;

  @override
  AccessibilitySettings read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return AccessibilitySettings(
      fontSize: fields[0] as double,
      highContrast: fields[1] as bool,
      reduceMotion: fields[2] as bool,
      screenReader: fields[3] as bool,
      voiceOver: fields[4] as bool,
      largeText: fields[5] as bool,
      boldText: fields[6] as bool,
      colorBlindSupport: fields[7] as bool,
      colorBlindType: fields[8] as ColorBlindType,
      focusIndicator: fields[9] as bool,
      keyboardNavigation: fields[10] as bool,
    );
  }

  @override
  void write(BinaryWriter writer, AccessibilitySettings obj) {
    writer
      ..writeByte(11)
      ..writeByte(0)
      ..write(obj.fontSize)
      ..writeByte(1)
      ..write(obj.highContrast)
      ..writeByte(2)
      ..write(obj.reduceMotion)
      ..writeByte(3)
      ..write(obj.screenReader)
      ..writeByte(4)
      ..write(obj.voiceOver)
      ..writeByte(5)
      ..write(obj.largeText)
      ..writeByte(6)
      ..write(obj.boldText)
      ..writeByte(7)
      ..write(obj.colorBlindSupport)
      ..writeByte(8)
      ..write(obj.colorBlindType)
      ..writeByte(9)
      ..write(obj.focusIndicator)
      ..writeByte(10)
      ..write(obj.keyboardNavigation);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AccessibilitySettingsAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class SecuritySettingsAdapter extends TypeAdapter<SecuritySettings> {
  @override
  final int typeId = 87;

  @override
  SecuritySettings read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return SecuritySettings(
      biometricAuth: fields[0] as bool,
      pinAuth: fields[1] as bool,
      autoLock: fields[2] as bool,
      autoLockMinutes: fields[3] as int,
      twoFactorAuth: fields[4] as bool,
      sessionTimeout: fields[5] as bool,
      sessionTimeoutMinutes: fields[6] as int,
      deviceTrust: fields[7] as bool,
      loginNotifications: fields[8] as bool,
      suspiciousActivityAlerts: fields[9] as bool,
    );
  }

  @override
  void write(BinaryWriter writer, SecuritySettings obj) {
    writer
      ..writeByte(10)
      ..writeByte(0)
      ..write(obj.biometricAuth)
      ..writeByte(1)
      ..write(obj.pinAuth)
      ..writeByte(2)
      ..write(obj.autoLock)
      ..writeByte(3)
      ..write(obj.autoLockMinutes)
      ..writeByte(4)
      ..write(obj.twoFactorAuth)
      ..writeByte(5)
      ..write(obj.sessionTimeout)
      ..writeByte(6)
      ..write(obj.sessionTimeoutMinutes)
      ..writeByte(7)
      ..write(obj.deviceTrust)
      ..writeByte(8)
      ..write(obj.loginNotifications)
      ..writeByte(9)
      ..write(obj.suspiciousActivityAlerts);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is SecuritySettingsAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class DataSettingsAdapter extends TypeAdapter<DataSettings> {
  @override
  final int typeId = 88;

  @override
  DataSettings read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return DataSettings(
      dataSaver: fields[0] as bool,
      preloadContent: fields[1] as bool,
      cacheVideos: fields[2] as bool,
      cacheSize: fields[3] as int,
      autoSync: fields[4] as bool,
      syncOnWifiOnly: fields[5] as bool,
      compressUploads: fields[6] as bool,
      backgroundSync: fields[7] as bool,
      syncInterval: fields[8] as int,
      clearCacheOnExit: fields[9] as bool,
    );
  }

  @override
  void write(BinaryWriter writer, DataSettings obj) {
    writer
      ..writeByte(10)
      ..writeByte(0)
      ..write(obj.dataSaver)
      ..writeByte(1)
      ..write(obj.preloadContent)
      ..writeByte(2)
      ..write(obj.cacheVideos)
      ..writeByte(3)
      ..write(obj.cacheSize)
      ..writeByte(4)
      ..write(obj.autoSync)
      ..writeByte(5)
      ..write(obj.syncOnWifiOnly)
      ..writeByte(6)
      ..write(obj.compressUploads)
      ..writeByte(7)
      ..write(obj.backgroundSync)
      ..writeByte(8)
      ..write(obj.syncInterval)
      ..writeByte(9)
      ..write(obj.clearCacheOnExit);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is DataSettingsAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class QuietHoursAdapter extends TypeAdapter<QuietHours> {
  @override
  final int typeId = 89;

  @override
  QuietHours read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return QuietHours(
      enabled: fields[0] as bool,
      startTime: fields[1] as String,
      endTime: fields[2] as String,
      days: (fields[3] as List).cast<int>(),
    );
  }

  @override
  void write(BinaryWriter writer, QuietHours obj) {
    writer
      ..writeByte(4)
      ..writeByte(0)
      ..write(obj.enabled)
      ..writeByte(1)
      ..write(obj.startTime)
      ..writeByte(2)
      ..write(obj.endTime)
      ..writeByte(3)
      ..write(obj.days);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is QuietHoursAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class AppLanguageAdapter extends TypeAdapter<AppLanguage> {
  @override
  final int typeId = 90;

  @override
  AppLanguage read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return AppLanguage.english;
      case 1:
        return AppLanguage.spanish;
      case 2:
        return AppLanguage.french;
      case 3:
        return AppLanguage.german;
      case 4:
        return AppLanguage.italian;
      case 5:
        return AppLanguage.portuguese;
      case 6:
        return AppLanguage.russian;
      case 7:
        return AppLanguage.chinese;
      case 8:
        return AppLanguage.japanese;
      case 9:
        return AppLanguage.korean;
      case 10:
        return AppLanguage.arabic;
      case 11:
        return AppLanguage.hindi;
      default:
        return AppLanguage.english;
    }
  }

  @override
  void write(BinaryWriter writer, AppLanguage obj) {
    switch (obj) {
      case AppLanguage.english:
        writer.writeByte(0);
        break;
      case AppLanguage.spanish:
        writer.writeByte(1);
        break;
      case AppLanguage.french:
        writer.writeByte(2);
        break;
      case AppLanguage.german:
        writer.writeByte(3);
        break;
      case AppLanguage.italian:
        writer.writeByte(4);
        break;
      case AppLanguage.portuguese:
        writer.writeByte(5);
        break;
      case AppLanguage.russian:
        writer.writeByte(6);
        break;
      case AppLanguage.chinese:
        writer.writeByte(7);
        break;
      case AppLanguage.japanese:
        writer.writeByte(8);
        break;
      case AppLanguage.korean:
        writer.writeByte(9);
        break;
      case AppLanguage.arabic:
        writer.writeByte(10);
        break;
      case AppLanguage.hindi:
        writer.writeByte(11);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AppLanguageAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class AppThemeAdapter extends TypeAdapter<AppTheme> {
  @override
  final int typeId = 91;

  @override
  AppTheme read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return AppTheme.light;
      case 1:
        return AppTheme.dark;
      case 2:
        return AppTheme.system;
      default:
        return AppTheme.light;
    }
  }

  @override
  void write(BinaryWriter writer, AppTheme obj) {
    switch (obj) {
      case AppTheme.light:
        writer.writeByte(0);
        break;
      case AppTheme.dark:
        writer.writeByte(1);
        break;
      case AppTheme.system:
        writer.writeByte(2);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AppThemeAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class DateFormatAdapter extends TypeAdapter<DateFormat> {
  @override
  final int typeId = 92;

  @override
  DateFormat read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return DateFormat.ddMmYyyy;
      case 1:
        return DateFormat.mmDdYyyy;
      case 2:
        return DateFormat.yyyyMmDd;
      case 3:
        return DateFormat.ddMmmYyyy;
      case 4:
        return DateFormat.mmmDdYyyy;
      default:
        return DateFormat.ddMmYyyy;
    }
  }

  @override
  void write(BinaryWriter writer, DateFormat obj) {
    switch (obj) {
      case DateFormat.ddMmYyyy:
        writer.writeByte(0);
        break;
      case DateFormat.mmDdYyyy:
        writer.writeByte(1);
        break;
      case DateFormat.yyyyMmDd:
        writer.writeByte(2);
        break;
      case DateFormat.ddMmmYyyy:
        writer.writeByte(3);
        break;
      case DateFormat.mmmDdYyyy:
        writer.writeByte(4);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is DateFormatAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class TimeFormatAdapter extends TypeAdapter<TimeFormat> {
  @override
  final int typeId = 93;

  @override
  TimeFormat read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return TimeFormat.hour12;
      case 1:
        return TimeFormat.hour24;
      default:
        return TimeFormat.hour12;
    }
  }

  @override
  void write(BinaryWriter writer, TimeFormat obj) {
    switch (obj) {
      case TimeFormat.hour12:
        writer.writeByte(0);
        break;
      case TimeFormat.hour24:
        writer.writeByte(1);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is TimeFormatAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class VideoQualityAdapter extends TypeAdapter<VideoQuality> {
  @override
  final int typeId = 94;

  @override
  VideoQuality read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return VideoQuality.low;
      case 1:
        return VideoQuality.medium;
      case 2:
        return VideoQuality.high;
      case 3:
        return VideoQuality.ultra;
      case 4:
        return VideoQuality.auto;
      default:
        return VideoQuality.low;
    }
  }

  @override
  void write(BinaryWriter writer, VideoQuality obj) {
    switch (obj) {
      case VideoQuality.low:
        writer.writeByte(0);
        break;
      case VideoQuality.medium:
        writer.writeByte(1);
        break;
      case VideoQuality.high:
        writer.writeByte(2);
        break;
      case VideoQuality.ultra:
        writer.writeByte(3);
        break;
      case VideoQuality.auto:
        writer.writeByte(4);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is VideoQualityAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class ColorBlindTypeAdapter extends TypeAdapter<ColorBlindType> {
  @override
  final int typeId = 95;

  @override
  ColorBlindType read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return ColorBlindType.none;
      case 1:
        return ColorBlindType.protanopia;
      case 2:
        return ColorBlindType.deuteranopia;
      case 3:
        return ColorBlindType.tritanopia;
      case 4:
        return ColorBlindType.achromatopsia;
      default:
        return ColorBlindType.none;
    }
  }

  @override
  void write(BinaryWriter writer, ColorBlindType obj) {
    switch (obj) {
      case ColorBlindType.none:
        writer.writeByte(0);
        break;
      case ColorBlindType.protanopia:
        writer.writeByte(1);
        break;
      case ColorBlindType.deuteranopia:
        writer.writeByte(2);
        break;
      case ColorBlindType.tritanopia:
        writer.writeByte(3);
        break;
      case ColorBlindType.achromatopsia:
        writer.writeByte(4);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is ColorBlindTypeAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}
