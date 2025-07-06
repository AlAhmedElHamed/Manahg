import 'package:equatable/equatable.dart';
import 'package:hive/hive.dart';

part 'quiz_model.g.dart';

/// Quiz model
@HiveType(typeId: 20)
class QuizModel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String title;
  
  @HiveField(2)
  final String? description;
  
  @HiveField(3)
  final String courseId;
  
  @HiveField(4)
  final String? lessonId;
  
  @HiveField(5)
  final List<QuizQuestionModel> questions;
  
  @HiveField(6)
  final int timeLimit; // in minutes, 0 means no limit
  
  @HiveField(7)
  final int passingScore; // percentage
  
  @HiveField(8)
  final int maxAttempts; // 0 means unlimited
  
  @HiveField(9)
  final bool shuffleQuestions;
  
  @HiveField(10)
  final bool shuffleAnswers;
  
  @HiveField(11)
  final bool showCorrectAnswers;
  
  @HiveField(12)
  final bool allowReview;
  
  @HiveField(13)
  final QuizType type;
  
  @HiveField(14)
  final QuizStatus status;
  
  @HiveField(15)
  final List<QuizAttemptModel> attempts;
  
  @HiveField(16)
  final DateTime createdAt;
  
  @HiveField(17)
  final DateTime updatedAt;

  const QuizModel({
    required this.id,
    required this.title,
    this.description,
    required this.courseId,
    this.lessonId,
    this.questions = const [],
    this.timeLimit = 0,
    this.passingScore = 70,
    this.maxAttempts = 0,
    this.shuffleQuestions = false,
    this.shuffleAnswers = false,
    this.showCorrectAnswers = true,
    this.allowReview = true,
    this.type = QuizType.assessment,
    this.status = QuizStatus.active,
    this.attempts = const [],
    required this.createdAt,
    required this.updatedAt,
  });

  /// Get total questions count
  int get totalQuestions => questions.length;

  /// Get total points
  int get totalPoints => questions.fold(0, (sum, question) => sum + question.points);

  /// Check if quiz has time limit
  bool get hasTimeLimit => timeLimit > 0;

  /// Check if quiz has attempt limit
  bool get hasAttemptLimit => maxAttempts > 0;

  /// Get remaining attempts
  int? get remainingAttempts {
    if (!hasAttemptLimit) return null;
    return maxAttempts - attempts.length;
  }

  /// Check if can take quiz
  bool get canTakeQuiz {
    if (!hasAttemptLimit) return true;
    return remainingAttempts! > 0;
  }

  /// Get best attempt
  QuizAttemptModel? get bestAttempt {
    if (attempts.isEmpty) return null;
    return attempts.reduce((a, b) => a.score > b.score ? a : b);
  }

  /// Get latest attempt
  QuizAttemptModel? get latestAttempt {
    if (attempts.isEmpty) return null;
    return attempts.reduce((a, b) => a.startedAt.isAfter(b.startedAt) ? a : b);
  }

  /// Check if quiz is passed
  bool get isPassed {
    final best = bestAttempt;
    return best != null && best.percentage >= passingScore;
  }

  /// Get formatted time limit
  String get formattedTimeLimit {
    if (!hasTimeLimit) return 'No time limit';
    final hours = timeLimit ~/ 60;
    final minutes = timeLimit % 60;
    if (hours > 0) {
      return '${hours}h ${minutes}m';
    }
    return '${minutes}m';
  }

  factory QuizModel.fromJson(Map<String, dynamic> json) {
    return QuizModel(
      id: json['id'] as String,
      title: json['title'] as String,
      description: json['description'] as String?,
      courseId: json['course_id'] as String,
      lessonId: json['lesson_id'] as String?,
      questions: (json['questions'] as List<dynamic>?)?.map(
        (question) => QuizQuestionModel.fromJson(question as Map<String, dynamic>),
      ).toList() ?? [],
      timeLimit: json['time_limit'] as int? ?? 0,
      passingScore: json['passing_score'] as int? ?? 70,
      maxAttempts: json['max_attempts'] as int? ?? 0,
      shuffleQuestions: json['shuffle_questions'] as bool? ?? false,
      shuffleAnswers: json['shuffle_answers'] as bool? ?? false,
      showCorrectAnswers: json['show_correct_answers'] as bool? ?? true,
      allowReview: json['allow_review'] as bool? ?? true,
      type: QuizType.fromString(json['type'] as String? ?? 'assessment'),
      status: QuizStatus.fromString(json['status'] as String? ?? 'active'),
      attempts: (json['attempts'] as List<dynamic>?)?.map(
        (attempt) => QuizAttemptModel.fromJson(attempt as Map<String, dynamic>),
      ).toList() ?? [],
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: DateTime.parse(json['updated_at'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'course_id': courseId,
      'lesson_id': lessonId,
      'questions': questions.map((question) => question.toJson()).toList(),
      'time_limit': timeLimit,
      'passing_score': passingScore,
      'max_attempts': maxAttempts,
      'shuffle_questions': shuffleQuestions,
      'shuffle_answers': shuffleAnswers,
      'show_correct_answers': showCorrectAnswers,
      'allow_review': allowReview,
      'type': type.value,
      'status': status.value,
      'attempts': attempts.map((attempt) => attempt.toJson()).toList(),
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
    };
  }

  QuizModel copyWith({
    String? id,
    String? title,
    String? description,
    String? courseId,
    String? lessonId,
    List<QuizQuestionModel>? questions,
    int? timeLimit,
    int? passingScore,
    int? maxAttempts,
    bool? shuffleQuestions,
    bool? shuffleAnswers,
    bool? showCorrectAnswers,
    bool? allowReview,
    QuizType? type,
    QuizStatus? status,
    List<QuizAttemptModel>? attempts,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return QuizModel(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      courseId: courseId ?? this.courseId,
      lessonId: lessonId ?? this.lessonId,
      questions: questions ?? this.questions,
      timeLimit: timeLimit ?? this.timeLimit,
      passingScore: passingScore ?? this.passingScore,
      maxAttempts: maxAttempts ?? this.maxAttempts,
      shuffleQuestions: shuffleQuestions ?? this.shuffleQuestions,
      shuffleAnswers: shuffleAnswers ?? this.shuffleAnswers,
      showCorrectAnswers: showCorrectAnswers ?? this.showCorrectAnswers,
      allowReview: allowReview ?? this.allowReview,
      type: type ?? this.type,
      status: status ?? this.status,
      attempts: attempts ?? this.attempts,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  @override
  List<Object?> get props => [
        id,
        title,
        description,
        courseId,
        lessonId,
        questions,
        timeLimit,
        passingScore,
        maxAttempts,
        shuffleQuestions,
        shuffleAnswers,
        showCorrectAnswers,
        allowReview,
        type,
        status,
        attempts,
        createdAt,
        updatedAt,
      ];
}

/// Quiz type enum
@HiveType(typeId: 21)
enum QuizType {
  @HiveField(0)
  assessment('assessment'),
  @HiveField(1)
  practice('practice'),
  @HiveField(2)
  survey('survey'),
  @HiveField(3)
  exam('exam');

  const QuizType(this.value);
  final String value;

  static QuizType fromString(String value) {
    return QuizType.values.firstWhere(
      (type) => type.value == value,
      orElse: () => QuizType.assessment,
    );
  }
}

/// Quiz status enum
@HiveType(typeId: 22)
enum QuizStatus {
  @HiveField(0)
  active('active'),
  @HiveField(1)
  inactive('inactive'),
  @HiveField(2)
  archived('archived');

  const QuizStatus(this.value);
  final String value;

  static QuizStatus fromString(String value) {
    return QuizStatus.values.firstWhere(
      (status) => status.value == value,
      orElse: () => QuizStatus.active,
    );
  }
}

/// Quiz question model
@HiveType(typeId: 23)
class QuizQuestionModel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String question;
  
  @HiveField(2)
  final String? explanation;
  
  @HiveField(3)
  final QuestionType type;
  
  @HiveField(4)
  final List<QuizAnswerModel> answers;
  
  @HiveField(5)
  final int points;
  
  @HiveField(6)
  final int order;
  
  @HiveField(7)
  final bool isRequired;
  
  @HiveField(8)
  final String? imageUrl;
  
  @HiveField(9)
  final String? audioUrl;
  
  @HiveField(10)
  final String? videoUrl;

  const QuizQuestionModel({
    required this.id,
    required this.question,
    this.explanation,
    required this.type,
    this.answers = const [],
    this.points = 1,
    required this.order,
    this.isRequired = true,
    this.imageUrl,
    this.audioUrl,
    this.videoUrl,
  });

  /// Get correct answers
  List<QuizAnswerModel> get correctAnswers {
    return answers.where((answer) => answer.isCorrect).toList();
  }

  /// Check if question has media
  bool get hasMedia => imageUrl != null || audioUrl != null || videoUrl != null;

  /// Check if question is multiple choice
  bool get isMultipleChoice => type == QuestionType.multipleChoice;

  /// Check if question is single choice
  bool get isSingleChoice => type == QuestionType.singleChoice;

  /// Check if question is true/false
  bool get isTrueFalse => type == QuestionType.trueFalse;

  /// Check if question is text input
  bool get isTextInput => type == QuestionType.textInput;

  factory QuizQuestionModel.fromJson(Map<String, dynamic> json) {
    return QuizQuestionModel(
      id: json['id'] as String,
      question: json['question'] as String,
      explanation: json['explanation'] as String?,
      type: QuestionType.fromString(json['type'] as String),
      answers: (json['answers'] as List<dynamic>?)?.map(
        (answer) => QuizAnswerModel.fromJson(answer as Map<String, dynamic>),
      ).toList() ?? [],
      points: json['points'] as int? ?? 1,
      order: json['order'] as int,
      isRequired: json['is_required'] as bool? ?? true,
      imageUrl: json['image_url'] as String?,
      audioUrl: json['audio_url'] as String?,
      videoUrl: json['video_url'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'question': question,
      'explanation': explanation,
      'type': type.value,
      'answers': answers.map((answer) => answer.toJson()).toList(),
      'points': points,
      'order': order,
      'is_required': isRequired,
      'image_url': imageUrl,
      'audio_url': audioUrl,
      'video_url': videoUrl,
    };
  }

  @override
  List<Object?> get props => [
        id,
        question,
        explanation,
        type,
        answers,
        points,
        order,
        isRequired,
        imageUrl,
        audioUrl,
        videoUrl,
      ];
}

/// Question type enum
@HiveType(typeId: 24)
enum QuestionType {
  @HiveField(0)
  singleChoice('single_choice'),
  @HiveField(1)
  multipleChoice('multiple_choice'),
  @HiveField(2)
  trueFalse('true_false'),
  @HiveField(3)
  textInput('text_input'),
  @HiveField(4)
  essay('essay'),
  @HiveField(5)
  matching('matching'),
  @HiveField(6)
  ordering('ordering'),
  @HiveField(7)
  fillInBlank('fill_in_blank');

  const QuestionType(this.value);
  final String value;

  static QuestionType fromString(String value) {
    return QuestionType.values.firstWhere(
      (type) => type.value == value,
      orElse: () => QuestionType.singleChoice,
    );
  }
}

/// Quiz answer model
@HiveType(typeId: 25)
class QuizAnswerModel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String text;
  
  @HiveField(2)
  final bool isCorrect;
  
  @HiveField(3)
  final int order;
  
  @HiveField(4)
  final String? explanation;
  
  @HiveField(5)
  final String? imageUrl;

  const QuizAnswerModel({
    required this.id,
    required this.text,
    required this.isCorrect,
    required this.order,
    this.explanation,
    this.imageUrl,
  });

  factory QuizAnswerModel.fromJson(Map<String, dynamic> json) {
    return QuizAnswerModel(
      id: json['id'] as String,
      text: json['text'] as String,
      isCorrect: json['is_correct'] as bool,
      order: json['order'] as int,
      explanation: json['explanation'] as String?,
      imageUrl: json['image_url'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'text': text,
      'is_correct': isCorrect,
      'order': order,
      'explanation': explanation,
      'image_url': imageUrl,
    };
  }

  @override
  List<Object?> get props => [id, text, isCorrect, order, explanation, imageUrl];
}

/// Quiz attempt model
@HiveType(typeId: 26)
class QuizAttemptModel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String quizId;
  
  @HiveField(2)
  final String userId;
  
  @HiveField(3)
  final List<QuizResponseModel> responses;
  
  @HiveField(4)
  final int score;
  
  @HiveField(5)
  final int totalPoints;
  
  @HiveField(6)
  final double percentage;
  
  @HiveField(7)
  final bool isPassed;
  
  @HiveField(8)
  final AttemptStatus status;
  
  @HiveField(9)
  final DateTime startedAt;
  
  @HiveField(10)
  final DateTime? completedAt;
  
  @HiveField(11)
  final int timeSpent; // in seconds
  
  @HiveField(12)
  final int attemptNumber;

  const QuizAttemptModel({
    required this.id,
    required this.quizId,
    required this.userId,
    this.responses = const [],
    this.score = 0,
    this.totalPoints = 0,
    this.percentage = 0.0,
    this.isPassed = false,
    this.status = AttemptStatus.inProgress,
    required this.startedAt,
    this.completedAt,
    this.timeSpent = 0,
    this.attemptNumber = 1,
  });

  /// Check if attempt is completed
  bool get isCompleted => status == AttemptStatus.completed;

  /// Check if attempt is in progress
  bool get isInProgress => status == AttemptStatus.inProgress;

  /// Get formatted time spent
  String get formattedTimeSpent {
    final hours = timeSpent ~/ 3600;
    final minutes = (timeSpent % 3600) ~/ 60;
    final seconds = timeSpent % 60;
    
    if (hours > 0) {
      return '${hours}h ${minutes}m ${seconds}s';
    } else if (minutes > 0) {
      return '${minutes}m ${seconds}s';
    } else {
      return '${seconds}s';
    }
  }

  /// Get correct responses count
  int get correctResponsesCount {
    return responses.where((response) => response.isCorrect).length;
  }

  /// Get total responses count
  int get totalResponsesCount => responses.length;

  factory QuizAttemptModel.fromJson(Map<String, dynamic> json) {
    return QuizAttemptModel(
      id: json['id'] as String,
      quizId: json['quiz_id'] as String,
      userId: json['user_id'] as String,
      responses: (json['responses'] as List<dynamic>?)?.map(
        (response) => QuizResponseModel.fromJson(response as Map<String, dynamic>),
      ).toList() ?? [],
      score: json['score'] as int? ?? 0,
      totalPoints: json['total_points'] as int? ?? 0,
      percentage: (json['percentage'] as num?)?.toDouble() ?? 0.0,
      isPassed: json['is_passed'] as bool? ?? false,
      status: AttemptStatus.fromString(json['status'] as String? ?? 'in_progress'),
      startedAt: DateTime.parse(json['started_at'] as String),
      completedAt: json['completed_at'] != null
          ? DateTime.parse(json['completed_at'] as String)
          : null,
      timeSpent: json['time_spent'] as int? ?? 0,
      attemptNumber: json['attempt_number'] as int? ?? 1,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'quiz_id': quizId,
      'user_id': userId,
      'responses': responses.map((response) => response.toJson()).toList(),
      'score': score,
      'total_points': totalPoints,
      'percentage': percentage,
      'is_passed': isPassed,
      'status': status.value,
      'started_at': startedAt.toIso8601String(),
      'completed_at': completedAt?.toIso8601String(),
      'time_spent': timeSpent,
      'attempt_number': attemptNumber,
    };
  }

  QuizAttemptModel copyWith({
    String? id,
    String? quizId,
    String? userId,
    List<QuizResponseModel>? responses,
    int? score,
    int? totalPoints,
    double? percentage,
    bool? isPassed,
    AttemptStatus? status,
    DateTime? startedAt,
    DateTime? completedAt,
    int? timeSpent,
    int? attemptNumber,
  }) {
    return QuizAttemptModel(
      id: id ?? this.id,
      quizId: quizId ?? this.quizId,
      userId: userId ?? this.userId,
      responses: responses ?? this.responses,
      score: score ?? this.score,
      totalPoints: totalPoints ?? this.totalPoints,
      percentage: percentage ?? this.percentage,
      isPassed: isPassed ?? this.isPassed,
      status: status ?? this.status,
      startedAt: startedAt ?? this.startedAt,
      completedAt: completedAt ?? this.completedAt,
      timeSpent: timeSpent ?? this.timeSpent,
      attemptNumber: attemptNumber ?? this.attemptNumber,
    );
  }

  @override
  List<Object?> get props => [
        id,
        quizId,
        userId,
        responses,
        score,
        totalPoints,
        percentage,
        isPassed,
        status,
        startedAt,
        completedAt,
        timeSpent,
        attemptNumber,
      ];
}

/// Attempt status enum
@HiveType(typeId: 27)
enum AttemptStatus {
  @HiveField(0)
  inProgress('in_progress'),
  @HiveField(1)
  completed('completed'),
  @HiveField(2)
  abandoned('abandoned'),
  @HiveField(3)
  timeExpired('time_expired');

  const AttemptStatus(this.value);
  final String value;

  static AttemptStatus fromString(String value) {
    return AttemptStatus.values.firstWhere(
      (status) => status.value == value,
      orElse: () => AttemptStatus.inProgress,
    );
  }
}

/// Quiz response model
@HiveType(typeId: 28)
class QuizResponseModel extends Equatable {
  @HiveField(0)
  final String questionId;
  
  @HiveField(1)
  final List<String> selectedAnswerIds;
  
  @HiveField(2)
  final String? textAnswer;
  
  @HiveField(3)
  final bool isCorrect;
  
  @HiveField(4)
  final int pointsEarned;
  
  @HiveField(5)
  final DateTime answeredAt;

  const QuizResponseModel({
    required this.questionId,
    this.selectedAnswerIds = const [],
    this.textAnswer,
    this.isCorrect = false,
    this.pointsEarned = 0,
    required this.answeredAt,
  });

  /// Check if response has answer
  bool get hasAnswer => selectedAnswerIds.isNotEmpty || textAnswer != null;

  factory QuizResponseModel.fromJson(Map<String, dynamic> json) {
    return QuizResponseModel(
      questionId: json['question_id'] as String,
      selectedAnswerIds: (json['selected_answer_ids'] as List<dynamic>?)?.cast<String>() ?? [],
      textAnswer: json['text_answer'] as String?,
      isCorrect: json['is_correct'] as bool? ?? false,
      pointsEarned: json['points_earned'] as int? ?? 0,
      answeredAt: DateTime.parse(json['answered_at'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'question_id': questionId,
      'selected_answer_ids': selectedAnswerIds,
      'text_answer': textAnswer,
      'is_correct': isCorrect,
      'points_earned': pointsEarned,
      'answered_at': answeredAt.toIso8601String(),
    };
  }

  QuizResponseModel copyWith({
    String? questionId,
    List<String>? selectedAnswerIds,
    String? textAnswer,
    bool? isCorrect,
    int? pointsEarned,
    DateTime? answeredAt,
  }) {
    return QuizResponseModel(
      questionId: questionId ?? this.questionId,
      selectedAnswerIds: selectedAnswerIds ?? this.selectedAnswerIds,
      textAnswer: textAnswer ?? this.textAnswer,
      isCorrect: isCorrect ?? this.isCorrect,
      pointsEarned: pointsEarned ?? this.pointsEarned,
      answeredAt: answeredAt ?? this.answeredAt,
    );
  }

  @override
  List<Object?> get props => [
        questionId,
        selectedAnswerIds,
        textAnswer,
        isCorrect,
        pointsEarned,
        answeredAt,
      ];
}