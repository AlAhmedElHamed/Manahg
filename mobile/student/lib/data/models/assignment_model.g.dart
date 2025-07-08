// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'assignment_model.dart';

// **************************************************************************
// TypeAdapterGenerator
// **************************************************************************

class AssignmentModelAdapter extends TypeAdapter<AssignmentModel> {
  @override
  final int typeId = 100;

  @override
  AssignmentModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return AssignmentModel(
      id: fields[0] as String,
      title: fields[1] as String,
      description: fields[2] as String,
      courseId: fields[3] as String,
      lessonId: fields[4] as String?,
      sectionId: fields[5] as String?,
      instructorId: fields[6] as String,
      type: fields[7] as AssignmentType,
      status: fields[8] as AssignmentStatus,
      maxPoints: fields[9] as int,
      passingPoints: fields[10] as int,
      createdAt: fields[11] as DateTime,
      dueDate: fields[12] as DateTime?,
      availableFrom: fields[13] as DateTime?,
      availableUntil: fields[14] as DateTime?,
      allowLateSubmission: fields[15] as bool,
      latePenaltyPercent: fields[16] as int?,
      maxAttempts: fields[17] as int,
      timeLimitMinutes: fields[18] as int?,
      attachmentUrls: (fields[19] as List).cast<String>(),
      allowedFileTypes: (fields[20] as List).cast<String>(),
      maxFileSize: fields[21] as int?,
      settings: fields[22] as AssignmentSettings,
      questions: (fields[23] as List).cast<AssignmentQuestionModel>(),
      rubric: fields[24] as AssignmentRubric?,
      metadata: (fields[25] as Map).cast<String, dynamic>(),
      updatedAt: fields[26] as DateTime?,
      isPublished: fields[27] as bool,
      order: fields[28] as int,
    );
  }

  @override
  void write(BinaryWriter writer, AssignmentModel obj) {
    writer
      ..writeByte(29)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.title)
      ..writeByte(2)
      ..write(obj.description)
      ..writeByte(3)
      ..write(obj.courseId)
      ..writeByte(4)
      ..write(obj.lessonId)
      ..writeByte(5)
      ..write(obj.sectionId)
      ..writeByte(6)
      ..write(obj.instructorId)
      ..writeByte(7)
      ..write(obj.type)
      ..writeByte(8)
      ..write(obj.status)
      ..writeByte(9)
      ..write(obj.maxPoints)
      ..writeByte(10)
      ..write(obj.passingPoints)
      ..writeByte(11)
      ..write(obj.createdAt)
      ..writeByte(12)
      ..write(obj.dueDate)
      ..writeByte(13)
      ..write(obj.availableFrom)
      ..writeByte(14)
      ..write(obj.availableUntil)
      ..writeByte(15)
      ..write(obj.allowLateSubmission)
      ..writeByte(16)
      ..write(obj.latePenaltyPercent)
      ..writeByte(17)
      ..write(obj.maxAttempts)
      ..writeByte(18)
      ..write(obj.timeLimitMinutes)
      ..writeByte(19)
      ..write(obj.attachmentUrls)
      ..writeByte(20)
      ..write(obj.allowedFileTypes)
      ..writeByte(21)
      ..write(obj.maxFileSize)
      ..writeByte(22)
      ..write(obj.settings)
      ..writeByte(23)
      ..write(obj.questions)
      ..writeByte(24)
      ..write(obj.rubric)
      ..writeByte(25)
      ..write(obj.metadata)
      ..writeByte(26)
      ..write(obj.updatedAt)
      ..writeByte(27)
      ..write(obj.isPublished)
      ..writeByte(28)
      ..write(obj.order);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AssignmentModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class AssignmentSubmissionModelAdapter
    extends TypeAdapter<AssignmentSubmissionModel> {
  @override
  final int typeId = 101;

  @override
  AssignmentSubmissionModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return AssignmentSubmissionModel(
      id: fields[0] as String,
      assignmentId: fields[1] as String,
      studentId: fields[2] as String,
      attemptNumber: fields[3] as int,
      status: fields[4] as SubmissionStatus,
      submittedAt: fields[5] as DateTime,
      startedAt: fields[6] as DateTime?,
      completedAt: fields[7] as DateTime?,
      answers: (fields[8] as List).cast<AssignmentAnswerModel>(),
      fileUrls: (fields[9] as List).cast<String>(),
      textSubmission: fields[10] as String?,
      score: fields[11] as int?,
      percentage: fields[12] as double?,
      grade: fields[13] as String?,
      feedback: fields[14] as String?,
      gradedAt: fields[15] as DateTime?,
      gradedBy: fields[16] as String?,
      isLate: fields[17] as bool,
      timeSpentMinutes: fields[18] as int?,
      metadata: (fields[19] as Map).cast<String, dynamic>(),
      rubricScores: (fields[20] as List?)?.cast<AssignmentRubricScore>(),
    );
  }

  @override
  void write(BinaryWriter writer, AssignmentSubmissionModel obj) {
    writer
      ..writeByte(21)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.assignmentId)
      ..writeByte(2)
      ..write(obj.studentId)
      ..writeByte(3)
      ..write(obj.attemptNumber)
      ..writeByte(4)
      ..write(obj.status)
      ..writeByte(5)
      ..write(obj.submittedAt)
      ..writeByte(6)
      ..write(obj.startedAt)
      ..writeByte(7)
      ..write(obj.completedAt)
      ..writeByte(8)
      ..write(obj.answers)
      ..writeByte(9)
      ..write(obj.fileUrls)
      ..writeByte(10)
      ..write(obj.textSubmission)
      ..writeByte(11)
      ..write(obj.score)
      ..writeByte(12)
      ..write(obj.percentage)
      ..writeByte(13)
      ..write(obj.grade)
      ..writeByte(14)
      ..write(obj.feedback)
      ..writeByte(15)
      ..write(obj.gradedAt)
      ..writeByte(16)
      ..write(obj.gradedBy)
      ..writeByte(17)
      ..write(obj.isLate)
      ..writeByte(18)
      ..write(obj.timeSpentMinutes)
      ..writeByte(19)
      ..write(obj.metadata)
      ..writeByte(20)
      ..write(obj.rubricScores);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AssignmentSubmissionModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class AssignmentQuestionModelAdapter
    extends TypeAdapter<AssignmentQuestionModel> {
  @override
  final int typeId = 102;

  @override
  AssignmentQuestionModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return AssignmentQuestionModel(
      id: fields[0] as String,
      question: fields[1] as String,
      type: fields[2] as AssignmentQuestionType,
      points: fields[3] as int,
      order: fields[4] as int,
      isRequired: fields[5] as bool,
      options: (fields[6] as List).cast<String>(),
      correctAnswers: (fields[7] as List).cast<String>(),
      explanation: fields[8] as String?,
      imageUrl: fields[9] as String?,
      videoUrl: fields[10] as String?,
      metadata: (fields[11] as Map).cast<String, dynamic>(),
    );
  }

  @override
  void write(BinaryWriter writer, AssignmentQuestionModel obj) {
    writer
      ..writeByte(12)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.question)
      ..writeByte(2)
      ..write(obj.type)
      ..writeByte(3)
      ..write(obj.points)
      ..writeByte(4)
      ..write(obj.order)
      ..writeByte(5)
      ..write(obj.isRequired)
      ..writeByte(6)
      ..write(obj.options)
      ..writeByte(7)
      ..write(obj.correctAnswers)
      ..writeByte(8)
      ..write(obj.explanation)
      ..writeByte(9)
      ..write(obj.imageUrl)
      ..writeByte(10)
      ..write(obj.videoUrl)
      ..writeByte(11)
      ..write(obj.metadata);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AssignmentQuestionModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class AssignmentAnswerModelAdapter extends TypeAdapter<AssignmentAnswerModel> {
  @override
  final int typeId = 103;

  @override
  AssignmentAnswerModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return AssignmentAnswerModel(
      questionId: fields[0] as String,
      selectedOptions: (fields[1] as List).cast<String>(),
      textAnswer: fields[2] as String?,
      fileUrls: (fields[3] as List).cast<String>(),
      isCorrect: fields[4] as bool,
      pointsEarned: fields[5] as int,
      feedback: fields[6] as String?,
      answeredAt: fields[7] as DateTime,
    );
  }

  @override
  void write(BinaryWriter writer, AssignmentAnswerModel obj) {
    writer
      ..writeByte(8)
      ..writeByte(0)
      ..write(obj.questionId)
      ..writeByte(1)
      ..write(obj.selectedOptions)
      ..writeByte(2)
      ..write(obj.textAnswer)
      ..writeByte(3)
      ..write(obj.fileUrls)
      ..writeByte(4)
      ..write(obj.isCorrect)
      ..writeByte(5)
      ..write(obj.pointsEarned)
      ..writeByte(6)
      ..write(obj.feedback)
      ..writeByte(7)
      ..write(obj.answeredAt);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AssignmentAnswerModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class AssignmentSettingsAdapter extends TypeAdapter<AssignmentSettings> {
  @override
  final int typeId = 104;

  @override
  AssignmentSettings read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return AssignmentSettings(
      shuffleQuestions: fields[0] as bool,
      shuffleOptions: fields[1] as bool,
      showCorrectAnswers: fields[2] as bool,
      showExplanations: fields[3] as bool,
      allowReview: fields[4] as bool,
      requireAllQuestions: fields[5] as bool,
      preventCheating: fields[6] as bool,
      lockdownBrowser: fields[7] as bool,
      webcamMonitoring: fields[8] as bool,
      screenRecording: fields[9] as bool,
    );
  }

  @override
  void write(BinaryWriter writer, AssignmentSettings obj) {
    writer
      ..writeByte(10)
      ..writeByte(0)
      ..write(obj.shuffleQuestions)
      ..writeByte(1)
      ..write(obj.shuffleOptions)
      ..writeByte(2)
      ..write(obj.showCorrectAnswers)
      ..writeByte(3)
      ..write(obj.showExplanations)
      ..writeByte(4)
      ..write(obj.allowReview)
      ..writeByte(5)
      ..write(obj.requireAllQuestions)
      ..writeByte(6)
      ..write(obj.preventCheating)
      ..writeByte(7)
      ..write(obj.lockdownBrowser)
      ..writeByte(8)
      ..write(obj.webcamMonitoring)
      ..writeByte(9)
      ..write(obj.screenRecording);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AssignmentSettingsAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class AssignmentRubricAdapter extends TypeAdapter<AssignmentRubric> {
  @override
  final int typeId = 105;

  @override
  AssignmentRubric read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return AssignmentRubric(
      id: fields[0] as String,
      title: fields[1] as String,
      description: fields[2] as String,
      criteria: (fields[3] as List).cast<RubricCriterion>(),
      totalPoints: fields[4] as int,
    );
  }

  @override
  void write(BinaryWriter writer, AssignmentRubric obj) {
    writer
      ..writeByte(5)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.title)
      ..writeByte(2)
      ..write(obj.description)
      ..writeByte(3)
      ..write(obj.criteria)
      ..writeByte(4)
      ..write(obj.totalPoints);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AssignmentRubricAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class RubricCriterionAdapter extends TypeAdapter<RubricCriterion> {
  @override
  final int typeId = 106;

  @override
  RubricCriterion read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return RubricCriterion(
      id: fields[0] as String,
      name: fields[1] as String,
      description: fields[2] as String,
      maxPoints: fields[3] as int,
      levels: (fields[4] as List).cast<RubricLevel>(),
    );
  }

  @override
  void write(BinaryWriter writer, RubricCriterion obj) {
    writer
      ..writeByte(5)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.name)
      ..writeByte(2)
      ..write(obj.description)
      ..writeByte(3)
      ..write(obj.maxPoints)
      ..writeByte(4)
      ..write(obj.levels);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is RubricCriterionAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class RubricLevelAdapter extends TypeAdapter<RubricLevel> {
  @override
  final int typeId = 107;

  @override
  RubricLevel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return RubricLevel(
      id: fields[0] as String,
      name: fields[1] as String,
      description: fields[2] as String,
      points: fields[3] as int,
    );
  }

  @override
  void write(BinaryWriter writer, RubricLevel obj) {
    writer
      ..writeByte(4)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.name)
      ..writeByte(2)
      ..write(obj.description)
      ..writeByte(3)
      ..write(obj.points);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is RubricLevelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class AssignmentRubricScoreAdapter extends TypeAdapter<AssignmentRubricScore> {
  @override
  final int typeId = 108;

  @override
  AssignmentRubricScore read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return AssignmentRubricScore(
      criterionId: fields[0] as String,
      levelId: fields[1] as String,
      points: fields[2] as int,
      feedback: fields[3] as String?,
    );
  }

  @override
  void write(BinaryWriter writer, AssignmentRubricScore obj) {
    writer
      ..writeByte(4)
      ..writeByte(0)
      ..write(obj.criterionId)
      ..writeByte(1)
      ..write(obj.levelId)
      ..writeByte(2)
      ..write(obj.points)
      ..writeByte(3)
      ..write(obj.feedback);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AssignmentRubricScoreAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class AssignmentTypeAdapter extends TypeAdapter<AssignmentType> {
  @override
  final int typeId = 109;

  @override
  AssignmentType read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return AssignmentType.quiz;
      case 1:
        return AssignmentType.essay;
      case 2:
        return AssignmentType.project;
      case 3:
        return AssignmentType.presentation;
      case 4:
        return AssignmentType.discussion;
      case 5:
        return AssignmentType.fileUpload;
      case 6:
        return AssignmentType.mixed;
      default:
        return AssignmentType.quiz;
    }
  }

  @override
  void write(BinaryWriter writer, AssignmentType obj) {
    switch (obj) {
      case AssignmentType.quiz:
        writer.writeByte(0);
        break;
      case AssignmentType.essay:
        writer.writeByte(1);
        break;
      case AssignmentType.project:
        writer.writeByte(2);
        break;
      case AssignmentType.presentation:
        writer.writeByte(3);
        break;
      case AssignmentType.discussion:
        writer.writeByte(4);
        break;
      case AssignmentType.fileUpload:
        writer.writeByte(5);
        break;
      case AssignmentType.mixed:
        writer.writeByte(6);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AssignmentTypeAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class AssignmentStatusAdapter extends TypeAdapter<AssignmentStatus> {
  @override
  final int typeId = 110;

  @override
  AssignmentStatus read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return AssignmentStatus.draft;
      case 1:
        return AssignmentStatus.published;
      case 2:
        return AssignmentStatus.archived;
      default:
        return AssignmentStatus.draft;
    }
  }

  @override
  void write(BinaryWriter writer, AssignmentStatus obj) {
    switch (obj) {
      case AssignmentStatus.draft:
        writer.writeByte(0);
        break;
      case AssignmentStatus.published:
        writer.writeByte(1);
        break;
      case AssignmentStatus.archived:
        writer.writeByte(2);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AssignmentStatusAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class SubmissionStatusAdapter extends TypeAdapter<SubmissionStatus> {
  @override
  final int typeId = 111;

  @override
  SubmissionStatus read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return SubmissionStatus.notStarted;
      case 1:
        return SubmissionStatus.inProgress;
      case 2:
        return SubmissionStatus.submitted;
      case 3:
        return SubmissionStatus.graded;
      case 4:
        return SubmissionStatus.returned;
      default:
        return SubmissionStatus.notStarted;
    }
  }

  @override
  void write(BinaryWriter writer, SubmissionStatus obj) {
    switch (obj) {
      case SubmissionStatus.notStarted:
        writer.writeByte(0);
        break;
      case SubmissionStatus.inProgress:
        writer.writeByte(1);
        break;
      case SubmissionStatus.submitted:
        writer.writeByte(2);
        break;
      case SubmissionStatus.graded:
        writer.writeByte(3);
        break;
      case SubmissionStatus.returned:
        writer.writeByte(4);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is SubmissionStatusAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class AssignmentQuestionTypeAdapter
    extends TypeAdapter<AssignmentQuestionType> {
  @override
  final int typeId = 112;

  @override
  AssignmentQuestionType read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return AssignmentQuestionType.multipleChoice;
      case 1:
        return AssignmentQuestionType.multipleSelect;
      case 2:
        return AssignmentQuestionType.trueFalse;
      case 3:
        return AssignmentQuestionType.shortAnswer;
      case 4:
        return AssignmentQuestionType.essay;
      case 5:
        return AssignmentQuestionType.fileUpload;
      case 6:
        return AssignmentQuestionType.fillInTheBlank;
      case 7:
        return AssignmentQuestionType.matching;
      case 8:
        return AssignmentQuestionType.ordering;
      default:
        return AssignmentQuestionType.multipleChoice;
    }
  }

  @override
  void write(BinaryWriter writer, AssignmentQuestionType obj) {
    switch (obj) {
      case AssignmentQuestionType.multipleChoice:
        writer.writeByte(0);
        break;
      case AssignmentQuestionType.multipleSelect:
        writer.writeByte(1);
        break;
      case AssignmentQuestionType.trueFalse:
        writer.writeByte(2);
        break;
      case AssignmentQuestionType.shortAnswer:
        writer.writeByte(3);
        break;
      case AssignmentQuestionType.essay:
        writer.writeByte(4);
        break;
      case AssignmentQuestionType.fileUpload:
        writer.writeByte(5);
        break;
      case AssignmentQuestionType.fillInTheBlank:
        writer.writeByte(6);
        break;
      case AssignmentQuestionType.matching:
        writer.writeByte(7);
        break;
      case AssignmentQuestionType.ordering:
        writer.writeByte(8);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AssignmentQuestionTypeAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}
