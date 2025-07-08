// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'quiz_model.dart';

// **************************************************************************
// TypeAdapterGenerator
// **************************************************************************

class QuizModelAdapter extends TypeAdapter<QuizModel> {
  @override
  final int typeId = 20;

  @override
  QuizModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return QuizModel(
      id: fields[0] as String,
      title: fields[1] as String,
      description: fields[2] as String?,
      courseId: fields[3] as String,
      lessonId: fields[4] as String?,
      questions: (fields[5] as List).cast<QuizQuestionModel>(),
      timeLimit: fields[6] as int,
      passingScore: fields[7] as int,
      maxAttempts: fields[8] as int,
      shuffleQuestions: fields[9] as bool,
      shuffleAnswers: fields[10] as bool,
      showCorrectAnswers: fields[11] as bool,
      allowReview: fields[12] as bool,
      type: fields[13] as QuizType,
      status: fields[14] as QuizStatus,
      attempts: (fields[15] as List).cast<QuizAttemptModel>(),
      createdAt: fields[16] as DateTime,
      updatedAt: fields[17] as DateTime,
    );
  }

  @override
  void write(BinaryWriter writer, QuizModel obj) {
    writer
      ..writeByte(18)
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
      ..write(obj.questions)
      ..writeByte(6)
      ..write(obj.timeLimit)
      ..writeByte(7)
      ..write(obj.passingScore)
      ..writeByte(8)
      ..write(obj.maxAttempts)
      ..writeByte(9)
      ..write(obj.shuffleQuestions)
      ..writeByte(10)
      ..write(obj.shuffleAnswers)
      ..writeByte(11)
      ..write(obj.showCorrectAnswers)
      ..writeByte(12)
      ..write(obj.allowReview)
      ..writeByte(13)
      ..write(obj.type)
      ..writeByte(14)
      ..write(obj.status)
      ..writeByte(15)
      ..write(obj.attempts)
      ..writeByte(16)
      ..write(obj.createdAt)
      ..writeByte(17)
      ..write(obj.updatedAt);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is QuizModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class QuizQuestionModelAdapter extends TypeAdapter<QuizQuestionModel> {
  @override
  final int typeId = 23;

  @override
  QuizQuestionModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return QuizQuestionModel(
      id: fields[0] as String,
      question: fields[1] as String,
      explanation: fields[2] as String?,
      type: fields[3] as QuestionType,
      answers: (fields[4] as List).cast<QuizAnswerModel>(),
      points: fields[5] as int,
      order: fields[6] as int,
      isRequired: fields[7] as bool,
      imageUrl: fields[8] as String?,
      audioUrl: fields[9] as String?,
      videoUrl: fields[10] as String?,
    );
  }

  @override
  void write(BinaryWriter writer, QuizQuestionModel obj) {
    writer
      ..writeByte(11)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.question)
      ..writeByte(2)
      ..write(obj.explanation)
      ..writeByte(3)
      ..write(obj.type)
      ..writeByte(4)
      ..write(obj.answers)
      ..writeByte(5)
      ..write(obj.points)
      ..writeByte(6)
      ..write(obj.order)
      ..writeByte(7)
      ..write(obj.isRequired)
      ..writeByte(8)
      ..write(obj.imageUrl)
      ..writeByte(9)
      ..write(obj.audioUrl)
      ..writeByte(10)
      ..write(obj.videoUrl);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is QuizQuestionModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class QuizAnswerModelAdapter extends TypeAdapter<QuizAnswerModel> {
  @override
  final int typeId = 25;

  @override
  QuizAnswerModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return QuizAnswerModel(
      id: fields[0] as String,
      text: fields[1] as String,
      isCorrect: fields[2] as bool,
      order: fields[3] as int,
      explanation: fields[4] as String?,
      imageUrl: fields[5] as String?,
    );
  }

  @override
  void write(BinaryWriter writer, QuizAnswerModel obj) {
    writer
      ..writeByte(6)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.text)
      ..writeByte(2)
      ..write(obj.isCorrect)
      ..writeByte(3)
      ..write(obj.order)
      ..writeByte(4)
      ..write(obj.explanation)
      ..writeByte(5)
      ..write(obj.imageUrl);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is QuizAnswerModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class QuizAttemptModelAdapter extends TypeAdapter<QuizAttemptModel> {
  @override
  final int typeId = 26;

  @override
  QuizAttemptModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return QuizAttemptModel(
      id: fields[0] as String,
      quizId: fields[1] as String,
      userId: fields[2] as String,
      responses: (fields[3] as List).cast<QuizResponseModel>(),
      score: fields[4] as int,
      totalPoints: fields[5] as int,
      percentage: fields[6] as double,
      isPassed: fields[7] as bool,
      status: fields[8] as AttemptStatus,
      startedAt: fields[9] as DateTime,
      completedAt: fields[10] as DateTime?,
      timeSpent: fields[11] as int,
      attemptNumber: fields[12] as int,
    );
  }

  @override
  void write(BinaryWriter writer, QuizAttemptModel obj) {
    writer
      ..writeByte(13)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.quizId)
      ..writeByte(2)
      ..write(obj.userId)
      ..writeByte(3)
      ..write(obj.responses)
      ..writeByte(4)
      ..write(obj.score)
      ..writeByte(5)
      ..write(obj.totalPoints)
      ..writeByte(6)
      ..write(obj.percentage)
      ..writeByte(7)
      ..write(obj.isPassed)
      ..writeByte(8)
      ..write(obj.status)
      ..writeByte(9)
      ..write(obj.startedAt)
      ..writeByte(10)
      ..write(obj.completedAt)
      ..writeByte(11)
      ..write(obj.timeSpent)
      ..writeByte(12)
      ..write(obj.attemptNumber);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is QuizAttemptModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class QuizResponseModelAdapter extends TypeAdapter<QuizResponseModel> {
  @override
  final int typeId = 28;

  @override
  QuizResponseModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return QuizResponseModel(
      questionId: fields[0] as String,
      selectedAnswerIds: (fields[1] as List).cast<String>(),
      textAnswer: fields[2] as String?,
      isCorrect: fields[3] as bool,
      pointsEarned: fields[4] as int,
      answeredAt: fields[5] as DateTime,
    );
  }

  @override
  void write(BinaryWriter writer, QuizResponseModel obj) {
    writer
      ..writeByte(6)
      ..writeByte(0)
      ..write(obj.questionId)
      ..writeByte(1)
      ..write(obj.selectedAnswerIds)
      ..writeByte(2)
      ..write(obj.textAnswer)
      ..writeByte(3)
      ..write(obj.isCorrect)
      ..writeByte(4)
      ..write(obj.pointsEarned)
      ..writeByte(5)
      ..write(obj.answeredAt);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is QuizResponseModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class QuizTypeAdapter extends TypeAdapter<QuizType> {
  @override
  final int typeId = 21;

  @override
  QuizType read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return QuizType.assessment;
      case 1:
        return QuizType.practice;
      case 2:
        return QuizType.survey;
      case 3:
        return QuizType.exam;
      default:
        return QuizType.assessment;
    }
  }

  @override
  void write(BinaryWriter writer, QuizType obj) {
    switch (obj) {
      case QuizType.assessment:
        writer.writeByte(0);
        break;
      case QuizType.practice:
        writer.writeByte(1);
        break;
      case QuizType.survey:
        writer.writeByte(2);
        break;
      case QuizType.exam:
        writer.writeByte(3);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is QuizTypeAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class QuizStatusAdapter extends TypeAdapter<QuizStatus> {
  @override
  final int typeId = 22;

  @override
  QuizStatus read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return QuizStatus.active;
      case 1:
        return QuizStatus.inactive;
      case 2:
        return QuizStatus.archived;
      default:
        return QuizStatus.active;
    }
  }

  @override
  void write(BinaryWriter writer, QuizStatus obj) {
    switch (obj) {
      case QuizStatus.active:
        writer.writeByte(0);
        break;
      case QuizStatus.inactive:
        writer.writeByte(1);
        break;
      case QuizStatus.archived:
        writer.writeByte(2);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is QuizStatusAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class QuestionTypeAdapter extends TypeAdapter<QuestionType> {
  @override
  final int typeId = 24;

  @override
  QuestionType read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return QuestionType.singleChoice;
      case 1:
        return QuestionType.multipleChoice;
      case 2:
        return QuestionType.trueFalse;
      case 3:
        return QuestionType.textInput;
      case 4:
        return QuestionType.essay;
      case 5:
        return QuestionType.matching;
      case 6:
        return QuestionType.ordering;
      case 7:
        return QuestionType.fillInBlank;
      default:
        return QuestionType.singleChoice;
    }
  }

  @override
  void write(BinaryWriter writer, QuestionType obj) {
    switch (obj) {
      case QuestionType.singleChoice:
        writer.writeByte(0);
        break;
      case QuestionType.multipleChoice:
        writer.writeByte(1);
        break;
      case QuestionType.trueFalse:
        writer.writeByte(2);
        break;
      case QuestionType.textInput:
        writer.writeByte(3);
        break;
      case QuestionType.essay:
        writer.writeByte(4);
        break;
      case QuestionType.matching:
        writer.writeByte(5);
        break;
      case QuestionType.ordering:
        writer.writeByte(6);
        break;
      case QuestionType.fillInBlank:
        writer.writeByte(7);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is QuestionTypeAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class AttemptStatusAdapter extends TypeAdapter<AttemptStatus> {
  @override
  final int typeId = 27;

  @override
  AttemptStatus read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return AttemptStatus.inProgress;
      case 1:
        return AttemptStatus.completed;
      case 2:
        return AttemptStatus.abandoned;
      case 3:
        return AttemptStatus.timeExpired;
      default:
        return AttemptStatus.inProgress;
    }
  }

  @override
  void write(BinaryWriter writer, AttemptStatus obj) {
    switch (obj) {
      case AttemptStatus.inProgress:
        writer.writeByte(0);
        break;
      case AttemptStatus.completed:
        writer.writeByte(1);
        break;
      case AttemptStatus.abandoned:
        writer.writeByte(2);
        break;
      case AttemptStatus.timeExpired:
        writer.writeByte(3);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AttemptStatusAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}
