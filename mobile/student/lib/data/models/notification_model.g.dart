// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'notification_model.dart';

// **************************************************************************
// TypeAdapterGenerator
// **************************************************************************

class NotificationModelAdapter extends TypeAdapter<NotificationModel> {
  @override
  final int typeId = 40;

  @override
  NotificationModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return NotificationModel(
      id: fields[0] as String,
      title: fields[1] as String,
      body: fields[2] as String,
      type: fields[3] as NotificationType,
      priority: fields[4] as NotificationPriority,
      data: (fields[5] as Map?)?.cast<String, dynamic>(),
      imageUrl: fields[6] as String?,
      actionUrl: fields[7] as String?,
      actions: (fields[8] as List?)?.cast<NotificationAction>(),
      createdAt: fields[9] as DateTime,
      scheduledAt: fields[10] as DateTime?,
      readAt: fields[11] as DateTime?,
      expiresAt: fields[12] as DateTime?,
      isRead: fields[13] as bool,
      isArchived: fields[14] as bool,
      groupId: fields[15] as String?,
      courseId: fields[16] as String?,
      lessonId: fields[17] as String?,
      userId: fields[18] as String?,
    );
  }

  @override
  void write(BinaryWriter writer, NotificationModel obj) {
    writer
      ..writeByte(19)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.title)
      ..writeByte(2)
      ..write(obj.body)
      ..writeByte(3)
      ..write(obj.type)
      ..writeByte(4)
      ..write(obj.priority)
      ..writeByte(5)
      ..write(obj.data)
      ..writeByte(6)
      ..write(obj.imageUrl)
      ..writeByte(7)
      ..write(obj.actionUrl)
      ..writeByte(8)
      ..write(obj.actions)
      ..writeByte(9)
      ..write(obj.createdAt)
      ..writeByte(10)
      ..write(obj.scheduledAt)
      ..writeByte(11)
      ..write(obj.readAt)
      ..writeByte(12)
      ..write(obj.expiresAt)
      ..writeByte(13)
      ..write(obj.isRead)
      ..writeByte(14)
      ..write(obj.isArchived)
      ..writeByte(15)
      ..write(obj.groupId)
      ..writeByte(16)
      ..write(obj.courseId)
      ..writeByte(17)
      ..write(obj.lessonId)
      ..writeByte(18)
      ..write(obj.userId);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is NotificationModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class NotificationActionAdapter extends TypeAdapter<NotificationAction> {
  @override
  final int typeId = 43;

  @override
  NotificationAction read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return NotificationAction(
      id: fields[0] as String,
      title: fields[1] as String,
      actionUrl: fields[2] as String?,
      data: (fields[3] as Map?)?.cast<String, dynamic>(),
      isDestructive: fields[4] as bool,
    );
  }

  @override
  void write(BinaryWriter writer, NotificationAction obj) {
    writer
      ..writeByte(5)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.title)
      ..writeByte(2)
      ..write(obj.actionUrl)
      ..writeByte(3)
      ..write(obj.data)
      ..writeByte(4)
      ..write(obj.isDestructive);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is NotificationActionAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class NotificationPreferencesModelAdapter
    extends TypeAdapter<NotificationPreferencesModel> {
  @override
  final int typeId = 44;

  @override
  NotificationPreferencesModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return NotificationPreferencesModel(
      pushNotificationsEnabled: fields[0] as bool,
      emailNotificationsEnabled: fields[1] as bool,
      smsNotificationsEnabled: fields[2] as bool,
      typePreferences: (fields[3] as Map).cast<NotificationType, bool>(),
      schedule: fields[4] as NotificationSchedule,
      soundEnabled: fields[5] as bool,
      vibrationEnabled: fields[6] as bool,
      showOnLockScreen: fields[7] as bool,
      groupSimilarNotifications: fields[8] as bool,
      maxNotificationsPerDay: fields[9] as int,
      lastUpdated: fields[10] as DateTime?,
    );
  }

  @override
  void write(BinaryWriter writer, NotificationPreferencesModel obj) {
    writer
      ..writeByte(11)
      ..writeByte(0)
      ..write(obj.pushNotificationsEnabled)
      ..writeByte(1)
      ..write(obj.emailNotificationsEnabled)
      ..writeByte(2)
      ..write(obj.smsNotificationsEnabled)
      ..writeByte(3)
      ..write(obj.typePreferences)
      ..writeByte(4)
      ..write(obj.schedule)
      ..writeByte(5)
      ..write(obj.soundEnabled)
      ..writeByte(6)
      ..write(obj.vibrationEnabled)
      ..writeByte(7)
      ..write(obj.showOnLockScreen)
      ..writeByte(8)
      ..write(obj.groupSimilarNotifications)
      ..writeByte(9)
      ..write(obj.maxNotificationsPerDay)
      ..writeByte(10)
      ..write(obj.lastUpdated);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is NotificationPreferencesModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class NotificationScheduleAdapter extends TypeAdapter<NotificationSchedule> {
  @override
  final int typeId = 45;

  @override
  NotificationSchedule read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return NotificationSchedule(
      doNotDisturbEnabled: fields[0] as bool,
      doNotDisturbStart: fields[1] as TimeOfDay,
      doNotDisturbEnd: fields[2] as TimeOfDay,
      allowedDays: (fields[3] as List).cast<int>(),
      respectSystemDoNotDisturb: fields[4] as bool,
    );
  }

  @override
  void write(BinaryWriter writer, NotificationSchedule obj) {
    writer
      ..writeByte(5)
      ..writeByte(0)
      ..write(obj.doNotDisturbEnabled)
      ..writeByte(1)
      ..write(obj.doNotDisturbStart)
      ..writeByte(2)
      ..write(obj.doNotDisturbEnd)
      ..writeByte(3)
      ..write(obj.allowedDays)
      ..writeByte(4)
      ..write(obj.respectSystemDoNotDisturb);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is NotificationScheduleAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class TimeOfDayAdapter extends TypeAdapter<TimeOfDay> {
  @override
  final int typeId = 46;

  @override
  TimeOfDay read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return TimeOfDay(
      hour: fields[0] as int,
      minute: fields[1] as int,
    );
  }

  @override
  void write(BinaryWriter writer, TimeOfDay obj) {
    writer
      ..writeByte(2)
      ..writeByte(0)
      ..write(obj.hour)
      ..writeByte(1)
      ..write(obj.minute);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is TimeOfDayAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class NotificationTypeAdapter extends TypeAdapter<NotificationType> {
  @override
  final int typeId = 41;

  @override
  NotificationType read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return NotificationType.general;
      case 1:
        return NotificationType.courseUpdate;
      case 2:
        return NotificationType.lessonReminder;
      case 3:
        return NotificationType.assignmentDue;
      case 4:
        return NotificationType.quizAvailable;
      case 5:
        return NotificationType.certificateEarned;
      case 6:
        return NotificationType.achievementUnlocked;
      case 7:
        return NotificationType.socialActivity;
      case 8:
        return NotificationType.messageReceived;
      case 9:
        return NotificationType.promotionalOffer;
      case 10:
        return NotificationType.systemMaintenance;
      case 11:
        return NotificationType.paymentReminder;
      case 12:
        return NotificationType.subscriptionExpiry;
      case 13:
        return NotificationType.newCourseAvailable;
      case 14:
        return NotificationType.discussionReply;
      case 15:
        return NotificationType.liveSessionStarting;
      default:
        return NotificationType.general;
    }
  }

  @override
  void write(BinaryWriter writer, NotificationType obj) {
    switch (obj) {
      case NotificationType.general:
        writer.writeByte(0);
        break;
      case NotificationType.courseUpdate:
        writer.writeByte(1);
        break;
      case NotificationType.lessonReminder:
        writer.writeByte(2);
        break;
      case NotificationType.assignmentDue:
        writer.writeByte(3);
        break;
      case NotificationType.quizAvailable:
        writer.writeByte(4);
        break;
      case NotificationType.certificateEarned:
        writer.writeByte(5);
        break;
      case NotificationType.achievementUnlocked:
        writer.writeByte(6);
        break;
      case NotificationType.socialActivity:
        writer.writeByte(7);
        break;
      case NotificationType.messageReceived:
        writer.writeByte(8);
        break;
      case NotificationType.promotionalOffer:
        writer.writeByte(9);
        break;
      case NotificationType.systemMaintenance:
        writer.writeByte(10);
        break;
      case NotificationType.paymentReminder:
        writer.writeByte(11);
        break;
      case NotificationType.subscriptionExpiry:
        writer.writeByte(12);
        break;
      case NotificationType.newCourseAvailable:
        writer.writeByte(13);
        break;
      case NotificationType.discussionReply:
        writer.writeByte(14);
        break;
      case NotificationType.liveSessionStarting:
        writer.writeByte(15);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is NotificationTypeAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class NotificationPriorityAdapter extends TypeAdapter<NotificationPriority> {
  @override
  final int typeId = 42;

  @override
  NotificationPriority read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return NotificationPriority.low;
      case 1:
        return NotificationPriority.normal;
      case 2:
        return NotificationPriority.high;
      case 3:
        return NotificationPriority.urgent;
      default:
        return NotificationPriority.low;
    }
  }

  @override
  void write(BinaryWriter writer, NotificationPriority obj) {
    switch (obj) {
      case NotificationPriority.low:
        writer.writeByte(0);
        break;
      case NotificationPriority.normal:
        writer.writeByte(1);
        break;
      case NotificationPriority.high:
        writer.writeByte(2);
        break;
      case NotificationPriority.urgent:
        writer.writeByte(3);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is NotificationPriorityAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}
