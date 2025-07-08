// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'progress_model.dart';

// **************************************************************************
// TypeAdapterGenerator
// **************************************************************************

class LearningProgressModelAdapter extends TypeAdapter<LearningProgressModel> {
  @override
  final int typeId = 50;

  @override
  LearningProgressModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return LearningProgressModel(
      id: fields[0] as String,
      userId: fields[1] as String,
      courseId: fields[2] as String,
      lessonId: fields[3] as String?,
      sectionId: fields[4] as String?,
      type: fields[5] as ProgressType,
      status: fields[6] as ProgressStatus,
      progressPercentage: fields[7] as double,
      timeSpentSeconds: fields[8] as int,
      startedAt: fields[9] as DateTime,
      completedAt: fields[10] as DateTime?,
      lastAccessedAt: fields[11] as DateTime,
      metadata: (fields[12] as Map?)?.cast<String, dynamic>(),
      completedLessons: (fields[13] as List).cast<String>(),
      completedQuizzes: (fields[14] as List).cast<String>(),
      completedAssignments: (fields[15] as List).cast<String>(),
      currentVideoPosition: fields[16] as double?,
      currentVideoId: fields[17] as String?,
      streakDays: fields[18] as int,
      lastStreakDate: fields[19] as DateTime?,
      totalPoints: fields[20] as int,
      skillPoints: (fields[21] as Map).cast<String, int>(),
    );
  }

  @override
  void write(BinaryWriter writer, LearningProgressModel obj) {
    writer
      ..writeByte(22)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.userId)
      ..writeByte(2)
      ..write(obj.courseId)
      ..writeByte(3)
      ..write(obj.lessonId)
      ..writeByte(4)
      ..write(obj.sectionId)
      ..writeByte(5)
      ..write(obj.type)
      ..writeByte(6)
      ..write(obj.status)
      ..writeByte(7)
      ..write(obj.progressPercentage)
      ..writeByte(8)
      ..write(obj.timeSpentSeconds)
      ..writeByte(9)
      ..write(obj.startedAt)
      ..writeByte(10)
      ..write(obj.completedAt)
      ..writeByte(11)
      ..write(obj.lastAccessedAt)
      ..writeByte(12)
      ..write(obj.metadata)
      ..writeByte(13)
      ..write(obj.completedLessons)
      ..writeByte(14)
      ..write(obj.completedQuizzes)
      ..writeByte(15)
      ..write(obj.completedAssignments)
      ..writeByte(16)
      ..write(obj.currentVideoPosition)
      ..writeByte(17)
      ..write(obj.currentVideoId)
      ..writeByte(18)
      ..write(obj.streakDays)
      ..writeByte(19)
      ..write(obj.lastStreakDate)
      ..writeByte(20)
      ..write(obj.totalPoints)
      ..writeByte(21)
      ..write(obj.skillPoints);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is LearningProgressModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class AchievementModelAdapter extends TypeAdapter<AchievementModel> {
  @override
  final int typeId = 53;

  @override
  AchievementModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return AchievementModel(
      id: fields[0] as String,
      title: fields[1] as String,
      description: fields[2] as String,
      type: fields[3] as AchievementType,
      category: fields[4] as AchievementCategory,
      iconUrl: fields[5] as String,
      badgeUrl: fields[6] as String?,
      points: fields[7] as int,
      rarity: fields[8] as AchievementRarity,
      criteria: (fields[9] as Map).cast<String, dynamic>(),
      isUnlocked: fields[10] as bool,
      unlockedAt: fields[11] as DateTime?,
      progress: fields[12] as double,
      target: fields[13] as double,
      isHidden: fields[14] as bool,
      expiresAt: fields[15] as DateTime?,
      prerequisites: (fields[16] as List).cast<String>(),
      metadata: (fields[17] as Map?)?.cast<String, dynamic>(),
    );
  }

  @override
  void write(BinaryWriter writer, AchievementModel obj) {
    writer
      ..writeByte(18)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.title)
      ..writeByte(2)
      ..write(obj.description)
      ..writeByte(3)
      ..write(obj.type)
      ..writeByte(4)
      ..write(obj.category)
      ..writeByte(5)
      ..write(obj.iconUrl)
      ..writeByte(6)
      ..write(obj.badgeUrl)
      ..writeByte(7)
      ..write(obj.points)
      ..writeByte(8)
      ..write(obj.rarity)
      ..writeByte(9)
      ..write(obj.criteria)
      ..writeByte(10)
      ..write(obj.isUnlocked)
      ..writeByte(11)
      ..write(obj.unlockedAt)
      ..writeByte(12)
      ..write(obj.progress)
      ..writeByte(13)
      ..write(obj.target)
      ..writeByte(14)
      ..write(obj.isHidden)
      ..writeByte(15)
      ..write(obj.expiresAt)
      ..writeByte(16)
      ..write(obj.prerequisites)
      ..writeByte(17)
      ..write(obj.metadata);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AchievementModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class LearningStatsModelAdapter extends TypeAdapter<LearningStatsModel> {
  @override
  final int typeId = 57;

  @override
  LearningStatsModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return LearningStatsModel(
      userId: fields[0] as String,
      totalCoursesEnrolled: fields[1] as int,
      totalCoursesCompleted: fields[2] as int,
      totalLessonsCompleted: fields[3] as int,
      totalQuizzesCompleted: fields[4] as int,
      totalAssignmentsCompleted: fields[5] as int,
      totalTimeSpentSeconds: fields[6] as int,
      currentStreakDays: fields[7] as int,
      longestStreakDays: fields[8] as int,
      totalPoints: fields[9] as int,
      totalAchievements: fields[10] as int,
      averageQuizScore: fields[11] as double,
      averageCourseRating: fields[12] as double,
      skillLevels: (fields[13] as Map).cast<String, int>(),
      categoryProgress: (fields[14] as Map).cast<String, int>(),
      favoriteTopics: (fields[15] as List).cast<String>(),
      lastActivityDate: fields[16] as DateTime?,
      lastUpdated: fields[17] as DateTime,
      metadata: (fields[18] as Map?)?.cast<String, dynamic>(),
    );
  }

  @override
  void write(BinaryWriter writer, LearningStatsModel obj) {
    writer
      ..writeByte(19)
      ..writeByte(0)
      ..write(obj.userId)
      ..writeByte(1)
      ..write(obj.totalCoursesEnrolled)
      ..writeByte(2)
      ..write(obj.totalCoursesCompleted)
      ..writeByte(3)
      ..write(obj.totalLessonsCompleted)
      ..writeByte(4)
      ..write(obj.totalQuizzesCompleted)
      ..writeByte(5)
      ..write(obj.totalAssignmentsCompleted)
      ..writeByte(6)
      ..write(obj.totalTimeSpentSeconds)
      ..writeByte(7)
      ..write(obj.currentStreakDays)
      ..writeByte(8)
      ..write(obj.longestStreakDays)
      ..writeByte(9)
      ..write(obj.totalPoints)
      ..writeByte(10)
      ..write(obj.totalAchievements)
      ..writeByte(11)
      ..write(obj.averageQuizScore)
      ..writeByte(12)
      ..write(obj.averageCourseRating)
      ..writeByte(13)
      ..write(obj.skillLevels)
      ..writeByte(14)
      ..write(obj.categoryProgress)
      ..writeByte(15)
      ..write(obj.favoriteTopics)
      ..writeByte(16)
      ..write(obj.lastActivityDate)
      ..writeByte(17)
      ..write(obj.lastUpdated)
      ..writeByte(18)
      ..write(obj.metadata);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is LearningStatsModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class ProgressTypeAdapter extends TypeAdapter<ProgressType> {
  @override
  final int typeId = 51;

  @override
  ProgressType read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return ProgressType.course;
      case 1:
        return ProgressType.lesson;
      case 2:
        return ProgressType.quiz;
      case 3:
        return ProgressType.assignment;
      case 4:
        return ProgressType.video;
      case 5:
        return ProgressType.reading;
      case 6:
        return ProgressType.exercise;
      case 7:
        return ProgressType.project;
      default:
        return ProgressType.course;
    }
  }

  @override
  void write(BinaryWriter writer, ProgressType obj) {
    switch (obj) {
      case ProgressType.course:
        writer.writeByte(0);
        break;
      case ProgressType.lesson:
        writer.writeByte(1);
        break;
      case ProgressType.quiz:
        writer.writeByte(2);
        break;
      case ProgressType.assignment:
        writer.writeByte(3);
        break;
      case ProgressType.video:
        writer.writeByte(4);
        break;
      case ProgressType.reading:
        writer.writeByte(5);
        break;
      case ProgressType.exercise:
        writer.writeByte(6);
        break;
      case ProgressType.project:
        writer.writeByte(7);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is ProgressTypeAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class ProgressStatusAdapter extends TypeAdapter<ProgressStatus> {
  @override
  final int typeId = 52;

  @override
  ProgressStatus read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return ProgressStatus.notStarted;
      case 1:
        return ProgressStatus.inProgress;
      case 2:
        return ProgressStatus.completed;
      case 3:
        return ProgressStatus.paused;
      case 4:
        return ProgressStatus.failed;
      case 5:
        return ProgressStatus.skipped;
      default:
        return ProgressStatus.notStarted;
    }
  }

  @override
  void write(BinaryWriter writer, ProgressStatus obj) {
    switch (obj) {
      case ProgressStatus.notStarted:
        writer.writeByte(0);
        break;
      case ProgressStatus.inProgress:
        writer.writeByte(1);
        break;
      case ProgressStatus.completed:
        writer.writeByte(2);
        break;
      case ProgressStatus.paused:
        writer.writeByte(3);
        break;
      case ProgressStatus.failed:
        writer.writeByte(4);
        break;
      case ProgressStatus.skipped:
        writer.writeByte(5);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is ProgressStatusAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class AchievementTypeAdapter extends TypeAdapter<AchievementType> {
  @override
  final int typeId = 54;

  @override
  AchievementType read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return AchievementType.milestone;
      case 1:
        return AchievementType.streak;
      case 2:
        return AchievementType.completion;
      case 3:
        return AchievementType.performance;
      case 4:
        return AchievementType.social;
      case 5:
        return AchievementType.special;
      case 6:
        return AchievementType.seasonal;
      case 7:
        return AchievementType.challenge;
      default:
        return AchievementType.milestone;
    }
  }

  @override
  void write(BinaryWriter writer, AchievementType obj) {
    switch (obj) {
      case AchievementType.milestone:
        writer.writeByte(0);
        break;
      case AchievementType.streak:
        writer.writeByte(1);
        break;
      case AchievementType.completion:
        writer.writeByte(2);
        break;
      case AchievementType.performance:
        writer.writeByte(3);
        break;
      case AchievementType.social:
        writer.writeByte(4);
        break;
      case AchievementType.special:
        writer.writeByte(5);
        break;
      case AchievementType.seasonal:
        writer.writeByte(6);
        break;
      case AchievementType.challenge:
        writer.writeByte(7);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AchievementTypeAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class AchievementCategoryAdapter extends TypeAdapter<AchievementCategory> {
  @override
  final int typeId = 55;

  @override
  AchievementCategory read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return AchievementCategory.learning;
      case 1:
        return AchievementCategory.engagement;
      case 2:
        return AchievementCategory.mastery;
      case 3:
        return AchievementCategory.consistency;
      case 4:
        return AchievementCategory.exploration;
      case 5:
        return AchievementCategory.collaboration;
      case 6:
        return AchievementCategory.creativity;
      case 7:
        return AchievementCategory.leadership;
      default:
        return AchievementCategory.learning;
    }
  }

  @override
  void write(BinaryWriter writer, AchievementCategory obj) {
    switch (obj) {
      case AchievementCategory.learning:
        writer.writeByte(0);
        break;
      case AchievementCategory.engagement:
        writer.writeByte(1);
        break;
      case AchievementCategory.mastery:
        writer.writeByte(2);
        break;
      case AchievementCategory.consistency:
        writer.writeByte(3);
        break;
      case AchievementCategory.exploration:
        writer.writeByte(4);
        break;
      case AchievementCategory.collaboration:
        writer.writeByte(5);
        break;
      case AchievementCategory.creativity:
        writer.writeByte(6);
        break;
      case AchievementCategory.leadership:
        writer.writeByte(7);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AchievementCategoryAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class AchievementRarityAdapter extends TypeAdapter<AchievementRarity> {
  @override
  final int typeId = 56;

  @override
  AchievementRarity read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return AchievementRarity.common;
      case 1:
        return AchievementRarity.uncommon;
      case 2:
        return AchievementRarity.rare;
      case 3:
        return AchievementRarity.epic;
      case 4:
        return AchievementRarity.legendary;
      default:
        return AchievementRarity.common;
    }
  }

  @override
  void write(BinaryWriter writer, AchievementRarity obj) {
    switch (obj) {
      case AchievementRarity.common:
        writer.writeByte(0);
        break;
      case AchievementRarity.uncommon:
        writer.writeByte(1);
        break;
      case AchievementRarity.rare:
        writer.writeByte(2);
        break;
      case AchievementRarity.epic:
        writer.writeByte(3);
        break;
      case AchievementRarity.legendary:
        writer.writeByte(4);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AchievementRarityAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}
