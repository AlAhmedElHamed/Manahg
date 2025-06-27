/// Models for student-related data structures

class Student {
  final String id;
  final String userId;
  final String schoolId;
  final String firstName;
  final String lastName;
  final String email;
  final String? phone;
  final String? avatar;
  final DateTime? dateOfBirth;
  final String? address;
  final String? city;
  final String? country;
  final String? timezone;
  final StudentStatus status;
  final DateTime enrolledAt;
  final DateTime? lastActiveAt;
  final List<String> enrolledCourses;
  final StudentProgress? progress;
  final StudentStats? stats;
  final DateTime createdAt;
  final DateTime updatedAt;

  Student({
    required this.id,
    required this.userId,
    required this.schoolId,
    required this.firstName,
    required this.lastName,
    required this.email,
    this.phone,
    this.avatar,
    this.dateOfBirth,
    this.address,
    this.city,
    this.country,
    this.timezone,
    required this.status,
    required this.enrolledAt,
    this.lastActiveAt,
    required this.enrolledCourses,
    this.progress,
    this.stats,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Student.fromJson(Map<String, dynamic> json) {
    return Student(
      id: json['id'] as String,
      userId: json['user_id'] as String,
      schoolId: json['school_id'] as String,
      firstName: json['first_name'] as String,
      lastName: json['last_name'] as String,
      email: json['email'] as String,
      phone: json['phone'] as String?,
      avatar: json['avatar'] as String?,
      dateOfBirth: json['date_of_birth'] != null 
          ? DateTime.parse(json['date_of_birth'] as String) 
          : null,
      address: json['address'] as String?,
      city: json['city'] as String?,
      country: json['country'] as String?,
      timezone: json['timezone'] as String?,
      status: StudentStatus.values.firstWhere(
        (e) => e.name == json['status'],
        orElse: () => StudentStatus.active,
      ),
      enrolledAt: DateTime.parse(json['enrolled_at'] as String),
      lastActiveAt: json['last_active_at'] != null 
          ? DateTime.parse(json['last_active_at'] as String) 
          : null,
      enrolledCourses: List<String>.from(json['enrolled_courses'] ?? []),
      progress: json['progress'] != null 
          ? StudentProgress.fromJson(json['progress']) 
          : null,
      stats: json['stats'] != null 
          ? StudentStats.fromJson(json['stats']) 
          : null,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: DateTime.parse(json['updated_at'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'user_id': userId,
      'school_id': schoolId,
      'first_name': firstName,
      'last_name': lastName,
      'email': email,
      'phone': phone,
      'avatar': avatar,
      'date_of_birth': dateOfBirth?.toIso8601String(),
      'address': address,
      'city': city,
      'country': country,
      'timezone': timezone,
      'status': status.name,
      'enrolled_at': enrolledAt.toIso8601String(),
      'last_active_at': lastActiveAt?.toIso8601String(),
      'enrolled_courses': enrolledCourses,
      'progress': progress?.toJson(),
      'stats': stats?.toJson(),
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
    };
  }

  String get fullName => '$firstName $lastName';

  Student copyWith({
    String? id,
    String? userId,
    String? schoolId,
    String? firstName,
    String? lastName,
    String? email,
    String? phone,
    String? avatar,
    DateTime? dateOfBirth,
    String? address,
    String? city,
    String? country,
    String? timezone,
    StudentStatus? status,
    DateTime? enrolledAt,
    DateTime? lastActiveAt,
    List<String>? enrolledCourses,
    StudentProgress? progress,
    StudentStats? stats,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return Student(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      schoolId: schoolId ?? this.schoolId,
      firstName: firstName ?? this.firstName,
      lastName: lastName ?? this.lastName,
      email: email ?? this.email,
      phone: phone ?? this.phone,
      avatar: avatar ?? this.avatar,
      dateOfBirth: dateOfBirth ?? this.dateOfBirth,
      address: address ?? this.address,
      city: city ?? this.city,
      country: country ?? this.country,
      timezone: timezone ?? this.timezone,
      status: status ?? this.status,
      enrolledAt: enrolledAt ?? this.enrolledAt,
      lastActiveAt: lastActiveAt ?? this.lastActiveAt,
      enrolledCourses: enrolledCourses ?? this.enrolledCourses,
      progress: progress ?? this.progress,
      stats: stats ?? this.stats,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }
}

enum StudentStatus {
  active,
  inactive,
  suspended,
  graduated,
  dropped
}

class StudentProgress {
  final String studentId;
  final String courseId;
  final int completedLessons;
  final int totalLessons;
  final double completionPercentage;
  final int timeSpent; // in minutes
  final DateTime? lastAccessedAt;
  final DateTime? completedAt;
  final List<LessonProgress> lessonProgress;
  final List<QuizAttempt> quizAttempts;
  final List<Assignment> assignments;

  StudentProgress({
    required this.studentId,
    required this.courseId,
    required this.completedLessons,
    required this.totalLessons,
    required this.completionPercentage,
    required this.timeSpent,
    this.lastAccessedAt,
    this.completedAt,
    required this.lessonProgress,
    required this.quizAttempts,
    required this.assignments,
  });

  factory StudentProgress.fromJson(Map<String, dynamic> json) {
    return StudentProgress(
      studentId: json['student_id'] as String,
      courseId: json['course_id'] as String,
      completedLessons: json['completed_lessons'] as int? ?? 0,
      totalLessons: json['total_lessons'] as int? ?? 0,
      completionPercentage: (json['completion_percentage'] as num?)?.toDouble() ?? 0.0,
      timeSpent: json['time_spent'] as int? ?? 0,
      lastAccessedAt: json['last_accessed_at'] != null 
          ? DateTime.parse(json['last_accessed_at'] as String) 
          : null,
      completedAt: json['completed_at'] != null 
          ? DateTime.parse(json['completed_at'] as String) 
          : null,
      lessonProgress: (json['lesson_progress'] as List<dynamic>? ?? [])
          .map((e) => LessonProgress.fromJson(e))
          .toList(),
      quizAttempts: (json['quiz_attempts'] as List<dynamic>? ?? [])
          .map((e) => QuizAttempt.fromJson(e))
          .toList(),
      assignments: (json['assignments'] as List<dynamic>? ?? [])
          .map((e) => Assignment.fromJson(e))
          .toList(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'student_id': studentId,
      'course_id': courseId,
      'completed_lessons': completedLessons,
      'total_lessons': totalLessons,
      'completion_percentage': completionPercentage,
      'time_spent': timeSpent,
      'last_accessed_at': lastAccessedAt?.toIso8601String(),
      'completed_at': completedAt?.toIso8601String(),
      'lesson_progress': lessonProgress.map((e) => e.toJson()).toList(),
      'quiz_attempts': quizAttempts.map((e) => e.toJson()).toList(),
      'assignments': assignments.map((e) => e.toJson()).toList(),
    };
  }
}

class LessonProgress {
  final String lessonId;
  final String studentId;
  final bool isCompleted;
  final int timeSpent; // in minutes
  final double? watchPercentage;
  final DateTime? startedAt;
  final DateTime? completedAt;
  final DateTime? lastAccessedAt;

  LessonProgress({
    required this.lessonId,
    required this.studentId,
    required this.isCompleted,
    required this.timeSpent,
    this.watchPercentage,
    this.startedAt,
    this.completedAt,
    this.lastAccessedAt,
  });

  factory LessonProgress.fromJson(Map<String, dynamic> json) {
    return LessonProgress(
      lessonId: json['lesson_id'] as String,
      studentId: json['student_id'] as String,
      isCompleted: json['is_completed'] as bool? ?? false,
      timeSpent: json['time_spent'] as int? ?? 0,
      watchPercentage: (json['watch_percentage'] as num?)?.toDouble(),
      startedAt: json['started_at'] != null 
          ? DateTime.parse(json['started_at'] as String) 
          : null,
      completedAt: json['completed_at'] != null 
          ? DateTime.parse(json['completed_at'] as String) 
          : null,
      lastAccessedAt: json['last_accessed_at'] != null 
          ? DateTime.parse(json['last_accessed_at'] as String) 
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'lesson_id': lessonId,
      'student_id': studentId,
      'is_completed': isCompleted,
      'time_spent': timeSpent,
      'watch_percentage': watchPercentage,
      'started_at': startedAt?.toIso8601String(),
      'completed_at': completedAt?.toIso8601String(),
      'last_accessed_at': lastAccessedAt?.toIso8601String(),
    };
  }
}

class QuizAttempt {
  final String id;
  final String quizId;
  final String studentId;
  final int score;
  final int maxScore;
  final double percentage;
  final bool isPassed;
  final int timeSpent; // in minutes
  final DateTime startedAt;
  final DateTime? completedAt;
  final List<QuestionAnswer> answers;
  final QuizAttemptStatus status;

  QuizAttempt({
    required this.id,
    required this.quizId,
    required this.studentId,
    required this.score,
    required this.maxScore,
    required this.percentage,
    required this.isPassed,
    required this.timeSpent,
    required this.startedAt,
    this.completedAt,
    required this.answers,
    required this.status,
  });

  factory QuizAttempt.fromJson(Map<String, dynamic> json) {
    return QuizAttempt(
      id: json['id'] as String,
      quizId: json['quiz_id'] as String,
      studentId: json['student_id'] as String,
      score: json['score'] as int? ?? 0,
      maxScore: json['max_score'] as int? ?? 0,
      percentage: (json['percentage'] as num?)?.toDouble() ?? 0.0,
      isPassed: json['is_passed'] as bool? ?? false,
      timeSpent: json['time_spent'] as int? ?? 0,
      startedAt: DateTime.parse(json['started_at'] as String),
      completedAt: json['completed_at'] != null 
          ? DateTime.parse(json['completed_at'] as String) 
          : null,
      answers: (json['answers'] as List<dynamic>? ?? [])
          .map((e) => QuestionAnswer.fromJson(e))
          .toList(),
      status: QuizAttemptStatus.values.firstWhere(
        (e) => e.name == json['status'],
        orElse: () => QuizAttemptStatus.inProgress,
      ),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'quiz_id': quizId,
      'student_id': studentId,
      'score': score,
      'max_score': maxScore,
      'percentage': percentage,
      'is_passed': isPassed,
      'time_spent': timeSpent,
      'started_at': startedAt.toIso8601String(),
      'completed_at': completedAt?.toIso8601String(),
      'answers': answers.map((e) => e.toJson()).toList(),
      'status': status.name,
    };
  }
}

enum QuizAttemptStatus {
  inProgress,
  completed,
  abandoned,
  timeExpired
}

class QuestionAnswer {
  final String questionId;
  final String? selectedAnswer;
  final List<String>? selectedAnswers; // for multiple choice
  final String? textAnswer;
  final bool isCorrect;
  final int points;

  QuestionAnswer({
    required this.questionId,
    this.selectedAnswer,
    this.selectedAnswers,
    this.textAnswer,
    required this.isCorrect,
    required this.points,
  });

  factory QuestionAnswer.fromJson(Map<String, dynamic> json) {
    return QuestionAnswer(
      questionId: json['question_id'] as String,
      selectedAnswer: json['selected_answer'] as String?,
      selectedAnswers: json['selected_answers'] != null 
          ? List<String>.from(json['selected_answers']) 
          : null,
      textAnswer: json['text_answer'] as String?,
      isCorrect: json['is_correct'] as bool? ?? false,
      points: json['points'] as int? ?? 0,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'question_id': questionId,
      'selected_answer': selectedAnswer,
      'selected_answers': selectedAnswers,
      'text_answer': textAnswer,
      'is_correct': isCorrect,
      'points': points,
    };
  }
}

class Assignment {
  final String id;
  final String courseId;
  final String title;
  final String description;
  final DateTime dueDate;
  final int maxPoints;
  final AssignmentType type;
  final bool isRequired;
  final DateTime createdAt;
  final DateTime updatedAt;
  final AssignmentSubmission? submission;

  Assignment({
    required this.id,
    required this.courseId,
    required this.title,
    required this.description,
    required this.dueDate,
    required this.maxPoints,
    required this.type,
    required this.isRequired,
    required this.createdAt,
    required this.updatedAt,
    this.submission,
  });

  factory Assignment.fromJson(Map<String, dynamic> json) {
    return Assignment(
      id: json['id'] as String,
      courseId: json['course_id'] as String,
      title: json['title'] as String,
      description: json['description'] as String,
      dueDate: DateTime.parse(json['due_date'] as String),
      maxPoints: json['max_points'] as int? ?? 0,
      type: AssignmentType.values.firstWhere(
        (e) => e.name == json['type'],
        orElse: () => AssignmentType.essay,
      ),
      isRequired: json['is_required'] as bool? ?? false,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: DateTime.parse(json['updated_at'] as String),
      submission: json['submission'] != null 
          ? AssignmentSubmission.fromJson(json['submission']) 
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'course_id': courseId,
      'title': title,
      'description': description,
      'due_date': dueDate.toIso8601String(),
      'max_points': maxPoints,
      'type': type.name,
      'is_required': isRequired,
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
      'submission': submission?.toJson(),
    };
  }
}

enum AssignmentType {
  essay,
  project,
  presentation,
  code,
  other
}

class AssignmentSubmission {
  final String id;
  final String assignmentId;
  final String studentId;
  final String? content;
  final List<String>? attachments;
  final DateTime submittedAt;
  final int? score;
  final String? feedback;
  final DateTime? gradedAt;
  final SubmissionStatus status;

  AssignmentSubmission({
    required this.id,
    required this.assignmentId,
    required this.studentId,
    this.content,
    this.attachments,
    required this.submittedAt,
    this.score,
    this.feedback,
    this.gradedAt,
    required this.status,
  });

  factory AssignmentSubmission.fromJson(Map<String, dynamic> json) {
    return AssignmentSubmission(
      id: json['id'] as String,
      assignmentId: json['assignment_id'] as String,
      studentId: json['student_id'] as String,
      content: json['content'] as String?,
      attachments: json['attachments'] != null 
          ? List<String>.from(json['attachments']) 
          : null,
      submittedAt: DateTime.parse(json['submitted_at'] as String),
      score: json['score'] as int?,
      feedback: json['feedback'] as String?,
      gradedAt: json['graded_at'] != null 
          ? DateTime.parse(json['graded_at'] as String) 
          : null,
      status: SubmissionStatus.values.firstWhere(
        (e) => e.name == json['status'],
        orElse: () => SubmissionStatus.submitted,
      ),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'assignment_id': assignmentId,
      'student_id': studentId,
      'content': content,
      'attachments': attachments,
      'submitted_at': submittedAt.toIso8601String(),
      'score': score,
      'feedback': feedback,
      'graded_at': gradedAt?.toIso8601String(),
      'status': status.name,
    };
  }
}

enum SubmissionStatus {
  draft,
  submitted,
  graded,
  returned
}

class Certificate {
  final String id;
  final String studentId;
  final String courseId;
  final String templateId;
  final String certificateUrl;
  final DateTime issuedAt;
  final DateTime? expiresAt;
  final bool isValid;
  final String verificationCode;

  Certificate({
    required this.id,
    required this.studentId,
    required this.courseId,
    required this.templateId,
    required this.certificateUrl,
    required this.issuedAt,
    this.expiresAt,
    required this.isValid,
    required this.verificationCode,
  });

  factory Certificate.fromJson(Map<String, dynamic> json) {
    return Certificate(
      id: json['id'] as String,
      studentId: json['student_id'] as String,
      courseId: json['course_id'] as String,
      templateId: json['template_id'] as String,
      certificateUrl: json['certificate_url'] as String,
      issuedAt: DateTime.parse(json['issued_at'] as String),
      expiresAt: json['expires_at'] != null 
          ? DateTime.parse(json['expires_at'] as String) 
          : null,
      isValid: json['is_valid'] as bool? ?? true,
      verificationCode: json['verification_code'] as String,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'student_id': studentId,
      'course_id': courseId,
      'template_id': templateId,
      'certificate_url': certificateUrl,
      'issued_at': issuedAt.toIso8601String(),
      'expires_at': expiresAt?.toIso8601String(),
      'is_valid': isValid,
      'verification_code': verificationCode,
    };
  }
}

class StudentMessage {
  final String id;
  final String senderId;
  final String receiverId;
  final String subject;
  final String content;
  final bool isRead;
  final DateTime sentAt;
  final DateTime? readAt;
  final List<String>? attachments;

  StudentMessage({
    required this.id,
    required this.senderId,
    required this.receiverId,
    required this.subject,
    required this.content,
    required this.isRead,
    required this.sentAt,
    this.readAt,
    this.attachments,
  });

  factory StudentMessage.fromJson(Map<String, dynamic> json) {
    return StudentMessage(
      id: json['id'] as String,
      senderId: json['sender_id'] as String,
      receiverId: json['receiver_id'] as String,
      subject: json['subject'] as String,
      content: json['content'] as String,
      isRead: json['is_read'] as bool? ?? false,
      sentAt: DateTime.parse(json['sent_at'] as String),
      readAt: json['read_at'] != null 
          ? DateTime.parse(json['read_at'] as String) 
          : null,
      attachments: json['attachments'] != null 
          ? List<String>.from(json['attachments']) 
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'sender_id': senderId,
      'receiver_id': receiverId,
      'subject': subject,
      'content': content,
      'is_read': isRead,
      'sent_at': sentAt.toIso8601String(),
      'read_at': readAt?.toIso8601String(),
      'attachments': attachments,
    };
  }
}

class ActivityLog {
  final String id;
  final String studentId;
  final String action;
  final String? resourceType;
  final String? resourceId;
  final Map<String, dynamic>? metadata;
  final DateTime timestamp;

  ActivityLog({
    required this.id,
    required this.studentId,
    required this.action,
    this.resourceType,
    this.resourceId,
    this.metadata,
    required this.timestamp,
  });

  factory ActivityLog.fromJson(Map<String, dynamic> json) {
    return ActivityLog(
      id: json['id'] as String,
      studentId: json['student_id'] as String,
      action: json['action'] as String,
      resourceType: json['resource_type'] as String?,
      resourceId: json['resource_id'] as String?,
      metadata: json['metadata'] as Map<String, dynamic>?,
      timestamp: DateTime.parse(json['timestamp'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'student_id': studentId,
      'action': action,
      'resource_type': resourceType,
      'resource_id': resourceId,
      'metadata': metadata,
      'timestamp': timestamp.toIso8601String(),
    };
  }
}

class StudentStats {
  final int totalCourses;
  final int completedCourses;
  final int inProgressCourses;
  final int totalLessons;
  final int completedLessons;
  final int totalQuizzes;
  final int passedQuizzes;
  final int totalAssignments;
  final int submittedAssignments;
  final int totalCertificates;
  final double averageScore;
  final int totalTimeSpent; // in minutes
  final DateTime? lastActiveAt;

  StudentStats({
    required this.totalCourses,
    required this.completedCourses,
    required this.inProgressCourses,
    required this.totalLessons,
    required this.completedLessons,
    required this.totalQuizzes,
    required this.passedQuizzes,
    required this.totalAssignments,
    required this.submittedAssignments,
    required this.totalCertificates,
    required this.averageScore,
    required this.totalTimeSpent,
    this.lastActiveAt,
  });

  factory StudentStats.fromJson(Map<String, dynamic> json) {
    return StudentStats(
      totalCourses: json['total_courses'] as int? ?? 0,
      completedCourses: json['completed_courses'] as int? ?? 0,
      inProgressCourses: json['in_progress_courses'] as int? ?? 0,
      totalLessons: json['total_lessons'] as int? ?? 0,
      completedLessons: json['completed_lessons'] as int? ?? 0,
      totalQuizzes: json['total_quizzes'] as int? ?? 0,
      passedQuizzes: json['passed_quizzes'] as int? ?? 0,
      totalAssignments: json['total_assignments'] as int? ?? 0,
      submittedAssignments: json['submitted_assignments'] as int? ?? 0,
      totalCertificates: json['total_certificates'] as int? ?? 0,
      averageScore: (json['average_score'] as num?)?.toDouble() ?? 0.0,
      totalTimeSpent: json['total_time_spent'] as int? ?? 0,
      lastActiveAt: json['last_active_at'] != null 
          ? DateTime.parse(json['last_active_at'] as String) 
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'total_courses': totalCourses,
      'completed_courses': completedCourses,
      'in_progress_courses': inProgressCourses,
      'total_lessons': totalLessons,
      'completed_lessons': completedLessons,
      'total_quizzes': totalQuizzes,
      'passed_quizzes': passedQuizzes,
      'total_assignments': totalAssignments,
      'submitted_assignments': submittedAssignments,
      'total_certificates': totalCertificates,
      'average_score': averageScore,
      'total_time_spent': totalTimeSpent,
      'last_active_at': lastActiveAt?.toIso8601String(),
    };
  }
}