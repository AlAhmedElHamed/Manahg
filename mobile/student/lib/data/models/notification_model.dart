import 'package:equatable/equatable.dart';
import 'package:hive/hive.dart';

part 'notification_model.g.dart';

/// Notification model
@HiveType(typeId: 40)
class NotificationModel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String title;
  
  @HiveField(2)
  final String body;
  
  @HiveField(3)
  final NotificationType type;
  
  @HiveField(4)
  final NotificationPriority priority;
  
  @HiveField(5)
  final Map<String, dynamic>? data;
  
  @HiveField(6)
  final String? imageUrl;
  
  @HiveField(7)
  final String? actionUrl;
  
  @HiveField(8)
  final List<NotificationAction>? actions;
  
  @HiveField(9)
  final DateTime createdAt;
  
  @HiveField(10)
  final DateTime? scheduledAt;
  
  @HiveField(11)
  final DateTime? readAt;
  
  @HiveField(12)
  final DateTime? expiresAt;
  
  @HiveField(13)
  final bool isRead;
  
  @HiveField(14)
  final bool isArchived;
  
  @HiveField(15)
  final String? groupId;
  
  @HiveField(16)
  final String? courseId;
  
  @HiveField(17)
  final String? lessonId;
  
  @HiveField(18)
  final String? userId;

  const NotificationModel({
    required this.id,
    required this.title,
    required this.body,
    required this.type,
    this.priority = NotificationPriority.normal,
    this.data,
    this.imageUrl,
    this.actionUrl,
    this.actions,
    required this.createdAt,
    this.scheduledAt,
    this.readAt,
    this.expiresAt,
    this.isRead = false,
    this.isArchived = false,
    this.groupId,
    this.courseId,
    this.lessonId,
    this.userId,
  });

  /// Check if notification is expired
  bool get isExpired {
    if (expiresAt == null) return false;
    return DateTime.now().isAfter(expiresAt!);
  }

  /// Check if notification is scheduled for future
  bool get isScheduled {
    if (scheduledAt == null) return false;
    return DateTime.now().isBefore(scheduledAt!);
  }

  /// Check if notification should be shown
  bool get shouldShow {
    return !isArchived && !isExpired && !isScheduled;
  }

  /// Get time ago string
  String get timeAgo {
    final now = DateTime.now();
    final difference = now.difference(createdAt);

    if (difference.inDays > 0) {
      return '${difference.inDays}d ago';
    } else if (difference.inHours > 0) {
      return '${difference.inHours}h ago';
    } else if (difference.inMinutes > 0) {
      return '${difference.inMinutes}m ago';
    } else {
      return 'Just now';
    }
  }

  factory NotificationModel.fromJson(Map<String, dynamic> json) {
    return NotificationModel(
      id: json['id'] as String,
      title: json['title'] as String,
      body: json['body'] as String,
      type: NotificationType.fromString(json['type'] as String),
      priority: NotificationPriority.fromString(json['priority'] as String? ?? 'normal'),
      data: json['data'] as Map<String, dynamic>?,
      imageUrl: json['image_url'] as String?,
      actionUrl: json['action_url'] as String?,
      actions: (json['actions'] as List<dynamic>?)
          ?.map((action) => NotificationAction.fromJson(action as Map<String, dynamic>))
          .toList(),
      createdAt: DateTime.parse(json['created_at'] as String),
      scheduledAt: json['scheduled_at'] != null
          ? DateTime.parse(json['scheduled_at'] as String)
          : null,
      readAt: json['read_at'] != null
          ? DateTime.parse(json['read_at'] as String)
          : null,
      expiresAt: json['expires_at'] != null
          ? DateTime.parse(json['expires_at'] as String)
          : null,
      isRead: json['is_read'] as bool? ?? false,
      isArchived: json['is_archived'] as bool? ?? false,
      groupId: json['group_id'] as String?,
      courseId: json['course_id'] as String?,
      lessonId: json['lesson_id'] as String?,
      userId: json['user_id'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'body': body,
      'type': type.value,
      'priority': priority.value,
      'data': data,
      'image_url': imageUrl,
      'action_url': actionUrl,
      'actions': actions?.map((action) => action.toJson()).toList(),
      'created_at': createdAt.toIso8601String(),
      'scheduled_at': scheduledAt?.toIso8601String(),
      'read_at': readAt?.toIso8601String(),
      'expires_at': expiresAt?.toIso8601String(),
      'is_read': isRead,
      'is_archived': isArchived,
      'group_id': groupId,
      'course_id': courseId,
      'lesson_id': lessonId,
      'user_id': userId,
    };
  }

  NotificationModel copyWith({
    String? id,
    String? title,
    String? body,
    NotificationType? type,
    NotificationPriority? priority,
    Map<String, dynamic>? data,
    String? imageUrl,
    String? actionUrl,
    List<NotificationAction>? actions,
    DateTime? createdAt,
    DateTime? scheduledAt,
    DateTime? readAt,
    DateTime? expiresAt,
    bool? isRead,
    bool? isArchived,
    String? groupId,
    String? courseId,
    String? lessonId,
    String? userId,
  }) {
    return NotificationModel(
      id: id ?? this.id,
      title: title ?? this.title,
      body: body ?? this.body,
      type: type ?? this.type,
      priority: priority ?? this.priority,
      data: data ?? this.data,
      imageUrl: imageUrl ?? this.imageUrl,
      actionUrl: actionUrl ?? this.actionUrl,
      actions: actions ?? this.actions,
      createdAt: createdAt ?? this.createdAt,
      scheduledAt: scheduledAt ?? this.scheduledAt,
      readAt: readAt ?? this.readAt,
      expiresAt: expiresAt ?? this.expiresAt,
      isRead: isRead ?? this.isRead,
      isArchived: isArchived ?? this.isArchived,
      groupId: groupId ?? this.groupId,
      courseId: courseId ?? this.courseId,
      lessonId: lessonId ?? this.lessonId,
      userId: userId ?? this.userId,
    );
  }

  @override
  List<Object?> get props => [
        id,
        title,
        body,
        type,
        priority,
        data,
        imageUrl,
        actionUrl,
        actions,
        createdAt,
        scheduledAt,
        readAt,
        expiresAt,
        isRead,
        isArchived,
        groupId,
        courseId,
        lessonId,
        userId,
      ];
}

/// Notification type enum
@HiveType(typeId: 41)
enum NotificationType {
  @HiveField(0)
  general('general'),
  @HiveField(1)
  courseUpdate('course_update'),
  @HiveField(2)
  lessonReminder('lesson_reminder'),
  @HiveField(3)
  assignmentDue('assignment_due'),
  @HiveField(4)
  quizAvailable('quiz_available'),
  @HiveField(5)
  certificateEarned('certificate_earned'),
  @HiveField(6)
  achievementUnlocked('achievement_unlocked'),
  @HiveField(7)
  socialActivity('social_activity'),
  @HiveField(8)
  messageReceived('message_received'),
  @HiveField(9)
  promotionalOffer('promotional_offer'),
  @HiveField(10)
  systemMaintenance('system_maintenance'),
  @HiveField(11)
  paymentReminder('payment_reminder'),
  @HiveField(12)
  subscriptionExpiry('subscription_expiry'),
  @HiveField(13)
  newCourseAvailable('new_course_available'),
  @HiveField(14)
  discussionReply('discussion_reply'),
  @HiveField(15)
  liveSessionStarting('live_session_starting');

  const NotificationType(this.value);
  final String value;

  static NotificationType fromString(String value) {
    return NotificationType.values.firstWhere(
      (type) => type.value == value,
      orElse: () => NotificationType.general,
    );
  }

  /// Get display name for notification type
  String get displayName {
    switch (this) {
      case NotificationType.general:
        return 'General';
      case NotificationType.courseUpdate:
        return 'Course Update';
      case NotificationType.lessonReminder:
        return 'Lesson Reminder';
      case NotificationType.assignmentDue:
        return 'Assignment Due';
      case NotificationType.quizAvailable:
        return 'Quiz Available';
      case NotificationType.certificateEarned:
        return 'Certificate Earned';
      case NotificationType.achievementUnlocked:
        return 'Achievement Unlocked';
      case NotificationType.socialActivity:
        return 'Social Activity';
      case NotificationType.messageReceived:
        return 'Message Received';
      case NotificationType.promotionalOffer:
        return 'Promotional Offer';
      case NotificationType.systemMaintenance:
        return 'System Maintenance';
      case NotificationType.paymentReminder:
        return 'Payment Reminder';
      case NotificationType.subscriptionExpiry:
        return 'Subscription Expiry';
      case NotificationType.newCourseAvailable:
        return 'New Course Available';
      case NotificationType.discussionReply:
        return 'Discussion Reply';
      case NotificationType.liveSessionStarting:
        return 'Live Session Starting';
    }
  }

  /// Get icon for notification type
  String get icon {
    switch (this) {
      case NotificationType.general:
        return 'notifications';
      case NotificationType.courseUpdate:
        return 'school';
      case NotificationType.lessonReminder:
        return 'schedule';
      case NotificationType.assignmentDue:
        return 'assignment';
      case NotificationType.quizAvailable:
        return 'quiz';
      case NotificationType.certificateEarned:
        return 'workspace_premium';
      case NotificationType.achievementUnlocked:
        return 'emoji_events';
      case NotificationType.socialActivity:
        return 'people';
      case NotificationType.messageReceived:
        return 'message';
      case NotificationType.promotionalOffer:
        return 'local_offer';
      case NotificationType.systemMaintenance:
        return 'build';
      case NotificationType.paymentReminder:
        return 'payment';
      case NotificationType.subscriptionExpiry:
        return 'card_membership';
      case NotificationType.newCourseAvailable:
        return 'new_releases';
      case NotificationType.discussionReply:
        return 'forum';
      case NotificationType.liveSessionStarting:
        return 'video_call';
    }
  }
}

/// Notification priority enum
@HiveType(typeId: 42)
enum NotificationPriority {
  @HiveField(0)
  low('low'),
  @HiveField(1)
  normal('normal'),
  @HiveField(2)
  high('high'),
  @HiveField(3)
  urgent('urgent');

  const NotificationPriority(this.value);
  final String value;

  static NotificationPriority fromString(String value) {
    return NotificationPriority.values.firstWhere(
      (priority) => priority.value == value,
      orElse: () => NotificationPriority.normal,
    );
  }

  /// Get color for priority
  String get color {
    switch (this) {
      case NotificationPriority.low:
        return '#9E9E9E'; // Grey
      case NotificationPriority.normal:
        return '#2196F3'; // Blue
      case NotificationPriority.high:
        return '#FF9800'; // Orange
      case NotificationPriority.urgent:
        return '#F44336'; // Red
    }
  }
}

/// Notification action model
@HiveType(typeId: 43)
class NotificationAction extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String title;
  
  @HiveField(2)
  final String? actionUrl;
  
  @HiveField(3)
  final Map<String, dynamic>? data;
  
  @HiveField(4)
  final bool isDestructive;

  const NotificationAction({
    required this.id,
    required this.title,
    this.actionUrl,
    this.data,
    this.isDestructive = false,
  });

  factory NotificationAction.fromJson(Map<String, dynamic> json) {
    return NotificationAction(
      id: json['id'] as String,
      title: json['title'] as String,
      actionUrl: json['action_url'] as String?,
      data: json['data'] as Map<String, dynamic>?,
      isDestructive: json['is_destructive'] as bool? ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'action_url': actionUrl,
      'data': data,
      'is_destructive': isDestructive,
    };
  }

  @override
  List<Object?> get props => [id, title, actionUrl, data, isDestructive];
}

/// Notification preferences model
@HiveType(typeId: 44)
class NotificationPreferencesModel extends Equatable {
  @HiveField(0)
  final bool pushNotificationsEnabled;
  
  @HiveField(1)
  final bool emailNotificationsEnabled;
  
  @HiveField(2)
  final bool smsNotificationsEnabled;
  
  @HiveField(3)
  final Map<NotificationType, bool> typePreferences;
  
  @HiveField(4)
  final NotificationSchedule schedule;
  
  @HiveField(5)
  final bool soundEnabled;
  
  @HiveField(6)
  final bool vibrationEnabled;
  
  @HiveField(7)
  final bool showOnLockScreen;
  
  @HiveField(8)
  final bool groupSimilarNotifications;
  
  @HiveField(9)
  final int maxNotificationsPerDay;
  
  @HiveField(10)
  final DateTime? lastUpdated;

  const NotificationPreferencesModel({
    this.pushNotificationsEnabled = true,
    this.emailNotificationsEnabled = true,
    this.smsNotificationsEnabled = false,
    this.typePreferences = const {},
    this.schedule = const NotificationSchedule(),
    this.soundEnabled = true,
    this.vibrationEnabled = true,
    this.showOnLockScreen = true,
    this.groupSimilarNotifications = true,
    this.maxNotificationsPerDay = 50,
    this.lastUpdated,
  });

  /// Check if notification type is enabled
  bool isTypeEnabled(NotificationType type) {
    return typePreferences[type] ?? true;
  }

  /// Check if notifications are allowed at current time
  bool get areNotificationsAllowedNow {
    if (!pushNotificationsEnabled) return false;
    return schedule.isAllowedNow;
  }

  factory NotificationPreferencesModel.fromJson(Map<String, dynamic> json) {
    final typePreferencesMap = <NotificationType, bool>{};
    final typePreferencesJson = json['type_preferences'] as Map<String, dynamic>? ?? {};
    
    for (final entry in typePreferencesJson.entries) {
      final type = NotificationType.fromString(entry.key);
      typePreferencesMap[type] = entry.value as bool;
    }

    return NotificationPreferencesModel(
      pushNotificationsEnabled: json['push_notifications_enabled'] as bool? ?? true,
      emailNotificationsEnabled: json['email_notifications_enabled'] as bool? ?? true,
      smsNotificationsEnabled: json['sms_notifications_enabled'] as bool? ?? false,
      typePreferences: typePreferencesMap,
      schedule: json['schedule'] != null
          ? NotificationSchedule.fromJson(json['schedule'] as Map<String, dynamic>)
          : const NotificationSchedule(),
      soundEnabled: json['sound_enabled'] as bool? ?? true,
      vibrationEnabled: json['vibration_enabled'] as bool? ?? true,
      showOnLockScreen: json['show_on_lock_screen'] as bool? ?? true,
      groupSimilarNotifications: json['group_similar_notifications'] as bool? ?? true,
      maxNotificationsPerDay: json['max_notifications_per_day'] as int? ?? 50,
      lastUpdated: json['last_updated'] != null
          ? DateTime.parse(json['last_updated'] as String)
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    final typePreferencesJson = <String, bool>{};
    for (final entry in typePreferences.entries) {
      typePreferencesJson[entry.key.value] = entry.value;
    }

    return {
      'push_notifications_enabled': pushNotificationsEnabled,
      'email_notifications_enabled': emailNotificationsEnabled,
      'sms_notifications_enabled': smsNotificationsEnabled,
      'type_preferences': typePreferencesJson,
      'schedule': schedule.toJson(),
      'sound_enabled': soundEnabled,
      'vibration_enabled': vibrationEnabled,
      'show_on_lock_screen': showOnLockScreen,
      'group_similar_notifications': groupSimilarNotifications,
      'max_notifications_per_day': maxNotificationsPerDay,
      'last_updated': lastUpdated?.toIso8601String(),
    };
  }

  NotificationPreferencesModel copyWith({
    bool? pushNotificationsEnabled,
    bool? emailNotificationsEnabled,
    bool? smsNotificationsEnabled,
    Map<NotificationType, bool>? typePreferences,
    NotificationSchedule? schedule,
    bool? soundEnabled,
    bool? vibrationEnabled,
    bool? showOnLockScreen,
    bool? groupSimilarNotifications,
    int? maxNotificationsPerDay,
    DateTime? lastUpdated,
  }) {
    return NotificationPreferencesModel(
      pushNotificationsEnabled: pushNotificationsEnabled ?? this.pushNotificationsEnabled,
      emailNotificationsEnabled: emailNotificationsEnabled ?? this.emailNotificationsEnabled,
      smsNotificationsEnabled: smsNotificationsEnabled ?? this.smsNotificationsEnabled,
      typePreferences: typePreferences ?? this.typePreferences,
      schedule: schedule ?? this.schedule,
      soundEnabled: soundEnabled ?? this.soundEnabled,
      vibrationEnabled: vibrationEnabled ?? this.vibrationEnabled,
      showOnLockScreen: showOnLockScreen ?? this.showOnLockScreen,
      groupSimilarNotifications: groupSimilarNotifications ?? this.groupSimilarNotifications,
      maxNotificationsPerDay: maxNotificationsPerDay ?? this.maxNotificationsPerDay,
      lastUpdated: lastUpdated ?? this.lastUpdated,
    );
  }

  @override
  List<Object?> get props => [
        pushNotificationsEnabled,
        emailNotificationsEnabled,
        smsNotificationsEnabled,
        typePreferences,
        schedule,
        soundEnabled,
        vibrationEnabled,
        showOnLockScreen,
        groupSimilarNotifications,
        maxNotificationsPerDay,
        lastUpdated,
      ];
}

/// Notification schedule model
@HiveType(typeId: 45)
class NotificationSchedule extends Equatable {
  @HiveField(0)
  final bool doNotDisturbEnabled;
  
  @HiveField(1)
  final TimeOfDay doNotDisturbStart;
  
  @HiveField(2)
  final TimeOfDay doNotDisturbEnd;
  
  @HiveField(3)
  final List<int> allowedDays; // 1-7 (Monday-Sunday)
  
  @HiveField(4)
  final bool respectSystemDoNotDisturb;

  const NotificationSchedule({
    this.doNotDisturbEnabled = false,
    this.doNotDisturbStart = const TimeOfDay(hour: 22, minute: 0),
    this.doNotDisturbEnd = const TimeOfDay(hour: 8, minute: 0),
    this.allowedDays = const [1, 2, 3, 4, 5, 6, 7],
    this.respectSystemDoNotDisturb = true,
  });

  /// Check if notifications are allowed at current time
  bool get isAllowedNow {
    final now = DateTime.now();
    
    // Check if current day is allowed
    if (!allowedDays.contains(now.weekday)) {
      return false;
    }

    // Check do not disturb schedule
    if (doNotDisturbEnabled) {
      final currentTime = TimeOfDay.fromDateTime(now);
      
      // Handle overnight do not disturb (e.g., 22:00 to 08:00)
      if (doNotDisturbStart.hour > doNotDisturbEnd.hour) {
        if (currentTime.hour >= doNotDisturbStart.hour || 
            currentTime.hour < doNotDisturbEnd.hour) {
          return false;
        }
        if (currentTime.hour == doNotDisturbStart.hour && 
            currentTime.minute >= doNotDisturbStart.minute) {
          return false;
        }
        if (currentTime.hour == doNotDisturbEnd.hour && 
            currentTime.minute < doNotDisturbEnd.minute) {
          return false;
        }
      } else {
        // Same day do not disturb
        if (currentTime.hour > doNotDisturbStart.hour && 
            currentTime.hour < doNotDisturbEnd.hour) {
          return false;
        }
        if (currentTime.hour == doNotDisturbStart.hour && 
            currentTime.minute >= doNotDisturbStart.minute) {
          return false;
        }
        if (currentTime.hour == doNotDisturbEnd.hour && 
            currentTime.minute < doNotDisturbEnd.minute) {
          return false;
        }
      }
    }

    return true;
  }

  factory NotificationSchedule.fromJson(Map<String, dynamic> json) {
    return NotificationSchedule(
      doNotDisturbEnabled: json['do_not_disturb_enabled'] as bool? ?? false,
      doNotDisturbStart: TimeOfDay(
        hour: json['do_not_disturb_start_hour'] as int? ?? 22,
        minute: json['do_not_disturb_start_minute'] as int? ?? 0,
      ),
      doNotDisturbEnd: TimeOfDay(
        hour: json['do_not_disturb_end_hour'] as int? ?? 8,
        minute: json['do_not_disturb_end_minute'] as int? ?? 0,
      ),
      allowedDays: (json['allowed_days'] as List<dynamic>?)
          ?.map((day) => day as int)
          .toList() ?? [1, 2, 3, 4, 5, 6, 7],
      respectSystemDoNotDisturb: json['respect_system_do_not_disturb'] as bool? ?? true,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'do_not_disturb_enabled': doNotDisturbEnabled,
      'do_not_disturb_start_hour': doNotDisturbStart.hour,
      'do_not_disturb_start_minute': doNotDisturbStart.minute,
      'do_not_disturb_end_hour': doNotDisturbEnd.hour,
      'do_not_disturb_end_minute': doNotDisturbEnd.minute,
      'allowed_days': allowedDays,
      'respect_system_do_not_disturb': respectSystemDoNotDisturb,
    };
  }

  @override
  List<Object?> get props => [
        doNotDisturbEnabled,
        doNotDisturbStart,
        doNotDisturbEnd,
        allowedDays,
        respectSystemDoNotDisturb,
      ];
}

/// Time of day model for Hive storage
@HiveType(typeId: 46)
class TimeOfDay extends Equatable {
  @HiveField(0)
  final int hour;
  
  @HiveField(1)
  final int minute;

  const TimeOfDay({
    required this.hour,
    required this.minute,
  });

  factory TimeOfDay.fromDateTime(DateTime dateTime) {
    return TimeOfDay(
      hour: dateTime.hour,
      minute: dateTime.minute,
    );
  }

  /// Convert to DateTime with today's date
  DateTime toDateTime() {
    final now = DateTime.now();
    return DateTime(now.year, now.month, now.day, hour, minute);
  }

  /// Format as string (24-hour format)
  String format24Hour() {
    return '${hour.toString().padLeft(2, '0')}:${minute.toString().padLeft(2, '0')}';
  }

  /// Format as string (12-hour format)
  String format12Hour() {
    final period = hour >= 12 ? 'PM' : 'AM';
    final displayHour = hour == 0 ? 12 : (hour > 12 ? hour - 12 : hour);
    return '${displayHour.toString().padLeft(2, '0')}:${minute.toString().padLeft(2, '0')} $period';
  }

  @override
  List<Object?> get props => [hour, minute];
}

/// Push notification payload model
class PushNotificationPayload extends Equatable {
  final String? title;
  final String? body;
  final String? imageUrl;
  final Map<String, dynamic>? data;
  final String? clickAction;
  final String? sound;
  final String? tag;
  final String? color;
  final String? icon;
  final List<String>? actions;

  const PushNotificationPayload({
    this.title,
    this.body,
    this.imageUrl,
    this.data,
    this.clickAction,
    this.sound,
    this.tag,
    this.color,
    this.icon,
    this.actions,
  });

  factory PushNotificationPayload.fromJson(Map<String, dynamic> json) {
    return PushNotificationPayload(
      title: json['title'] as String?,
      body: json['body'] as String?,
      imageUrl: json['image_url'] as String?,
      data: json['data'] as Map<String, dynamic>?,
      clickAction: json['click_action'] as String?,
      sound: json['sound'] as String?,
      tag: json['tag'] as String?,
      color: json['color'] as String?,
      icon: json['icon'] as String?,
      actions: (json['actions'] as List<dynamic>?)
          ?.map((action) => action as String)
          .toList(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'title': title,
      'body': body,
      'image_url': imageUrl,
      'data': data,
      'click_action': clickAction,
      'sound': sound,
      'tag': tag,
      'color': color,
      'icon': icon,
      'actions': actions,
    };
  }

  @override
  List<Object?> get props => [
        title,
        body,
        imageUrl,
        data,
        clickAction,
        sound,
        tag,
        color,
        icon,
        actions,
      ];
}