import 'package:equatable/equatable.dart';
import 'package:hive/hive.dart';

part 'assignment_model.g.dart';

/// Assignment model
@HiveType(typeId: 100)
class AssignmentModel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String title;
  
  @HiveField(2)
  final String description;
  
  @HiveField(3)
  final String courseId;
  
  @HiveField(4)
  final String? lessonId;
  
  @HiveField(5)
  final String? sectionId;
  
  @HiveField(6)
  final String instructorId;
  
  @HiveField(7)
  final AssignmentType type;
  
  @HiveField(8)
  final AssignmentStatus status;
  
  @HiveField(9)
  final int maxPoints;
  
  @HiveField(10)
  final int passingPoints;
  
  @HiveField(11)
  final DateTime createdAt;
  
  @HiveField(12)
  final DateTime? dueDate;
  
  @HiveField(13)
  final DateTime? availableFrom;
  
  @HiveField(14)
  final DateTime? availableUntil;
  
  @HiveField(15)
  final bool allowLateSubmission;
  
  @HiveField(16)
  final int? latePenaltyPercent;
  
  @HiveField(17)
  final int maxAttempts;
  
  @HiveField(18)
  final int? timeLimitMinutes;
  
  @HiveField(19)
  final List<String> attachmentUrls;
  
  @HiveField(20)
  final List<String> allowedFileTypes;
  
  @HiveField(21)
  final int? maxFileSize; // in MB
  
  @HiveField(22)
  final AssignmentSettings settings;
  
  @HiveField(23)
  final List<AssignmentQuestionModel> questions;
  
  @HiveField(24)
  final AssignmentRubric? rubric;
  
  @HiveField(25)
  final Map<String, dynamic> metadata;
  
  @HiveField(26)
  final DateTime? updatedAt;
  
  @HiveField(27)
  final bool isPublished;
  
  @HiveField(28)
  final int order;

  const AssignmentModel({
    required this.id,
    required this.title,
    required this.description,
    required this.courseId,
    this.lessonId,
    this.sectionId,
    required this.instructorId,
    required this.type,
    required this.status,
    required this.maxPoints,
    required this.passingPoints,
    required this.createdAt,
    this.dueDate,
    this.availableFrom,
    this.availableUntil,
    this.allowLateSubmission = false,
    this.latePenaltyPercent,
    this.maxAttempts = 1,
    this.timeLimitMinutes,
    this.attachmentUrls = const [],
    this.allowedFileTypes = const [],
    this.maxFileSize,
    required this.settings,
    this.questions = const [],
    this.rubric,
    this.metadata = const {},
    this.updatedAt,
    this.isPublished = false,
    this.order = 0,
  });

  /// Check if assignment is available now
  bool get isAvailable {
    final now = DateTime.now();
    
    if (availableFrom != null && now.isBefore(availableFrom!)) {
      return false;
    }
    
    if (availableUntil != null && now.isAfter(availableUntil!)) {
      return false;
    }
    
    return isPublished;
  }

  /// Check if assignment is overdue
  bool get isOverdue {
    if (dueDate == null) return false;
    return DateTime.now().isAfter(dueDate!);
  }

  /// Check if assignment is due soon (within 24 hours)
  bool get isDueSoon {
    if (dueDate == null) return false;
    final now = DateTime.now();
    final timeDiff = dueDate!.difference(now);
    return timeDiff.inHours <= 24 && timeDiff.inHours > 0;
  }

  /// Get time remaining until due date
  Duration? get timeRemaining {
    if (dueDate == null) return null;
    final now = DateTime.now();
    if (now.isAfter(dueDate!)) return Duration.zero;
    return dueDate!.difference(now);
  }

  /// Get formatted time remaining
  String get formattedTimeRemaining {
    final remaining = timeRemaining;
    if (remaining == null) return 'No due date';
    if (remaining == Duration.zero) return 'Overdue';
    
    final days = remaining.inDays;
    final hours = remaining.inHours % 24;
    final minutes = remaining.inMinutes % 60;
    
    if (days > 0) {
      return '$days day${days == 1 ? '' : 's'} remaining';
    } else if (hours > 0) {
      return '$hours hour${hours == 1 ? '' : 's'} remaining';
    } else {
      return '$minutes minute${minutes == 1 ? '' : 's'} remaining';
    }
  }

  /// Get total questions count
  int get totalQuestions => questions.length;

  /// Check if assignment has time limit
  bool get hasTimeLimit => timeLimitMinutes != null && timeLimitMinutes! > 0;

  /// Get formatted time limit
  String get formattedTimeLimit {
    if (!hasTimeLimit) return 'No time limit';
    final hours = timeLimitMinutes! ~/ 60;
    final minutes = timeLimitMinutes! % 60;
    
    if (hours > 0) {
      return '${hours}h ${minutes}m';
    } else {
      return '${minutes}m';
    }
  }

  /// Check if file uploads are allowed
  bool get allowsFileUploads => allowedFileTypes.isNotEmpty;

  /// Get formatted max file size
  String get formattedMaxFileSize {
    if (maxFileSize == null) return 'No limit';
    return '${maxFileSize}MB';
  }

  factory AssignmentModel.fromJson(Map<String, dynamic> json) {
    return AssignmentModel(
      id: json['id'] as String,
      title: json['title'] as String,
      description: json['description'] as String,
      courseId: json['course_id'] as String,
      lessonId: json['lesson_id'] as String?,
      sectionId: json['section_id'] as String?,
      instructorId: json['instructor_id'] as String,
      type: AssignmentType.fromString(json['type'] as String),
      status: AssignmentStatus.fromString(json['status'] as String),
      maxPoints: json['max_points'] as int,
      passingPoints: json['passing_points'] as int,
      createdAt: DateTime.parse(json['created_at'] as String),
      dueDate: json['due_date'] != null ? DateTime.parse(json['due_date'] as String) : null,
      availableFrom: json['available_from'] != null ? DateTime.parse(json['available_from'] as String) : null,
      availableUntil: json['available_until'] != null ? DateTime.parse(json['available_until'] as String) : null,
      allowLateSubmission: json['allow_late_submission'] as bool? ?? false,
      latePenaltyPercent: json['late_penalty_percent'] as int?,
      maxAttempts: json['max_attempts'] as int? ?? 1,
      timeLimitMinutes: json['time_limit_minutes'] as int?,
      attachmentUrls: (json['attachment_urls'] as List<dynamic>?)
          ?.map((url) => url as String)
          .toList() ?? [],
      allowedFileTypes: (json['allowed_file_types'] as List<dynamic>?)
          ?.map((type) => type as String)
          .toList() ?? [],
      maxFileSize: json['max_file_size'] as int?,
      settings: AssignmentSettings.fromJson(json['settings'] as Map<String, dynamic>),
      questions: (json['questions'] as List<dynamic>?)
          ?.map((q) => AssignmentQuestionModel.fromJson(q as Map<String, dynamic>))
          .toList() ?? [],
      rubric: json['rubric'] != null
          ? AssignmentRubric.fromJson(json['rubric'] as Map<String, dynamic>)
          : null,
      metadata: json['metadata'] as Map<String, dynamic>? ?? {},
      updatedAt: json['updated_at'] != null ? DateTime.parse(json['updated_at'] as String) : null,
      isPublished: json['is_published'] as bool? ?? false,
      order: json['order'] as int? ?? 0,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'course_id': courseId,
      'lesson_id': lessonId,
      'section_id': sectionId,
      'instructor_id': instructorId,
      'type': type.value,
      'status': status.value,
      'max_points': maxPoints,
      'passing_points': passingPoints,
      'created_at': createdAt.toIso8601String(),
      'due_date': dueDate?.toIso8601String(),
      'available_from': availableFrom?.toIso8601String(),
      'available_until': availableUntil?.toIso8601String(),
      'allow_late_submission': allowLateSubmission,
      'late_penalty_percent': latePenaltyPercent,
      'max_attempts': maxAttempts,
      'time_limit_minutes': timeLimitMinutes,
      'attachment_urls': attachmentUrls,
      'allowed_file_types': allowedFileTypes,
      'max_file_size': maxFileSize,
      'settings': settings.toJson(),
      'questions': questions.map((q) => q.toJson()).toList(),
      'rubric': rubric?.toJson(),
      'metadata': metadata,
      'updated_at': updatedAt?.toIso8601String(),
      'is_published': isPublished,
      'order': order,
    };
  }

  AssignmentModel copyWith({
    String? id,
    String? title,
    String? description,
    String? courseId,
    String? lessonId,
    String? sectionId,
    String? instructorId,
    AssignmentType? type,
    AssignmentStatus? status,
    int? maxPoints,
    int? passingPoints,
    DateTime? createdAt,
    DateTime? dueDate,
    DateTime? availableFrom,
    DateTime? availableUntil,
    bool? allowLateSubmission,
    int? latePenaltyPercent,
    int? maxAttempts,
    int? timeLimitMinutes,
    List<String>? attachmentUrls,
    List<String>? allowedFileTypes,
    int? maxFileSize,
    AssignmentSettings? settings,
    List<AssignmentQuestionModel>? questions,
    AssignmentRubric? rubric,
    Map<String, dynamic>? metadata,
    DateTime? updatedAt,
    bool? isPublished,
    int? order,
  }) {
    return AssignmentModel(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      courseId: courseId ?? this.courseId,
      lessonId: lessonId ?? this.lessonId,
      sectionId: sectionId ?? this.sectionId,
      instructorId: instructorId ?? this.instructorId,
      type: type ?? this.type,
      status: status ?? this.status,
      maxPoints: maxPoints ?? this.maxPoints,
      passingPoints: passingPoints ?? this.passingPoints,
      createdAt: createdAt ?? this.createdAt,
      dueDate: dueDate ?? this.dueDate,
      availableFrom: availableFrom ?? this.availableFrom,
      availableUntil: availableUntil ?? this.availableUntil,
      allowLateSubmission: allowLateSubmission ?? this.allowLateSubmission,
      latePenaltyPercent: latePenaltyPercent ?? this.latePenaltyPercent,
      maxAttempts: maxAttempts ?? this.maxAttempts,
      timeLimitMinutes: timeLimitMinutes ?? this.timeLimitMinutes,
      attachmentUrls: attachmentUrls ?? this.attachmentUrls,
      allowedFileTypes: allowedFileTypes ?? this.allowedFileTypes,
      maxFileSize: maxFileSize ?? this.maxFileSize,
      settings: settings ?? this.settings,
      questions: questions ?? this.questions,
      rubric: rubric ?? this.rubric,
      metadata: metadata ?? this.metadata,
      updatedAt: updatedAt ?? DateTime.now(),
      isPublished: isPublished ?? this.isPublished,
      order: order ?? this.order,
    );
  }

  @override
  List<Object?> get props => [
        id,
        title,
        description,
        courseId,
        lessonId,
        sectionId,
        instructorId,
        type,
        status,
        maxPoints,
        passingPoints,
        createdAt,
        dueDate,
        availableFrom,
        availableUntil,
        allowLateSubmission,
        latePenaltyPercent,
        maxAttempts,
        timeLimitMinutes,
        attachmentUrls,
        allowedFileTypes,
        maxFileSize,
        settings,
        questions,
        rubric,
        metadata,
        updatedAt,
        isPublished,
        order,
      ];
}

/// Assignment submission model
@HiveType(typeId: 101)
class AssignmentSubmissionModel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String assignmentId;
  
  @HiveField(2)
  final String studentId;
  
  @HiveField(3)
  final int attemptNumber;
  
  @HiveField(4)
  final SubmissionStatus status;
  
  @HiveField(5)
  final DateTime submittedAt;
  
  @HiveField(6)
  final DateTime? startedAt;
  
  @HiveField(7)
  final DateTime? completedAt;
  
  @HiveField(8)
  final List<AssignmentAnswerModel> answers;
  
  @HiveField(9)
  final List<String> fileUrls;
  
  @HiveField(10)
  final String? textSubmission;
  
  @HiveField(11)
  final int? score;
  
  @HiveField(12)
  final double? percentage;
  
  @HiveField(13)
  final String? grade;
  
  @HiveField(14)
  final String? feedback;
  
  @HiveField(15)
  final DateTime? gradedAt;
  
  @HiveField(16)
  final String? gradedBy;
  
  @HiveField(17)
  final bool isLate;
  
  @HiveField(18)
  final int? timeSpentMinutes;
  
  @HiveField(19)
  final Map<String, dynamic> metadata;
  
  @HiveField(20)
  final List<AssignmentRubricScore>? rubricScores;

  const AssignmentSubmissionModel({
    required this.id,
    required this.assignmentId,
    required this.studentId,
    required this.attemptNumber,
    required this.status,
    required this.submittedAt,
    this.startedAt,
    this.completedAt,
    this.answers = const [],
    this.fileUrls = const [],
    this.textSubmission,
    this.score,
    this.percentage,
    this.grade,
    this.feedback,
    this.gradedAt,
    this.gradedBy,
    this.isLate = false,
    this.timeSpentMinutes,
    this.metadata = const {},
    this.rubricScores,
  });

  /// Check if submission is graded
  bool get isGraded => status == SubmissionStatus.graded;

  /// Check if submission is pending grading
  bool get isPendingGrading => status == SubmissionStatus.submitted;

  /// Get formatted score
  String get formattedScore {
    if (score == null) return 'Not graded';
    return '$score points';
  }

  /// Get formatted percentage
  String get formattedPercentage {
    if (percentage == null) return 'Not graded';
    return '${percentage!.toStringAsFixed(1)}%';
  }

  /// Get formatted time spent
  String get formattedTimeSpent {
    if (timeSpentMinutes == null) return 'Unknown';
    final hours = timeSpentMinutes! ~/ 60;
    final minutes = timeSpentMinutes! % 60;
    
    if (hours > 0) {
      return '${hours}h ${minutes}m';
    } else {
      return '${minutes}m';
    }
  }

  /// Get submission duration
  Duration? get submissionDuration {
    if (startedAt == null || completedAt == null) return null;
    return completedAt!.difference(startedAt!);
  }

  factory AssignmentSubmissionModel.fromJson(Map<String, dynamic> json) {
    return AssignmentSubmissionModel(
      id: json['id'] as String,
      assignmentId: json['assignment_id'] as String,
      studentId: json['student_id'] as String,
      attemptNumber: json['attempt_number'] as int,
      status: SubmissionStatus.fromString(json['status'] as String),
      submittedAt: DateTime.parse(json['submitted_at'] as String),
      startedAt: json['started_at'] != null ? DateTime.parse(json['started_at'] as String) : null,
      completedAt: json['completed_at'] != null ? DateTime.parse(json['completed_at'] as String) : null,
      answers: (json['answers'] as List<dynamic>?)
          ?.map((a) => AssignmentAnswerModel.fromJson(a as Map<String, dynamic>))
          .toList() ?? [],
      fileUrls: (json['file_urls'] as List<dynamic>?)
          ?.map((url) => url as String)
          .toList() ?? [],
      textSubmission: json['text_submission'] as String?,
      score: json['score'] as int?,
      percentage: (json['percentage'] as num?)?.toDouble(),
      grade: json['grade'] as String?,
      feedback: json['feedback'] as String?,
      gradedAt: json['graded_at'] != null ? DateTime.parse(json['graded_at'] as String) : null,
      gradedBy: json['graded_by'] as String?,
      isLate: json['is_late'] as bool? ?? false,
      timeSpentMinutes: json['time_spent_minutes'] as int?,
      metadata: json['metadata'] as Map<String, dynamic>? ?? {},
      rubricScores: (json['rubric_scores'] as List<dynamic>?)
          ?.map((rs) => AssignmentRubricScore.fromJson(rs as Map<String, dynamic>))
          .toList(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'assignment_id': assignmentId,
      'student_id': studentId,
      'attempt_number': attemptNumber,
      'status': status.value,
      'submitted_at': submittedAt.toIso8601String(),
      'started_at': startedAt?.toIso8601String(),
      'completed_at': completedAt?.toIso8601String(),
      'answers': answers.map((a) => a.toJson()).toList(),
      'file_urls': fileUrls,
      'text_submission': textSubmission,
      'score': score,
      'percentage': percentage,
      'grade': grade,
      'feedback': feedback,
      'graded_at': gradedAt?.toIso8601String(),
      'graded_by': gradedBy,
      'is_late': isLate,
      'time_spent_minutes': timeSpentMinutes,
      'metadata': metadata,
      'rubric_scores': rubricScores?.map((rs) => rs.toJson()).toList(),
    };
  }

  AssignmentSubmissionModel copyWith({
    String? id,
    String? assignmentId,
    String? studentId,
    int? attemptNumber,
    SubmissionStatus? status,
    DateTime? submittedAt,
    DateTime? startedAt,
    DateTime? completedAt,
    List<AssignmentAnswerModel>? answers,
    List<String>? fileUrls,
    String? textSubmission,
    int? score,
    double? percentage,
    String? grade,
    String? feedback,
    DateTime? gradedAt,
    String? gradedBy,
    bool? isLate,
    int? timeSpentMinutes,
    Map<String, dynamic>? metadata,
    List<AssignmentRubricScore>? rubricScores,
  }) {
    return AssignmentSubmissionModel(
      id: id ?? this.id,
      assignmentId: assignmentId ?? this.assignmentId,
      studentId: studentId ?? this.studentId,
      attemptNumber: attemptNumber ?? this.attemptNumber,
      status: status ?? this.status,
      submittedAt: submittedAt ?? this.submittedAt,
      startedAt: startedAt ?? this.startedAt,
      completedAt: completedAt ?? this.completedAt,
      answers: answers ?? this.answers,
      fileUrls: fileUrls ?? this.fileUrls,
      textSubmission: textSubmission ?? this.textSubmission,
      score: score ?? this.score,
      percentage: percentage ?? this.percentage,
      grade: grade ?? this.grade,
      feedback: feedback ?? this.feedback,
      gradedAt: gradedAt ?? this.gradedAt,
      gradedBy: gradedBy ?? this.gradedBy,
      isLate: isLate ?? this.isLate,
      timeSpentMinutes: timeSpentMinutes ?? this.timeSpentMinutes,
      metadata: metadata ?? this.metadata,
      rubricScores: rubricScores ?? this.rubricScores,
    );
  }

  @override
  List<Object?> get props => [
        id,
        assignmentId,
        studentId,
        attemptNumber,
        status,
        submittedAt,
        startedAt,
        completedAt,
        answers,
        fileUrls,
        textSubmission,
        score,
        percentage,
        grade,
        feedback,
        gradedAt,
        gradedBy,
        isLate,
        timeSpentMinutes,
        metadata,
        rubricScores,
      ];
}

/// Assignment question model
@HiveType(typeId: 102)
class AssignmentQuestionModel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String question;
  
  @HiveField(2)
  final AssignmentQuestionType type;
  
  @HiveField(3)
  final int points;
  
  @HiveField(4)
  final int order;
  
  @HiveField(5)
  final bool isRequired;
  
  @HiveField(6)
  final List<String> options;
  
  @HiveField(7)
  final List<String> correctAnswers;
  
  @HiveField(8)
  final String? explanation;
  
  @HiveField(9)
  final String? imageUrl;
  
  @HiveField(10)
  final String? videoUrl;
  
  @HiveField(11)
  final Map<String, dynamic> metadata;

  const AssignmentQuestionModel({
    required this.id,
    required this.question,
    required this.type,
    required this.points,
    required this.order,
    this.isRequired = true,
    this.options = const [],
    this.correctAnswers = const [],
    this.explanation,
    this.imageUrl,
    this.videoUrl,
    this.metadata = const {},
  });

  /// Check if question has multiple correct answers
  bool get hasMultipleCorrectAnswers => correctAnswers.length > 1;

  /// Check if question has media
  bool get hasMedia => imageUrl != null || videoUrl != null;

  factory AssignmentQuestionModel.fromJson(Map<String, dynamic> json) {
    return AssignmentQuestionModel(
      id: json['id'] as String,
      question: json['question'] as String,
      type: AssignmentQuestionType.fromString(json['type'] as String),
      points: json['points'] as int,
      order: json['order'] as int,
      isRequired: json['is_required'] as bool? ?? true,
      options: (json['options'] as List<dynamic>?)
          ?.map((option) => option as String)
          .toList() ?? [],
      correctAnswers: (json['correct_answers'] as List<dynamic>?)
          ?.map((answer) => answer as String)
          .toList() ?? [],
      explanation: json['explanation'] as String?,
      imageUrl: json['image_url'] as String?,
      videoUrl: json['video_url'] as String?,
      metadata: json['metadata'] as Map<String, dynamic>? ?? {},
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'question': question,
      'type': type.value,
      'points': points,
      'order': order,
      'is_required': isRequired,
      'options': options,
      'correct_answers': correctAnswers,
      'explanation': explanation,
      'image_url': imageUrl,
      'video_url': videoUrl,
      'metadata': metadata,
    };
  }

  AssignmentQuestionModel copyWith({
    String? id,
    String? question,
    AssignmentQuestionType? type,
    int? points,
    int? order,
    bool? isRequired,
    List<String>? options,
    List<String>? correctAnswers,
    String? explanation,
    String? imageUrl,
    String? videoUrl,
    Map<String, dynamic>? metadata,
  }) {
    return AssignmentQuestionModel(
      id: id ?? this.id,
      question: question ?? this.question,
      type: type ?? this.type,
      points: points ?? this.points,
      order: order ?? this.order,
      isRequired: isRequired ?? this.isRequired,
      options: options ?? this.options,
      correctAnswers: correctAnswers ?? this.correctAnswers,
      explanation: explanation ?? this.explanation,
      imageUrl: imageUrl ?? this.imageUrl,
      videoUrl: videoUrl ?? this.videoUrl,
      metadata: metadata ?? this.metadata,
    );
  }

  @override
  List<Object?> get props => [
        id,
        question,
        type,
        points,
        order,
        isRequired,
        options,
        correctAnswers,
        explanation,
        imageUrl,
        videoUrl,
        metadata,
      ];
}

/// Assignment answer model
@HiveType(typeId: 103)
class AssignmentAnswerModel extends Equatable {
  @HiveField(0)
  final String questionId;
  
  @HiveField(1)
  final List<String> selectedOptions;
  
  @HiveField(2)
  final String? textAnswer;
  
  @HiveField(3)
  final List<String> fileUrls;
  
  @HiveField(4)
  final bool isCorrect;
  
  @HiveField(5)
  final int pointsEarned;
  
  @HiveField(6)
  final String? feedback;
  
  @HiveField(7)
  final DateTime answeredAt;

  const AssignmentAnswerModel({
    required this.questionId,
    this.selectedOptions = const [],
    this.textAnswer,
    this.fileUrls = const [],
    this.isCorrect = false,
    this.pointsEarned = 0,
    this.feedback,
    required this.answeredAt,
  });

  /// Check if answer has content
  bool get hasAnswer {
    return selectedOptions.isNotEmpty || 
           (textAnswer != null && textAnswer!.isNotEmpty) ||
           fileUrls.isNotEmpty;
  }

  factory AssignmentAnswerModel.fromJson(Map<String, dynamic> json) {
    return AssignmentAnswerModel(
      questionId: json['question_id'] as String,
      selectedOptions: (json['selected_options'] as List<dynamic>?)
          ?.map((option) => option as String)
          .toList() ?? [],
      textAnswer: json['text_answer'] as String?,
      fileUrls: (json['file_urls'] as List<dynamic>?)
          ?.map((url) => url as String)
          .toList() ?? [],
      isCorrect: json['is_correct'] as bool? ?? false,
      pointsEarned: json['points_earned'] as int? ?? 0,
      feedback: json['feedback'] as String?,
      answeredAt: DateTime.parse(json['answered_at'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'question_id': questionId,
      'selected_options': selectedOptions,
      'text_answer': textAnswer,
      'file_urls': fileUrls,
      'is_correct': isCorrect,
      'points_earned': pointsEarned,
      'feedback': feedback,
      'answered_at': answeredAt.toIso8601String(),
    };
  }

  AssignmentAnswerModel copyWith({
    String? questionId,
    List<String>? selectedOptions,
    String? textAnswer,
    List<String>? fileUrls,
    bool? isCorrect,
    int? pointsEarned,
    String? feedback,
    DateTime? answeredAt,
  }) {
    return AssignmentAnswerModel(
      questionId: questionId ?? this.questionId,
      selectedOptions: selectedOptions ?? this.selectedOptions,
      textAnswer: textAnswer ?? this.textAnswer,
      fileUrls: fileUrls ?? this.fileUrls,
      isCorrect: isCorrect ?? this.isCorrect,
      pointsEarned: pointsEarned ?? this.pointsEarned,
      feedback: feedback ?? this.feedback,
      answeredAt: answeredAt ?? this.answeredAt,
    );
  }

  @override
  List<Object?> get props => [
        questionId,
        selectedOptions,
        textAnswer,
        fileUrls,
        isCorrect,
        pointsEarned,
        feedback,
        answeredAt,
      ];
}

/// Assignment settings model
@HiveType(typeId: 104)
class AssignmentSettings extends Equatable {
  @HiveField(0)
  final bool shuffleQuestions;
  
  @HiveField(1)
  final bool shuffleOptions;
  
  @HiveField(2)
  final bool showCorrectAnswers;
  
  @HiveField(3)
  final bool showExplanations;
  
  @HiveField(4)
  final bool allowReview;
  
  @HiveField(5)
  final bool requireAllQuestions;
  
  @HiveField(6)
  final bool preventCheating;
  
  @HiveField(7)
  final bool lockdownBrowser;
  
  @HiveField(8)
  final bool webcamMonitoring;
  
  @HiveField(9)
  final bool screenRecording;

  const AssignmentSettings({
    this.shuffleQuestions = false,
    this.shuffleOptions = false,
    this.showCorrectAnswers = true,
    this.showExplanations = true,
    this.allowReview = true,
    this.requireAllQuestions = true,
    this.preventCheating = false,
    this.lockdownBrowser = false,
    this.webcamMonitoring = false,
    this.screenRecording = false,
  });

  factory AssignmentSettings.fromJson(Map<String, dynamic> json) {
    return AssignmentSettings(
      shuffleQuestions: json['shuffle_questions'] as bool? ?? false,
      shuffleOptions: json['shuffle_options'] as bool? ?? false,
      showCorrectAnswers: json['show_correct_answers'] as bool? ?? true,
      showExplanations: json['show_explanations'] as bool? ?? true,
      allowReview: json['allow_review'] as bool? ?? true,
      requireAllQuestions: json['require_all_questions'] as bool? ?? true,
      preventCheating: json['prevent_cheating'] as bool? ?? false,
      lockdownBrowser: json['lockdown_browser'] as bool? ?? false,
      webcamMonitoring: json['webcam_monitoring'] as bool? ?? false,
      screenRecording: json['screen_recording'] as bool? ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'shuffle_questions': shuffleQuestions,
      'shuffle_options': shuffleOptions,
      'show_correct_answers': showCorrectAnswers,
      'show_explanations': showExplanations,
      'allow_review': allowReview,
      'require_all_questions': requireAllQuestions,
      'prevent_cheating': preventCheating,
      'lockdown_browser': lockdownBrowser,
      'webcam_monitoring': webcamMonitoring,
      'screen_recording': screenRecording,
    };
  }

  AssignmentSettings copyWith({
    bool? shuffleQuestions,
    bool? shuffleOptions,
    bool? showCorrectAnswers,
    bool? showExplanations,
    bool? allowReview,
    bool? requireAllQuestions,
    bool? preventCheating,
    bool? lockdownBrowser,
    bool? webcamMonitoring,
    bool? screenRecording,
  }) {
    return AssignmentSettings(
      shuffleQuestions: shuffleQuestions ?? this.shuffleQuestions,
      shuffleOptions: shuffleOptions ?? this.shuffleOptions,
      showCorrectAnswers: showCorrectAnswers ?? this.showCorrectAnswers,
      showExplanations: showExplanations ?? this.showExplanations,
      allowReview: allowReview ?? this.allowReview,
      requireAllQuestions: requireAllQuestions ?? this.requireAllQuestions,
      preventCheating: preventCheating ?? this.preventCheating,
      lockdownBrowser: lockdownBrowser ?? this.lockdownBrowser,
      webcamMonitoring: webcamMonitoring ?? this.webcamMonitoring,
      screenRecording: screenRecording ?? this.screenRecording,
    );
  }

  @override
  List<Object?> get props => [
        shuffleQuestions,
        shuffleOptions,
        showCorrectAnswers,
        showExplanations,
        allowReview,
        requireAllQuestions,
        preventCheating,
        lockdownBrowser,
        webcamMonitoring,
        screenRecording,
      ];
}

/// Assignment rubric model
@HiveType(typeId: 105)
class AssignmentRubric extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String title;
  
  @HiveField(2)
  final String description;
  
  @HiveField(3)
  final List<RubricCriterion> criteria;
  
  @HiveField(4)
  final int totalPoints;

  const AssignmentRubric({
    required this.id,
    required this.title,
    required this.description,
    required this.criteria,
    required this.totalPoints,
  });

  factory AssignmentRubric.fromJson(Map<String, dynamic> json) {
    return AssignmentRubric(
      id: json['id'] as String,
      title: json['title'] as String,
      description: json['description'] as String,
      criteria: (json['criteria'] as List<dynamic>)
          .map((c) => RubricCriterion.fromJson(c as Map<String, dynamic>))
          .toList(),
      totalPoints: json['total_points'] as int,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'criteria': criteria.map((c) => c.toJson()).toList(),
      'total_points': totalPoints,
    };
  }

  AssignmentRubric copyWith({
    String? id,
    String? title,
    String? description,
    List<RubricCriterion>? criteria,
    int? totalPoints,
  }) {
    return AssignmentRubric(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      criteria: criteria ?? this.criteria,
      totalPoints: totalPoints ?? this.totalPoints,
    );
  }

  @override
  List<Object?> get props => [id, title, description, criteria, totalPoints];
}

/// Rubric criterion model
@HiveType(typeId: 106)
class RubricCriterion extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String name;
  
  @HiveField(2)
  final String description;
  
  @HiveField(3)
  final int maxPoints;
  
  @HiveField(4)
  final List<RubricLevel> levels;

  const RubricCriterion({
    required this.id,
    required this.name,
    required this.description,
    required this.maxPoints,
    required this.levels,
  });

  factory RubricCriterion.fromJson(Map<String, dynamic> json) {
    return RubricCriterion(
      id: json['id'] as String,
      name: json['name'] as String,
      description: json['description'] as String,
      maxPoints: json['max_points'] as int,
      levels: (json['levels'] as List<dynamic>)
          .map((l) => RubricLevel.fromJson(l as Map<String, dynamic>))
          .toList(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'max_points': maxPoints,
      'levels': levels.map((l) => l.toJson()).toList(),
    };
  }

  RubricCriterion copyWith({
    String? id,
    String? name,
    String? description,
    int? maxPoints,
    List<RubricLevel>? levels,
  }) {
    return RubricCriterion(
      id: id ?? this.id,
      name: name ?? this.name,
      description: description ?? this.description,
      maxPoints: maxPoints ?? this.maxPoints,
      levels: levels ?? this.levels,
    );
  }

  @override
  List<Object?> get props => [id, name, description, maxPoints, levels];
}

/// Rubric level model
@HiveType(typeId: 107)
class RubricLevel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String name;
  
  @HiveField(2)
  final String description;
  
  @HiveField(3)
  final int points;

  const RubricLevel({
    required this.id,
    required this.name,
    required this.description,
    required this.points,
  });

  factory RubricLevel.fromJson(Map<String, dynamic> json) {
    return RubricLevel(
      id: json['id'] as String,
      name: json['name'] as String,
      description: json['description'] as String,
      points: json['points'] as int,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'points': points,
    };
  }

  RubricLevel copyWith({
    String? id,
    String? name,
    String? description,
    int? points,
  }) {
    return RubricLevel(
      id: id ?? this.id,
      name: name ?? this.name,
      description: description ?? this.description,
      points: points ?? this.points,
    );
  }

  @override
  List<Object?> get props => [id, name, description, points];
}

/// Assignment rubric score model
@HiveType(typeId: 108)
class AssignmentRubricScore extends Equatable {
  @HiveField(0)
  final String criterionId;
  
  @HiveField(1)
  final String levelId;
  
  @HiveField(2)
  final int points;
  
  @HiveField(3)
  final String? feedback;

  const AssignmentRubricScore({
    required this.criterionId,
    required this.levelId,
    required this.points,
    this.feedback,
  });

  factory AssignmentRubricScore.fromJson(Map<String, dynamic> json) {
    return AssignmentRubricScore(
      criterionId: json['criterion_id'] as String,
      levelId: json['level_id'] as String,
      points: json['points'] as int,
      feedback: json['feedback'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'criterion_id': criterionId,
      'level_id': levelId,
      'points': points,
      'feedback': feedback,
    };
  }

  AssignmentRubricScore copyWith({
    String? criterionId,
    String? levelId,
    int? points,
    String? feedback,
  }) {
    return AssignmentRubricScore(
      criterionId: criterionId ?? this.criterionId,
      levelId: levelId ?? this.levelId,
      points: points ?? this.points,
      feedback: feedback ?? this.feedback,
    );
  }

  @override
  List<Object?> get props => [criterionId, levelId, points, feedback];
}

// Enums

@HiveType(typeId: 109)
enum AssignmentType {
  @HiveField(0)
  quiz('quiz'),
  @HiveField(1)
  essay('essay'),
  @HiveField(2)
  project('project'),
  @HiveField(3)
  presentation('presentation'),
  @HiveField(4)
  discussion('discussion'),
  @HiveField(5)
  fileUpload('file_upload'),
  @HiveField(6)
  mixed('mixed');

  const AssignmentType(this.value);
  final String value;

  static AssignmentType fromString(String value) {
    return AssignmentType.values.firstWhere(
      (type) => type.value == value,
      orElse: () => AssignmentType.quiz,
    );
  }

  String get displayName {
    switch (this) {
      case AssignmentType.quiz:
        return 'Quiz';
      case AssignmentType.essay:
        return 'Essay';
      case AssignmentType.project:
        return 'Project';
      case AssignmentType.presentation:
        return 'Presentation';
      case AssignmentType.discussion:
        return 'Discussion';
      case AssignmentType.fileUpload:
        return 'File Upload';
      case AssignmentType.mixed:
        return 'Mixed';
    }
  }
}

@HiveType(typeId: 110)
enum AssignmentStatus {
  @HiveField(0)
  draft('draft'),
  @HiveField(1)
  published('published'),
  @HiveField(2)
  archived('archived');

  const AssignmentStatus(this.value);
  final String value;

  static AssignmentStatus fromString(String value) {
    return AssignmentStatus.values.firstWhere(
      (status) => status.value == value,
      orElse: () => AssignmentStatus.draft,
    );
  }

  String get displayName {
    switch (this) {
      case AssignmentStatus.draft:
        return 'Draft';
      case AssignmentStatus.published:
        return 'Published';
      case AssignmentStatus.archived:
        return 'Archived';
    }
  }
}

@HiveType(typeId: 111)
enum SubmissionStatus {
  @HiveField(0)
  notStarted('not_started'),
  @HiveField(1)
  inProgress('in_progress'),
  @HiveField(2)
  submitted('submitted'),
  @HiveField(3)
  graded('graded'),
  @HiveField(4)
  returned('returned');

  const SubmissionStatus(this.value);
  final String value;

  static SubmissionStatus fromString(String value) {
    return SubmissionStatus.values.firstWhere(
      (status) => status.value == value,
      orElse: () => SubmissionStatus.notStarted,
    );
  }

  String get displayName {
    switch (this) {
      case SubmissionStatus.notStarted:
        return 'Not Started';
      case SubmissionStatus.inProgress:
        return 'In Progress';
      case SubmissionStatus.submitted:
        return 'Submitted';
      case SubmissionStatus.graded:
        return 'Graded';
      case SubmissionStatus.returned:
        return 'Returned';
    }
  }
}

@HiveType(typeId: 112)
enum AssignmentQuestionType {
  @HiveField(0)
  multipleChoice('multiple_choice'),
  @HiveField(1)
  multipleSelect('multiple_select'),
  @HiveField(2)
  trueFalse('true_false'),
  @HiveField(3)
  shortAnswer('short_answer'),
  @HiveField(4)
  essay('essay'),
  @HiveField(5)
  fileUpload('file_upload'),
  @HiveField(6)
  fillInTheBlank('fill_in_the_blank'),
  @HiveField(7)
  matching('matching'),
  @HiveField(8)
  ordering('ordering');

  const AssignmentQuestionType(this.value);
  final String value;

  static AssignmentQuestionType fromString(String value) {
    return AssignmentQuestionType.values.firstWhere(
      (type) => type.value == value,
      orElse: () => AssignmentQuestionType.multipleChoice,
    );
  }

  String get displayName {
    switch (this) {
      case AssignmentQuestionType.multipleChoice:
        return 'Multiple Choice';
      case AssignmentQuestionType.multipleSelect:
        return 'Multiple Select';
      case AssignmentQuestionType.trueFalse:
        return 'True/False';
      case AssignmentQuestionType.shortAnswer:
        return 'Short Answer';
      case AssignmentQuestionType.essay:
        return 'Essay';
      case AssignmentQuestionType.fileUpload:
        return 'File Upload';
      case AssignmentQuestionType.fillInTheBlank:
        return 'Fill in the Blank';
      case AssignmentQuestionType.matching:
        return 'Matching';
      case AssignmentQuestionType.ordering:
        return 'Ordering';
    }
  }
}