// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'course_model.dart';

// **************************************************************************
// TypeAdapterGenerator
// **************************************************************************

class CourseModelAdapter extends TypeAdapter<CourseModel> {
  @override
  final int typeId = 10;

  @override
  CourseModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return CourseModel(
      id: fields[0] as String,
      title: fields[1] as String,
      description: fields[2] as String,
      shortDescription: fields[3] as String?,
      thumbnailUrl: fields[4] as String?,
      previewVideoUrl: fields[5] as String?,
      instructorId: fields[6] as String,
      instructorName: fields[7] as String,
      instructorAvatar: fields[8] as String?,
      level: fields[9] as CourseLevel,
      status: fields[10] as CourseStatus,
      categories: (fields[11] as List).cast<String>(),
      tags: (fields[12] as List).cast<String>(),
      price: fields[13] as double,
      discountPrice: fields[14] as double?,
      currency: fields[15] as String,
      isFree: fields[16] as bool,
      isPremium: fields[17] as bool,
      duration: fields[18] as int,
      totalLessons: fields[19] as int,
      totalQuizzes: fields[20] as int,
      totalAssignments: fields[21] as int,
      rating: fields[22] as double,
      reviewCount: fields[23] as int,
      enrollmentCount: fields[24] as int,
      learningObjectives: (fields[25] as List).cast<String>(),
      prerequisites: (fields[26] as List).cast<String>(),
      targetAudience: (fields[27] as List).cast<String>(),
      requirements: fields[28] as CourseRequirements,
      sections: (fields[29] as List).cast<CourseSectionModel>(),
      progress: fields[30] as CourseProgress?,
      isEnrolled: fields[31] as bool,
      isFavorite: fields[32] as bool,
      isDownloaded: fields[33] as bool,
      enrolledAt: fields[34] as DateTime?,
      lastAccessedAt: fields[35] as DateTime?,
      createdAt: fields[36] as DateTime,
      updatedAt: fields[37] as DateTime,
      publishedAt: fields[38] as DateTime?,
    );
  }

  @override
  void write(BinaryWriter writer, CourseModel obj) {
    writer
      ..writeByte(39)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.title)
      ..writeByte(2)
      ..write(obj.description)
      ..writeByte(3)
      ..write(obj.shortDescription)
      ..writeByte(4)
      ..write(obj.thumbnailUrl)
      ..writeByte(5)
      ..write(obj.previewVideoUrl)
      ..writeByte(6)
      ..write(obj.instructorId)
      ..writeByte(7)
      ..write(obj.instructorName)
      ..writeByte(8)
      ..write(obj.instructorAvatar)
      ..writeByte(9)
      ..write(obj.level)
      ..writeByte(10)
      ..write(obj.status)
      ..writeByte(11)
      ..write(obj.categories)
      ..writeByte(12)
      ..write(obj.tags)
      ..writeByte(13)
      ..write(obj.price)
      ..writeByte(14)
      ..write(obj.discountPrice)
      ..writeByte(15)
      ..write(obj.currency)
      ..writeByte(16)
      ..write(obj.isFree)
      ..writeByte(17)
      ..write(obj.isPremium)
      ..writeByte(18)
      ..write(obj.duration)
      ..writeByte(19)
      ..write(obj.totalLessons)
      ..writeByte(20)
      ..write(obj.totalQuizzes)
      ..writeByte(21)
      ..write(obj.totalAssignments)
      ..writeByte(22)
      ..write(obj.rating)
      ..writeByte(23)
      ..write(obj.reviewCount)
      ..writeByte(24)
      ..write(obj.enrollmentCount)
      ..writeByte(25)
      ..write(obj.learningObjectives)
      ..writeByte(26)
      ..write(obj.prerequisites)
      ..writeByte(27)
      ..write(obj.targetAudience)
      ..writeByte(28)
      ..write(obj.requirements)
      ..writeByte(29)
      ..write(obj.sections)
      ..writeByte(30)
      ..write(obj.progress)
      ..writeByte(31)
      ..write(obj.isEnrolled)
      ..writeByte(32)
      ..write(obj.isFavorite)
      ..writeByte(33)
      ..write(obj.isDownloaded)
      ..writeByte(34)
      ..write(obj.enrolledAt)
      ..writeByte(35)
      ..write(obj.lastAccessedAt)
      ..writeByte(36)
      ..write(obj.createdAt)
      ..writeByte(37)
      ..write(obj.updatedAt)
      ..writeByte(38)
      ..write(obj.publishedAt);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is CourseModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class CourseRequirementsAdapter extends TypeAdapter<CourseRequirements> {
  @override
  final int typeId = 13;

  @override
  CourseRequirements read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return CourseRequirements(
      technical: (fields[0] as List).cast<String>(),
      software: (fields[1] as List).cast<String>(),
      hardware: (fields[2] as List).cast<String>(),
      skills: (fields[3] as List).cast<String>(),
    );
  }

  @override
  void write(BinaryWriter writer, CourseRequirements obj) {
    writer
      ..writeByte(4)
      ..writeByte(0)
      ..write(obj.technical)
      ..writeByte(1)
      ..write(obj.software)
      ..writeByte(2)
      ..write(obj.hardware)
      ..writeByte(3)
      ..write(obj.skills);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is CourseRequirementsAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class CourseSectionModelAdapter extends TypeAdapter<CourseSectionModel> {
  @override
  final int typeId = 14;

  @override
  CourseSectionModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return CourseSectionModel(
      id: fields[0] as String,
      title: fields[1] as String,
      description: fields[2] as String?,
      order: fields[3] as int,
      lessons: (fields[4] as List).cast<LessonModel>(),
      duration: fields[5] as int,
      isLocked: fields[6] as bool,
    );
  }

  @override
  void write(BinaryWriter writer, CourseSectionModel obj) {
    writer
      ..writeByte(7)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.title)
      ..writeByte(2)
      ..write(obj.description)
      ..writeByte(3)
      ..write(obj.order)
      ..writeByte(4)
      ..write(obj.lessons)
      ..writeByte(5)
      ..write(obj.duration)
      ..writeByte(6)
      ..write(obj.isLocked);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is CourseSectionModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class LessonModelAdapter extends TypeAdapter<LessonModel> {
  @override
  final int typeId = 15;

  @override
  LessonModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return LessonModel(
      id: fields[0] as String,
      title: fields[1] as String,
      description: fields[2] as String?,
      order: fields[3] as int,
      type: fields[4] as LessonType,
      videoUrl: fields[5] as String?,
      thumbnailUrl: fields[6] as String?,
      duration: fields[7] as int,
      content: fields[8] as String?,
      attachments: (fields[9] as List).cast<String>(),
      isFree: fields[10] as bool,
      isCompleted: fields[11] as bool,
      watchedDuration: fields[12] as int?,
      completedAt: fields[13] as DateTime?,
      lastWatchedAt: fields[14] as DateTime?,
    );
  }

  @override
  void write(BinaryWriter writer, LessonModel obj) {
    writer
      ..writeByte(15)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.title)
      ..writeByte(2)
      ..write(obj.description)
      ..writeByte(3)
      ..write(obj.order)
      ..writeByte(4)
      ..write(obj.type)
      ..writeByte(5)
      ..write(obj.videoUrl)
      ..writeByte(6)
      ..write(obj.thumbnailUrl)
      ..writeByte(7)
      ..write(obj.duration)
      ..writeByte(8)
      ..write(obj.content)
      ..writeByte(9)
      ..write(obj.attachments)
      ..writeByte(10)
      ..write(obj.isFree)
      ..writeByte(11)
      ..write(obj.isCompleted)
      ..writeByte(12)
      ..write(obj.watchedDuration)
      ..writeByte(13)
      ..write(obj.completedAt)
      ..writeByte(14)
      ..write(obj.lastWatchedAt);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is LessonModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class CourseProgressAdapter extends TypeAdapter<CourseProgress> {
  @override
  final int typeId = 17;

  @override
  CourseProgress read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return CourseProgress(
      courseId: fields[0] as String,
      completedLessons: fields[1] as int,
      totalLessons: fields[2] as int,
      completedQuizzes: fields[3] as int,
      totalQuizzes: fields[4] as int,
      completedAssignments: fields[5] as int,
      totalAssignments: fields[6] as int,
      watchedDuration: fields[7] as int,
      totalDuration: fields[8] as int,
      currentLessonId: fields[9] as String?,
      lastAccessedAt: fields[10] as DateTime?,
      completedAt: fields[11] as DateTime?,
    );
  }

  @override
  void write(BinaryWriter writer, CourseProgress obj) {
    writer
      ..writeByte(12)
      ..writeByte(0)
      ..write(obj.courseId)
      ..writeByte(1)
      ..write(obj.completedLessons)
      ..writeByte(2)
      ..write(obj.totalLessons)
      ..writeByte(3)
      ..write(obj.completedQuizzes)
      ..writeByte(4)
      ..write(obj.totalQuizzes)
      ..writeByte(5)
      ..write(obj.completedAssignments)
      ..writeByte(6)
      ..write(obj.totalAssignments)
      ..writeByte(7)
      ..write(obj.watchedDuration)
      ..writeByte(8)
      ..write(obj.totalDuration)
      ..writeByte(9)
      ..write(obj.currentLessonId)
      ..writeByte(10)
      ..write(obj.lastAccessedAt)
      ..writeByte(11)
      ..write(obj.completedAt);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is CourseProgressAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class CourseLevelAdapter extends TypeAdapter<CourseLevel> {
  @override
  final int typeId = 11;

  @override
  CourseLevel read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return CourseLevel.beginner;
      case 1:
        return CourseLevel.intermediate;
      case 2:
        return CourseLevel.advanced;
      case 3:
        return CourseLevel.expert;
      default:
        return CourseLevel.beginner;
    }
  }

  @override
  void write(BinaryWriter writer, CourseLevel obj) {
    switch (obj) {
      case CourseLevel.beginner:
        writer.writeByte(0);
        break;
      case CourseLevel.intermediate:
        writer.writeByte(1);
        break;
      case CourseLevel.advanced:
        writer.writeByte(2);
        break;
      case CourseLevel.expert:
        writer.writeByte(3);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is CourseLevelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class CourseStatusAdapter extends TypeAdapter<CourseStatus> {
  @override
  final int typeId = 12;

  @override
  CourseStatus read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return CourseStatus.draft;
      case 1:
        return CourseStatus.published;
      case 2:
        return CourseStatus.archived;
      case 3:
        return CourseStatus.suspended;
      default:
        return CourseStatus.draft;
    }
  }

  @override
  void write(BinaryWriter writer, CourseStatus obj) {
    switch (obj) {
      case CourseStatus.draft:
        writer.writeByte(0);
        break;
      case CourseStatus.published:
        writer.writeByte(1);
        break;
      case CourseStatus.archived:
        writer.writeByte(2);
        break;
      case CourseStatus.suspended:
        writer.writeByte(3);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is CourseStatusAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class LessonTypeAdapter extends TypeAdapter<LessonType> {
  @override
  final int typeId = 16;

  @override
  LessonType read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return LessonType.video;
      case 1:
        return LessonType.text;
      case 2:
        return LessonType.quiz;
      case 3:
        return LessonType.assignment;
      case 4:
        return LessonType.live;
      default:
        return LessonType.video;
    }
  }

  @override
  void write(BinaryWriter writer, LessonType obj) {
    switch (obj) {
      case LessonType.video:
        writer.writeByte(0);
        break;
      case LessonType.text:
        writer.writeByte(1);
        break;
      case LessonType.quiz:
        writer.writeByte(2);
        break;
      case LessonType.assignment:
        writer.writeByte(3);
        break;
      case LessonType.live:
        writer.writeByte(4);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is LessonTypeAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}
