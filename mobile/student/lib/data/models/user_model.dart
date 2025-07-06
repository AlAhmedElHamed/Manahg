import 'package:equatable/equatable.dart';
import 'package:hive/hive.dart';

// part 'user_model.g.dart';

/// User profile model
@HiveType(typeId: 0)
class UserModel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String email;
  
  @HiveField(2)
  final String? firstName;
  
  @HiveField(3)
  final String? lastName;
  
  @HiveField(4)
  final String? username;
  
  @HiveField(5)
  final String? phoneNumber;
  
  @HiveField(6)
  final String? profileImageUrl;
  
  @HiveField(7)
  final String? bio;
  
  @HiveField(8)
  final DateTime? dateOfBirth;
  
  @HiveField(9)
  final String? gender;
  
  @HiveField(10)
  final String? country;
  
  @HiveField(11)
  final String? city;
  
  @HiveField(12)
  final String? timezone;
  
  @HiveField(13)
  final String? language;
  
  @HiveField(14)
  final bool isEmailVerified;
  
  @HiveField(15)
  final bool isPhoneVerified;
  
  @HiveField(16)
  final bool isActive;
  
  @HiveField(17)
  final UserRole role;
  
  @HiveField(18)
  final UserSubscription? subscription;
  
  @HiveField(19)
  final UserPreferences preferences;
  
  @HiveField(20)
  final UserStats stats;
  
  @HiveField(21)
  final List<String> interests;
  
  @HiveField(22)
  final List<String> skills;
  
  @HiveField(23)
  final DateTime createdAt;
  
  @HiveField(24)
  final DateTime updatedAt;
  
  @HiveField(25)
  final DateTime? lastLoginAt;

  const UserModel({
    required this.id,
    required this.email,
    this.firstName,
    this.lastName,
    this.username,
    this.phoneNumber,
    this.profileImageUrl,
    this.bio,
    this.dateOfBirth,
    this.gender,
    this.country,
    this.city,
    this.timezone,
    this.language,
    this.isEmailVerified = false,
    this.isPhoneVerified = false,
    this.isActive = true,
    this.role = UserRole.student,
    this.subscription,
    this.preferences = const UserPreferences(),
    this.stats = const UserStats(),
    this.interests = const [],
    this.skills = const [],
    required this.createdAt,
    required this.updatedAt,
    this.lastLoginAt,
  });

  /// Get full name
  String get fullName {
    if (firstName != null && lastName != null) {
      return '$firstName $lastName';
    }
    return firstName ?? lastName ?? username ?? email;
  }

  /// Get display name
  String get displayName {
    return username ?? fullName;
  }

  /// Get initials for avatar
  String get initials {
    if (firstName != null && lastName != null) {
      return '${firstName![0]}${lastName![0]}'.toUpperCase();
    }
    final name = displayName;
    if (name.length >= 2) {
      return name.substring(0, 2).toUpperCase();
    }
    return name.substring(0, 1).toUpperCase();
  }

  /// Check if profile is complete
  bool get isProfileComplete {
    return firstName != null &&
        lastName != null &&
        phoneNumber != null &&
        dateOfBirth != null &&
        country != null;
  }

  /// Get age from date of birth
  int? get age {
    if (dateOfBirth == null) return null;
    final now = DateTime.now();
    int age = now.year - dateOfBirth!.year;
    if (now.month < dateOfBirth!.month ||
        (now.month == dateOfBirth!.month && now.day < dateOfBirth!.day)) {
      age--;
    }
    return age;
  }

  /// Check if user has premium subscription
  bool get isPremium {
    return subscription?.isPremium ?? false;
  }

  /// Check if subscription is active
  bool get hasActiveSubscription {
    return subscription?.isActive ?? false;
  }

  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      id: json['id'] as String,
      email: json['email'] as String,
      firstName: json['first_name'] as String?,
      lastName: json['last_name'] as String?,
      username: json['username'] as String?,
      phoneNumber: json['phone_number'] as String?,
      profileImageUrl: json['profile_image_url'] as String?,
      bio: json['bio'] as String?,
      dateOfBirth: json['date_of_birth'] != null
          ? DateTime.parse(json['date_of_birth'] as String)
          : null,
      gender: json['gender'] as String?,
      country: json['country'] as String?,
      city: json['city'] as String?,
      timezone: json['timezone'] as String?,
      language: json['language'] as String?,
      isEmailVerified: json['is_email_verified'] as bool? ?? false,
      isPhoneVerified: json['is_phone_verified'] as bool? ?? false,
      isActive: json['is_active'] as bool? ?? true,
      role: UserRole.fromString(json['role'] as String? ?? 'student'),
      subscription: json['subscription'] != null
          ? UserSubscription.fromJson(json['subscription'] as Map<String, dynamic>)
          : null,
      preferences: json['preferences'] != null
          ? UserPreferences.fromJson(json['preferences'] as Map<String, dynamic>)
          : const UserPreferences(),
      stats: json['stats'] != null
          ? UserStats.fromJson(json['stats'] as Map<String, dynamic>)
          : const UserStats(),
      interests: (json['interests'] as List<dynamic>?)?.cast<String>() ?? [],
      skills: (json['skills'] as List<dynamic>?)?.cast<String>() ?? [],
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: DateTime.parse(json['updated_at'] as String),
      lastLoginAt: json['last_login_at'] != null
          ? DateTime.parse(json['last_login_at'] as String)
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'email': email,
      'first_name': firstName,
      'last_name': lastName,
      'username': username,
      'phone_number': phoneNumber,
      'profile_image_url': profileImageUrl,
      'bio': bio,
      'date_of_birth': dateOfBirth?.toIso8601String(),
      'gender': gender,
      'country': country,
      'city': city,
      'timezone': timezone,
      'language': language,
      'is_email_verified': isEmailVerified,
      'is_phone_verified': isPhoneVerified,
      'is_active': isActive,
      'role': role.value,
      'subscription': subscription?.toJson(),
      'preferences': preferences.toJson(),
      'stats': stats.toJson(),
      'interests': interests,
      'skills': skills,
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
      'last_login_at': lastLoginAt?.toIso8601String(),
    };
  }

  UserModel copyWith({
    String? id,
    String? email,
    String? firstName,
    String? lastName,
    String? username,
    String? phoneNumber,
    String? profileImageUrl,
    String? bio,
    DateTime? dateOfBirth,
    String? gender,
    String? country,
    String? city,
    String? timezone,
    String? language,
    bool? isEmailVerified,
    bool? isPhoneVerified,
    bool? isActive,
    UserRole? role,
    UserSubscription? subscription,
    UserPreferences? preferences,
    UserStats? stats,
    List<String>? interests,
    List<String>? skills,
    DateTime? createdAt,
    DateTime? updatedAt,
    DateTime? lastLoginAt,
  }) {
    return UserModel(
      id: id ?? this.id,
      email: email ?? this.email,
      firstName: firstName ?? this.firstName,
      lastName: lastName ?? this.lastName,
      username: username ?? this.username,
      phoneNumber: phoneNumber ?? this.phoneNumber,
      profileImageUrl: profileImageUrl ?? this.profileImageUrl,
      bio: bio ?? this.bio,
      dateOfBirth: dateOfBirth ?? this.dateOfBirth,
      gender: gender ?? this.gender,
      country: country ?? this.country,
      city: city ?? this.city,
      timezone: timezone ?? this.timezone,
      language: language ?? this.language,
      isEmailVerified: isEmailVerified ?? this.isEmailVerified,
      isPhoneVerified: isPhoneVerified ?? this.isPhoneVerified,
      isActive: isActive ?? this.isActive,
      role: role ?? this.role,
      subscription: subscription ?? this.subscription,
      preferences: preferences ?? this.preferences,
      stats: stats ?? this.stats,
      interests: interests ?? this.interests,
      skills: skills ?? this.skills,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      lastLoginAt: lastLoginAt ?? this.lastLoginAt,
    );
  }

  @override
  List<Object?> get props => [
        id,
        email,
        firstName,
        lastName,
        username,
        phoneNumber,
        profileImageUrl,
        bio,
        dateOfBirth,
        gender,
        country,
        city,
        timezone,
        language,
        isEmailVerified,
        isPhoneVerified,
        isActive,
        role,
        subscription,
        preferences,
        stats,
        interests,
        skills,
        createdAt,
        updatedAt,
        lastLoginAt,
      ];
}

/// User role enum
@HiveType(typeId: 1)
enum UserRole {
  @HiveField(0)
  student('student'),
  @HiveField(1)
  instructor('instructor'),
  @HiveField(2)
  admin('admin');

  const UserRole(this.value);
  final String value;

  static UserRole fromString(String value) {
    return UserRole.values.firstWhere(
      (role) => role.value == value,
      orElse: () => UserRole.student,
    );
  }
}

/// User subscription model
@HiveType(typeId: 2)
class UserSubscription extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final SubscriptionPlan plan;
  
  @HiveField(2)
  final SubscriptionStatus status;
  
  @HiveField(3)
  final DateTime startDate;
  
  @HiveField(4)
  final DateTime? endDate;
  
  @HiveField(5)
  final DateTime? trialEndDate;
  
  @HiveField(6)
  final bool autoRenew;
  
  @HiveField(7)
  final double price;
  
  @HiveField(8)
  final String currency;
  
  @HiveField(9)
  final String? paymentMethod;

  const UserSubscription({
    required this.id,
    required this.plan,
    required this.status,
    required this.startDate,
    this.endDate,
    this.trialEndDate,
    this.autoRenew = true,
    required this.price,
    this.currency = 'USD',
    this.paymentMethod,
  });

  /// Check if subscription is premium
  bool get isPremium => plan != SubscriptionPlan.free;

  /// Check if subscription is active
  bool get isActive {
    return status == SubscriptionStatus.active &&
        (endDate == null || endDate!.isAfter(DateTime.now()));
  }

  /// Check if in trial period
  bool get isInTrial {
    return trialEndDate != null && trialEndDate!.isAfter(DateTime.now());
  }

  /// Get days remaining
  int? get daysRemaining {
    if (endDate == null) return null;
    final now = DateTime.now();
    if (endDate!.isBefore(now)) return 0;
    return endDate!.difference(now).inDays;
  }

  factory UserSubscription.fromJson(Map<String, dynamic> json) {
    return UserSubscription(
      id: json['id'] as String,
      plan: SubscriptionPlan.fromString(json['plan'] as String),
      status: SubscriptionStatus.fromString(json['status'] as String),
      startDate: DateTime.parse(json['start_date'] as String),
      endDate: json['end_date'] != null
          ? DateTime.parse(json['end_date'] as String)
          : null,
      trialEndDate: json['trial_end_date'] != null
          ? DateTime.parse(json['trial_end_date'] as String)
          : null,
      autoRenew: json['auto_renew'] as bool? ?? true,
      price: (json['price'] as num).toDouble(),
      currency: json['currency'] as String? ?? 'USD',
      paymentMethod: json['payment_method'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'plan': plan.value,
      'status': status.value,
      'start_date': startDate.toIso8601String(),
      'end_date': endDate?.toIso8601String(),
      'trial_end_date': trialEndDate?.toIso8601String(),
      'auto_renew': autoRenew,
      'price': price,
      'currency': currency,
      'payment_method': paymentMethod,
    };
  }

  @override
  List<Object?> get props => [
        id,
        plan,
        status,
        startDate,
        endDate,
        trialEndDate,
        autoRenew,
        price,
        currency,
        paymentMethod,
      ];
}

/// Subscription plan enum
@HiveType(typeId: 3)
enum SubscriptionPlan {
  @HiveField(0)
  free('free'),
  @HiveField(1)
  basic('basic'),
  @HiveField(2)
  premium('premium'),
  @HiveField(3)
  pro('pro');

  const SubscriptionPlan(this.value);
  final String value;

  static SubscriptionPlan fromString(String value) {
    return SubscriptionPlan.values.firstWhere(
      (plan) => plan.value == value,
      orElse: () => SubscriptionPlan.free,
    );
  }
}

/// Subscription status enum
@HiveType(typeId: 4)
enum SubscriptionStatus {
  @HiveField(0)
  active('active'),
  @HiveField(1)
  inactive('inactive'),
  @HiveField(2)
  cancelled('cancelled'),
  @HiveField(3)
  expired('expired'),
  @HiveField(4)
  trial('trial');

  const SubscriptionStatus(this.value);
  final String value;

  static SubscriptionStatus fromString(String value) {
    return SubscriptionStatus.values.firstWhere(
      (status) => status.value == value,
      orElse: () => SubscriptionStatus.inactive,
    );
  }
}

/// User preferences model
@HiveType(typeId: 5)
class UserPreferences extends Equatable {
  @HiveField(0)
  final bool notificationsEnabled;
  
  @HiveField(1)
  final bool emailNotifications;
  
  @HiveField(2)
  final bool pushNotifications;
  
  @HiveField(3)
  final bool courseReminders;
  
  @HiveField(4)
  final bool achievementNotifications;
  
  @HiveField(5)
  final bool marketingEmails;
  
  @HiveField(6)
  final String theme;
  
  @HiveField(7)
  final String language;
  
  @HiveField(8)
  final bool autoPlayVideos;
  
  @HiveField(9)
  final String videoQuality;
  
  @HiveField(10)
  final double playbackSpeed;
  
  @HiveField(11)
  final bool downloadOnWifiOnly;
  
  @HiveField(12)
  final bool offlineMode;
  
  @HiveField(13)
  final bool biometricAuth;

  const UserPreferences({
    this.notificationsEnabled = true,
    this.emailNotifications = true,
    this.pushNotifications = true,
    this.courseReminders = true,
    this.achievementNotifications = true,
    this.marketingEmails = false,
    this.theme = 'system',
    this.language = 'en',
    this.autoPlayVideos = true,
    this.videoQuality = 'auto',
    this.playbackSpeed = 1.0,
    this.downloadOnWifiOnly = true,
    this.offlineMode = false,
    this.biometricAuth = false,
  });

  factory UserPreferences.fromJson(Map<String, dynamic> json) {
    return UserPreferences(
      notificationsEnabled: json['notifications_enabled'] as bool? ?? true,
      emailNotifications: json['email_notifications'] as bool? ?? true,
      pushNotifications: json['push_notifications'] as bool? ?? true,
      courseReminders: json['course_reminders'] as bool? ?? true,
      achievementNotifications: json['achievement_notifications'] as bool? ?? true,
      marketingEmails: json['marketing_emails'] as bool? ?? false,
      theme: json['theme'] as String? ?? 'system',
      language: json['language'] as String? ?? 'en',
      autoPlayVideos: json['auto_play_videos'] as bool? ?? true,
      videoQuality: json['video_quality'] as String? ?? 'auto',
      playbackSpeed: (json['playback_speed'] as num?)?.toDouble() ?? 1.0,
      downloadOnWifiOnly: json['download_on_wifi_only'] as bool? ?? true,
      offlineMode: json['offline_mode'] as bool? ?? false,
      biometricAuth: json['biometric_auth'] as bool? ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'notifications_enabled': notificationsEnabled,
      'email_notifications': emailNotifications,
      'push_notifications': pushNotifications,
      'course_reminders': courseReminders,
      'achievement_notifications': achievementNotifications,
      'marketing_emails': marketingEmails,
      'theme': theme,
      'language': language,
      'auto_play_videos': autoPlayVideos,
      'video_quality': videoQuality,
      'playback_speed': playbackSpeed,
      'download_on_wifi_only': downloadOnWifiOnly,
      'offline_mode': offlineMode,
      'biometric_auth': biometricAuth,
    };
  }

  UserPreferences copyWith({
    bool? notificationsEnabled,
    bool? emailNotifications,
    bool? pushNotifications,
    bool? courseReminders,
    bool? achievementNotifications,
    bool? marketingEmails,
    String? theme,
    String? language,
    bool? autoPlayVideos,
    String? videoQuality,
    double? playbackSpeed,
    bool? downloadOnWifiOnly,
    bool? offlineMode,
    bool? biometricAuth,
  }) {
    return UserPreferences(
      notificationsEnabled: notificationsEnabled ?? this.notificationsEnabled,
      emailNotifications: emailNotifications ?? this.emailNotifications,
      pushNotifications: pushNotifications ?? this.pushNotifications,
      courseReminders: courseReminders ?? this.courseReminders,
      achievementNotifications: achievementNotifications ?? this.achievementNotifications,
      marketingEmails: marketingEmails ?? this.marketingEmails,
      theme: theme ?? this.theme,
      language: language ?? this.language,
      autoPlayVideos: autoPlayVideos ?? this.autoPlayVideos,
      videoQuality: videoQuality ?? this.videoQuality,
      playbackSpeed: playbackSpeed ?? this.playbackSpeed,
      downloadOnWifiOnly: downloadOnWifiOnly ?? this.downloadOnWifiOnly,
      offlineMode: offlineMode ?? this.offlineMode,
      biometricAuth: biometricAuth ?? this.biometricAuth,
    );
  }

  @override
  List<Object?> get props => [
        notificationsEnabled,
        emailNotifications,
        pushNotifications,
        courseReminders,
        achievementNotifications,
        marketingEmails,
        theme,
        language,
        autoPlayVideos,
        videoQuality,
        playbackSpeed,
        downloadOnWifiOnly,
        offlineMode,
        biometricAuth,
      ];
}

/// User statistics model
@HiveType(typeId: 6)
class UserStats extends Equatable {
  @HiveField(0)
  final int coursesEnrolled;
  
  @HiveField(1)
  final int coursesCompleted;
  
  @HiveField(2)
  final int lessonsCompleted;
  
  @HiveField(3)
  final int quizzesCompleted;
  
  @HiveField(4)
  final int certificatesEarned;
  
  @HiveField(5)
  final int totalStudyTime; // in minutes
  
  @HiveField(6)
  final int currentStreak;
  
  @HiveField(7)
  final int longestStreak;
  
  @HiveField(8)
  final int totalPoints;
  
  @HiveField(9)
  final int level;
  
  @HiveField(10)
  final double averageQuizScore;
  
  @HiveField(11)
  final DateTime? lastActivityDate;

  const UserStats({
    this.coursesEnrolled = 0,
    this.coursesCompleted = 0,
    this.lessonsCompleted = 0,
    this.quizzesCompleted = 0,
    this.certificatesEarned = 0,
    this.totalStudyTime = 0,
    this.currentStreak = 0,
    this.longestStreak = 0,
    this.totalPoints = 0,
    this.level = 1,
    this.averageQuizScore = 0.0,
    this.lastActivityDate,
  });

  /// Get completion rate as percentage
  double get completionRate {
    if (coursesEnrolled == 0) return 0.0;
    return (coursesCompleted / coursesEnrolled) * 100;
  }

  /// Get study time in hours
  double get studyTimeInHours => totalStudyTime / 60.0;

  /// Get formatted study time
  String get formattedStudyTime {
    final hours = totalStudyTime ~/ 60;
    final minutes = totalStudyTime % 60;
    if (hours > 0) {
      return '${hours}h ${minutes}m';
    }
    return '${minutes}m';
  }

  factory UserStats.fromJson(Map<String, dynamic> json) {
    return UserStats(
      coursesEnrolled: json['courses_enrolled'] as int? ?? 0,
      coursesCompleted: json['courses_completed'] as int? ?? 0,
      lessonsCompleted: json['lessons_completed'] as int? ?? 0,
      quizzesCompleted: json['quizzes_completed'] as int? ?? 0,
      certificatesEarned: json['certificates_earned'] as int? ?? 0,
      totalStudyTime: json['total_study_time'] as int? ?? 0,
      currentStreak: json['current_streak'] as int? ?? 0,
      longestStreak: json['longest_streak'] as int? ?? 0,
      totalPoints: json['total_points'] as int? ?? 0,
      level: json['level'] as int? ?? 1,
      averageQuizScore: (json['average_quiz_score'] as num?)?.toDouble() ?? 0.0,
      lastActivityDate: json['last_activity_date'] != null
          ? DateTime.parse(json['last_activity_date'] as String)
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'courses_enrolled': coursesEnrolled,
      'courses_completed': coursesCompleted,
      'lessons_completed': lessonsCompleted,
      'quizzes_completed': quizzesCompleted,
      'certificates_earned': certificatesEarned,
      'total_study_time': totalStudyTime,
      'current_streak': currentStreak,
      'longest_streak': longestStreak,
      'total_points': totalPoints,
      'level': level,
      'average_quiz_score': averageQuizScore,
      'last_activity_date': lastActivityDate?.toIso8601String(),
    };
  }

  UserStats copyWith({
    int? coursesEnrolled,
    int? coursesCompleted,
    int? lessonsCompleted,
    int? quizzesCompleted,
    int? certificatesEarned,
    int? totalStudyTime,
    int? currentStreak,
    int? longestStreak,
    int? totalPoints,
    int? level,
    double? averageQuizScore,
    DateTime? lastActivityDate,
  }) {
    return UserStats(
      coursesEnrolled: coursesEnrolled ?? this.coursesEnrolled,
      coursesCompleted: coursesCompleted ?? this.coursesCompleted,
      lessonsCompleted: lessonsCompleted ?? this.lessonsCompleted,
      quizzesCompleted: quizzesCompleted ?? this.quizzesCompleted,
      certificatesEarned: certificatesEarned ?? this.certificatesEarned,
      totalStudyTime: totalStudyTime ?? this.totalStudyTime,
      currentStreak: currentStreak ?? this.currentStreak,
      longestStreak: longestStreak ?? this.longestStreak,
      totalPoints: totalPoints ?? this.totalPoints,
      level: level ?? this.level,
      averageQuizScore: averageQuizScore ?? this.averageQuizScore,
      lastActivityDate: lastActivityDate ?? this.lastActivityDate,
    );
  }

  @override
  List<Object?> get props => [
        coursesEnrolled,
        coursesCompleted,
        lessonsCompleted,
        quizzesCompleted,
        certificatesEarned,
        totalStudyTime,
        currentStreak,
        longestStreak,
        totalPoints,
        level,
        averageQuizScore,
        lastActivityDate,
      ];
}