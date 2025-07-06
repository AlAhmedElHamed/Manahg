import 'package:equatable/equatable.dart';
import 'package:hive/hive.dart';

part 'course_model.g.dart';

/// Course model
@HiveType(typeId: 10)
class CourseModel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String title;
  
  @HiveField(2)
  final String description;
  
  @HiveField(3)
  final String? shortDescription;
  
  @HiveField(4)
  final String? thumbnailUrl;
  
  @HiveField(5)
  final String? previewVideoUrl;
  
  @HiveField(6)
  final String instructorId;
  
  @HiveField(7)
  final String instructorName;
  
  @HiveField(8)
  final String? instructorAvatar;
  
  @HiveField(9)
  final CourseLevel level;
  
  @HiveField(10)
  final CourseStatus status;
  
  @HiveField(11)
  final List<String> categories;
  
  @HiveField(12)
  final List<String> tags;
  
  @HiveField(13)
  final double price;
  
  @HiveField(14)
  final double? discountPrice;
  
  @HiveField(15)
  final String currency;
  
  @HiveField(16)
  final bool isFree;
  
  @HiveField(17)
  final bool isPremium;
  
  @HiveField(18)
  final int duration; // in minutes
  
  @HiveField(19)
  final int totalLessons;
  
  @HiveField(20)
  final int totalQuizzes;
  
  @HiveField(21)
  final int totalAssignments;
  
  @HiveField(22)
  final double rating;
  
  @HiveField(23)
  final int reviewCount;
  
  @HiveField(24)
  final int enrollmentCount;
  
  @HiveField(25)
  final List<String> learningObjectives;
  
  @HiveField(26)
  final List<String> prerequisites;
  
  @HiveField(27)
  final List<String> targetAudience;
  
  @HiveField(28)
  final CourseRequirements requirements;
  
  @HiveField(29)
  final List<CourseSectionModel> sections;
  
  @HiveField(30)
  final CourseProgress? progress;
  
  @HiveField(31)
  final bool isEnrolled;
  
  @HiveField(32)
  final bool isFavorite;
  
  @HiveField(33)
  final bool isDownloaded;
  
  @HiveField(34)
  final DateTime? enrolledAt;
  
  @HiveField(35)
  final DateTime? lastAccessedAt;
  
  @HiveField(36)
  final DateTime createdAt;
  
  @HiveField(37)
  final DateTime updatedAt;
  
  @HiveField(38)
  final DateTime? publishedAt;

  const CourseModel({
    required this.id,
    required this.title,
    required this.description,
    this.shortDescription,
    this.thumbnailUrl,
    this.previewVideoUrl,
    required this.instructorId,
    required this.instructorName,
    this.instructorAvatar,
    required this.level,
    required this.status,
    this.categories = const [],
    this.tags = const [],
    this.price = 0.0,
    this.discountPrice,
    this.currency = 'USD',
    this.isFree = false,
    this.isPremium = false,
    this.duration = 0,
    this.totalLessons = 0,
    this.totalQuizzes = 0,
    this.totalAssignments = 0,
    this.rating = 0.0,
    this.reviewCount = 0,
    this.enrollmentCount = 0,
    this.learningObjectives = const [],
    this.prerequisites = const [],
    this.targetAudience = const [],
    this.requirements = const CourseRequirements(),
    this.sections = const [],
    this.progress,
    this.isEnrolled = false,
    this.isFavorite = false,
    this.isDownloaded = false,
    this.enrolledAt,
    this.lastAccessedAt,
    required this.createdAt,
    required this.updatedAt,
    this.publishedAt,
  });

  /// Get effective price (discount price if available)
  double get effectivePrice => discountPrice ?? price;

  /// Check if course has discount
  bool get hasDiscount => discountPrice != null && discountPrice! < price;

  /// Get discount percentage
  double get discountPercentage {
    if (!hasDiscount || price == 0) return 0.0;
    return ((price - discountPrice!) / price) * 100;
  }

  /// Get formatted duration
  String get formattedDuration {
    final hours = duration ~/ 60;
    final minutes = duration % 60;
    if (hours > 0) {
      return '${hours}h ${minutes}m';
    }
    return '${minutes}m';
  }

  /// Get completion percentage
  double get completionPercentage => progress?.completionPercentage ?? 0.0;

  /// Check if course is completed
  bool get isCompleted => progress?.isCompleted ?? false;

  /// Check if course is in progress
  bool get isInProgress => isEnrolled && !isCompleted && (progress?.completionPercentage ?? 0) > 0;

  /// Check if course is published
  bool get isPublished => status == CourseStatus.published;

  /// Get total content count
  int get totalContent => totalLessons + totalQuizzes + totalAssignments;

  /// Get next lesson to continue
  LessonModel? get nextLesson {
    if (!isEnrolled || sections.isEmpty) return null;
    
    for (final section in sections) {
      for (final lesson in section.lessons) {
        if (!lesson.isCompleted) {
          return lesson;
        }
      }
    }
    return null;
  }

  /// Get current section
  CourseSectionModel? get currentSection {
    final next = nextLesson;
    if (next == null) return null;
    
    return sections.firstWhere(
      (section) => section.lessons.any((lesson) => lesson.id == next.id),
    );
  }

  factory CourseModel.fromJson(Map<String, dynamic> json) {
    return CourseModel(
      id: json['id'] as String,
      title: json['title'] as String,
      description: json['description'] as String,
      shortDescription: json['short_description'] as String?,
      thumbnailUrl: json['thumbnail_url'] as String?,
      previewVideoUrl: json['preview_video_url'] as String?,
      instructorId: json['instructor_id'] as String,
      instructorName: json['instructor_name'] as String,
      instructorAvatar: json['instructor_avatar'] as String?,
      level: CourseLevel.fromString(json['level'] as String),
      status: CourseStatus.fromString(json['status'] as String),
      categories: (json['categories'] as List<dynamic>?)?.cast<String>() ?? [],
      tags: (json['tags'] as List<dynamic>?)?.cast<String>() ?? [],
      price: (json['price'] as num?)?.toDouble() ?? 0.0,
      discountPrice: (json['discount_price'] as num?)?.toDouble(),
      currency: json['currency'] as String? ?? 'USD',
      isFree: json['is_free'] as bool? ?? false,
      isPremium: json['is_premium'] as bool? ?? false,
      duration: json['duration'] as int? ?? 0,
      totalLessons: json['total_lessons'] as int? ?? 0,
      totalQuizzes: json['total_quizzes'] as int? ?? 0,
      totalAssignments: json['total_assignments'] as int? ?? 0,
      rating: (json['rating'] as num?)?.toDouble() ?? 0.0,
      reviewCount: json['review_count'] as int? ?? 0,
      enrollmentCount: json['enrollment_count'] as int? ?? 0,
      learningObjectives: (json['learning_objectives'] as List<dynamic>?)?.cast<String>() ?? [],
      prerequisites: (json['prerequisites'] as List<dynamic>?)?.cast<String>() ?? [],
      targetAudience: (json['target_audience'] as List<dynamic>?)?.cast<String>() ?? [],
      requirements: json['requirements'] != null
          ? CourseRequirements.fromJson(json['requirements'] as Map<String, dynamic>)
          : const CourseRequirements(),
      sections: (json['sections'] as List<dynamic>?)?.map(
        (section) => CourseSectionModel.fromJson(section as Map<String, dynamic>),
      ).toList() ?? [],
      progress: json['progress'] != null
          ? CourseProgress.fromJson(json['progress'] as Map<String, dynamic>)
          : null,
      isEnrolled: json['is_enrolled'] as bool? ?? false,
      isFavorite: json['is_favorite'] as bool? ?? false,
      isDownloaded: json['is_downloaded'] as bool? ?? false,
      enrolledAt: json['enrolled_at'] != null
          ? DateTime.parse(json['enrolled_at'] as String)
          : null,
      lastAccessedAt: json['last_accessed_at'] != null
          ? DateTime.parse(json['last_accessed_at'] as String)
          : null,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: DateTime.parse(json['updated_at'] as String),
      publishedAt: json['published_at'] != null
          ? DateTime.parse(json['published_at'] as String)
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'short_description': shortDescription,
      'thumbnail_url': thumbnailUrl,
      'preview_video_url': previewVideoUrl,
      'instructor_id': instructorId,
      'instructor_name': instructorName,
      'instructor_avatar': instructorAvatar,
      'level': level.value,
      'status': status.value,
      'categories': categories,
      'tags': tags,
      'price': price,
      'discount_price': discountPrice,
      'currency': currency,
      'is_free': isFree,
      'is_premium': isPremium,
      'duration': duration,
      'total_lessons': totalLessons,
      'total_quizzes': totalQuizzes,
      'total_assignments': totalAssignments,
      'rating': rating,
      'review_count': reviewCount,
      'enrollment_count': enrollmentCount,
      'learning_objectives': learningObjectives,
      'prerequisites': prerequisites,
      'target_audience': targetAudience,
      'requirements': requirements.toJson(),
      'sections': sections.map((section) => section.toJson()).toList(),
      'progress': progress?.toJson(),
      'is_enrolled': isEnrolled,
      'is_favorite': isFavorite,
      'is_downloaded': isDownloaded,
      'enrolled_at': enrolledAt?.toIso8601String(),
      'last_accessed_at': lastAccessedAt?.toIso8601String(),
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
      'published_at': publishedAt?.toIso8601String(),
    };
  }

  CourseModel copyWith({
    String? id,
    String? title,
    String? description,
    String? shortDescription,
    String? thumbnailUrl,
    String? previewVideoUrl,
    String? instructorId,
    String? instructorName,
    String? instructorAvatar,
    CourseLevel? level,
    CourseStatus? status,
    List<String>? categories,
    List<String>? tags,
    double? price,
    double? discountPrice,
    String? currency,
    bool? isFree,
    bool? isPremium,
    int? duration,
    int? totalLessons,
    int? totalQuizzes,
    int? totalAssignments,
    double? rating,
    int? reviewCount,
    int? enrollmentCount,
    List<String>? learningObjectives,
    List<String>? prerequisites,
    List<String>? targetAudience,
    CourseRequirements? requirements,
    List<CourseSectionModel>? sections,
    CourseProgress? progress,
    bool? isEnrolled,
    bool? isFavorite,
    bool? isDownloaded,
    DateTime? enrolledAt,
    DateTime? lastAccessedAt,
    DateTime? createdAt,
    DateTime? updatedAt,
    DateTime? publishedAt,
  }) {
    return CourseModel(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      shortDescription: shortDescription ?? this.shortDescription,
      thumbnailUrl: thumbnailUrl ?? this.thumbnailUrl,
      previewVideoUrl: previewVideoUrl ?? this.previewVideoUrl,
      instructorId: instructorId ?? this.instructorId,
      instructorName: instructorName ?? this.instructorName,
      instructorAvatar: instructorAvatar ?? this.instructorAvatar,
      level: level ?? this.level,
      status: status ?? this.status,
      categories: categories ?? this.categories,
      tags: tags ?? this.tags,
      price: price ?? this.price,
      discountPrice: discountPrice ?? this.discountPrice,
      currency: currency ?? this.currency,
      isFree: isFree ?? this.isFree,
      isPremium: isPremium ?? this.isPremium,
      duration: duration ?? this.duration,
      totalLessons: totalLessons ?? this.totalLessons,
      totalQuizzes: totalQuizzes ?? this.totalQuizzes,
      totalAssignments: totalAssignments ?? this.totalAssignments,
      rating: rating ?? this.rating,
      reviewCount: reviewCount ?? this.reviewCount,
      enrollmentCount: enrollmentCount ?? this.enrollmentCount,
      learningObjectives: learningObjectives ?? this.learningObjectives,
      prerequisites: prerequisites ?? this.prerequisites,
      targetAudience: targetAudience ?? this.targetAudience,
      requirements: requirements ?? this.requirements,
      sections: sections ?? this.sections,
      progress: progress ?? this.progress,
      isEnrolled: isEnrolled ?? this.isEnrolled,
      isFavorite: isFavorite ?? this.isFavorite,
      isDownloaded: isDownloaded ?? this.isDownloaded,
      enrolledAt: enrolledAt ?? this.enrolledAt,
      lastAccessedAt: lastAccessedAt ?? this.lastAccessedAt,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      publishedAt: publishedAt ?? this.publishedAt,
    );
  }

  @override
  List<Object?> get props => [
        id,
        title,
        description,
        shortDescription,
        thumbnailUrl,
        previewVideoUrl,
        instructorId,
        instructorName,
        instructorAvatar,
        level,
        status,
        categories,
        tags,
        price,
        discountPrice,
        currency,
        isFree,
        isPremium,
        duration,
        totalLessons,
        totalQuizzes,
        totalAssignments,
        rating,
        reviewCount,
        enrollmentCount,
        learningObjectives,
        prerequisites,
        targetAudience,
        requirements,
        sections,
        progress,
        isEnrolled,
        isFavorite,
        isDownloaded,
        enrolledAt,
        lastAccessedAt,
        createdAt,
        updatedAt,
        publishedAt,
      ];
}

/// Course level enum
@HiveType(typeId: 11)
enum CourseLevel {
  @HiveField(0)
  beginner('beginner'),
  @HiveField(1)
  intermediate('intermediate'),
  @HiveField(2)
  advanced('advanced'),
  @HiveField(3)
  expert('expert');

  const CourseLevel(this.value);
  final String value;

  static CourseLevel fromString(String value) {
    return CourseLevel.values.firstWhere(
      (level) => level.value == value,
      orElse: () => CourseLevel.beginner,
    );
  }
}

/// Course status enum
@HiveType(typeId: 12)
enum CourseStatus {
  @HiveField(0)
  draft('draft'),
  @HiveField(1)
  published('published'),
  @HiveField(2)
  archived('archived'),
  @HiveField(3)
  suspended('suspended');

  const CourseStatus(this.value);
  final String value;

  static CourseStatus fromString(String value) {
    return CourseStatus.values.firstWhere(
      (status) => status.value == value,
      orElse: () => CourseStatus.draft,
    );
  }
}

/// Course requirements model
@HiveType(typeId: 13)
class CourseRequirements extends Equatable {
  @HiveField(0)
  final List<String> technical;
  
  @HiveField(1)
  final List<String> software;
  
  @HiveField(2)
  final List<String> hardware;
  
  @HiveField(3)
  final List<String> skills;

  const CourseRequirements({
    this.technical = const [],
    this.software = const [],
    this.hardware = const [],
    this.skills = const [],
  });

  factory CourseRequirements.fromJson(Map<String, dynamic> json) {
    return CourseRequirements(
      technical: (json['technical'] as List<dynamic>?)?.cast<String>() ?? [],
      software: (json['software'] as List<dynamic>?)?.cast<String>() ?? [],
      hardware: (json['hardware'] as List<dynamic>?)?.cast<String>() ?? [],
      skills: (json['skills'] as List<dynamic>?)?.cast<String>() ?? [],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'technical': technical,
      'software': software,
      'hardware': hardware,
      'skills': skills,
    };
  }

  @override
  List<Object?> get props => [technical, software, hardware, skills];
}

/// Course section model
@HiveType(typeId: 14)
class CourseSectionModel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String title;
  
  @HiveField(2)
  final String? description;
  
  @HiveField(3)
  final int order;
  
  @HiveField(4)
  final List<LessonModel> lessons;
  
  @HiveField(5)
  final int duration; // in minutes
  
  @HiveField(6)
  final bool isLocked;

  const CourseSectionModel({
    required this.id,
    required this.title,
    this.description,
    required this.order,
    this.lessons = const [],
    this.duration = 0,
    this.isLocked = false,
  });

  /// Get completed lessons count
  int get completedLessonsCount {
    return lessons.where((lesson) => lesson.isCompleted).length;
  }

  /// Get completion percentage
  double get completionPercentage {
    if (lessons.isEmpty) return 0.0;
    return (completedLessonsCount / lessons.length) * 100;
  }

  /// Check if section is completed
  bool get isCompleted => lessons.isNotEmpty && completedLessonsCount == lessons.length;

  /// Get formatted duration
  String get formattedDuration {
    final hours = duration ~/ 60;
    final minutes = duration % 60;
    if (hours > 0) {
      return '${hours}h ${minutes}m';
    }
    return '${minutes}m';
  }

  factory CourseSectionModel.fromJson(Map<String, dynamic> json) {
    return CourseSectionModel(
      id: json['id'] as String,
      title: json['title'] as String,
      description: json['description'] as String?,
      order: json['order'] as int,
      lessons: (json['lessons'] as List<dynamic>?)?.map(
        (lesson) => LessonModel.fromJson(lesson as Map<String, dynamic>),
      ).toList() ?? [],
      duration: json['duration'] as int? ?? 0,
      isLocked: json['is_locked'] as bool? ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'order': order,
      'lessons': lessons.map((lesson) => lesson.toJson()).toList(),
      'duration': duration,
      'is_locked': isLocked,
    };
  }

  @override
  List<Object?> get props => [id, title, description, order, lessons, duration, isLocked];
}

/// Lesson model
@HiveType(typeId: 15)
class LessonModel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String title;
  
  @HiveField(2)
  final String? description;
  
  @HiveField(3)
  final int order;
  
  @HiveField(4)
  final LessonType type;
  
  @HiveField(5)
  final String? videoUrl;
  
  @HiveField(6)
  final String? thumbnailUrl;
  
  @HiveField(7)
  final int duration; // in seconds
  
  @HiveField(8)
  final String? content;
  
  @HiveField(9)
  final List<String> attachments;
  
  @HiveField(10)
  final bool isFree;
  
  @HiveField(11)
  final bool isCompleted;
  
  @HiveField(12)
  final int? watchedDuration; // in seconds
  
  @HiveField(13)
  final DateTime? completedAt;
  
  @HiveField(14)
  final DateTime? lastWatchedAt;

  const LessonModel({
    required this.id,
    required this.title,
    this.description,
    required this.order,
    required this.type,
    this.videoUrl,
    this.thumbnailUrl,
    this.duration = 0,
    this.content,
    this.attachments = const [],
    this.isFree = false,
    this.isCompleted = false,
    this.watchedDuration,
    this.completedAt,
    this.lastWatchedAt,
  });

  /// Get watch progress percentage
  double get watchProgress {
    if (duration == 0) return 0.0;
    final watched = watchedDuration ?? 0;
    return (watched / duration) * 100;
  }

  /// Get formatted duration
  String get formattedDuration {
    final minutes = duration ~/ 60;
    final seconds = duration % 60;
    return '${minutes.toString().padLeft(2, '0')}:${seconds.toString().padLeft(2, '0')}';
  }

  /// Check if lesson is video type
  bool get isVideo => type == LessonType.video;

  /// Check if lesson is text type
  bool get isText => type == LessonType.text;

  /// Check if lesson is quiz type
  bool get isQuiz => type == LessonType.quiz;

  factory LessonModel.fromJson(Map<String, dynamic> json) {
    return LessonModel(
      id: json['id'] as String,
      title: json['title'] as String,
      description: json['description'] as String?,
      order: json['order'] as int,
      type: LessonType.fromString(json['type'] as String),
      videoUrl: json['video_url'] as String?,
      thumbnailUrl: json['thumbnail_url'] as String?,
      duration: json['duration'] as int? ?? 0,
      content: json['content'] as String?,
      attachments: (json['attachments'] as List<dynamic>?)?.cast<String>() ?? [],
      isFree: json['is_free'] as bool? ?? false,
      isCompleted: json['is_completed'] as bool? ?? false,
      watchedDuration: json['watched_duration'] as int?,
      completedAt: json['completed_at'] != null
          ? DateTime.parse(json['completed_at'] as String)
          : null,
      lastWatchedAt: json['last_watched_at'] != null
          ? DateTime.parse(json['last_watched_at'] as String)
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'order': order,
      'type': type.value,
      'video_url': videoUrl,
      'thumbnail_url': thumbnailUrl,
      'duration': duration,
      'content': content,
      'attachments': attachments,
      'is_free': isFree,
      'is_completed': isCompleted,
      'watched_duration': watchedDuration,
      'completed_at': completedAt?.toIso8601String(),
      'last_watched_at': lastWatchedAt?.toIso8601String(),
    };
  }

  LessonModel copyWith({
    String? id,
    String? title,
    String? description,
    int? order,
    LessonType? type,
    String? videoUrl,
    String? thumbnailUrl,
    int? duration,
    String? content,
    List<String>? attachments,
    bool? isFree,
    bool? isCompleted,
    int? watchedDuration,
    DateTime? completedAt,
    DateTime? lastWatchedAt,
  }) {
    return LessonModel(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      order: order ?? this.order,
      type: type ?? this.type,
      videoUrl: videoUrl ?? this.videoUrl,
      thumbnailUrl: thumbnailUrl ?? this.thumbnailUrl,
      duration: duration ?? this.duration,
      content: content ?? this.content,
      attachments: attachments ?? this.attachments,
      isFree: isFree ?? this.isFree,
      isCompleted: isCompleted ?? this.isCompleted,
      watchedDuration: watchedDuration ?? this.watchedDuration,
      completedAt: completedAt ?? this.completedAt,
      lastWatchedAt: lastWatchedAt ?? this.lastWatchedAt,
    );
  }

  @override
  List<Object?> get props => [
        id,
        title,
        description,
        order,
        type,
        videoUrl,
        thumbnailUrl,
        duration,
        content,
        attachments,
        isFree,
        isCompleted,
        watchedDuration,
        completedAt,
        lastWatchedAt,
      ];
}

/// Lesson type enum
@HiveType(typeId: 16)
enum LessonType {
  @HiveField(0)
  video('video'),
  @HiveField(1)
  text('text'),
  @HiveField(2)
  quiz('quiz'),
  @HiveField(3)
  assignment('assignment'),
  @HiveField(4)
  live('live');

  const LessonType(this.value);
  final String value;

  static LessonType fromString(String value) {
    return LessonType.values.firstWhere(
      (type) => type.value == value,
      orElse: () => LessonType.video,
    );
  }
}

/// Course progress model
@HiveType(typeId: 17)
class CourseProgress extends Equatable {
  @HiveField(0)
  final String courseId;
  
  @HiveField(1)
  final int completedLessons;
  
  @HiveField(2)
  final int totalLessons;
  
  @HiveField(3)
  final int completedQuizzes;
  
  @HiveField(4)
  final int totalQuizzes;
  
  @HiveField(5)
  final int completedAssignments;
  
  @HiveField(6)
  final int totalAssignments;
  
  @HiveField(7)
  final int watchedDuration; // in seconds
  
  @HiveField(8)
  final int totalDuration; // in seconds
  
  @HiveField(9)
  final String? currentLessonId;
  
  @HiveField(10)
  final DateTime? lastAccessedAt;
  
  @HiveField(11)
  final DateTime? completedAt;

  const CourseProgress({
    required this.courseId,
    this.completedLessons = 0,
    this.totalLessons = 0,
    this.completedQuizzes = 0,
    this.totalQuizzes = 0,
    this.completedAssignments = 0,
    this.totalAssignments = 0,
    this.watchedDuration = 0,
    this.totalDuration = 0,
    this.currentLessonId,
    this.lastAccessedAt,
    this.completedAt,
  });

  /// Get overall completion percentage
  double get completionPercentage {
    final totalContent = totalLessons + totalQuizzes + totalAssignments;
    if (totalContent == 0) return 0.0;
    
    final completedContent = completedLessons + completedQuizzes + completedAssignments;
    return (completedContent / totalContent) * 100;
  }

  /// Get lesson completion percentage
  double get lessonCompletionPercentage {
    if (totalLessons == 0) return 0.0;
    return (completedLessons / totalLessons) * 100;
  }

  /// Get watch time percentage
  double get watchTimePercentage {
    if (totalDuration == 0) return 0.0;
    return (watchedDuration / totalDuration) * 100;
  }

  /// Check if course is completed
  bool get isCompleted => completedAt != null;

  /// Get formatted watched duration
  String get formattedWatchedDuration {
    final hours = watchedDuration ~/ 3600;
    final minutes = (watchedDuration % 3600) ~/ 60;
    if (hours > 0) {
      return '${hours}h ${minutes}m';
    }
    return '${minutes}m';
  }

  factory CourseProgress.fromJson(Map<String, dynamic> json) {
    return CourseProgress(
      courseId: json['course_id'] as String,
      completedLessons: json['completed_lessons'] as int? ?? 0,
      totalLessons: json['total_lessons'] as int? ?? 0,
      completedQuizzes: json['completed_quizzes'] as int? ?? 0,
      totalQuizzes: json['total_quizzes'] as int? ?? 0,
      completedAssignments: json['completed_assignments'] as int? ?? 0,
      totalAssignments: json['total_assignments'] as int? ?? 0,
      watchedDuration: json['watched_duration'] as int? ?? 0,
      totalDuration: json['total_duration'] as int? ?? 0,
      currentLessonId: json['current_lesson_id'] as String?,
      lastAccessedAt: json['last_accessed_at'] != null
          ? DateTime.parse(json['last_accessed_at'] as String)
          : null,
      completedAt: json['completed_at'] != null
          ? DateTime.parse(json['completed_at'] as String)
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'course_id': courseId,
      'completed_lessons': completedLessons,
      'total_lessons': totalLessons,
      'completed_quizzes': completedQuizzes,
      'total_quizzes': totalQuizzes,
      'completed_assignments': completedAssignments,
      'total_assignments': totalAssignments,
      'watched_duration': watchedDuration,
      'total_duration': totalDuration,
      'current_lesson_id': currentLessonId,
      'last_accessed_at': lastAccessedAt?.toIso8601String(),
      'completed_at': completedAt?.toIso8601String(),
    };
  }

  CourseProgress copyWith({
    String? courseId,
    int? completedLessons,
    int? totalLessons,
    int? completedQuizzes,
    int? totalQuizzes,
    int? completedAssignments,
    int? totalAssignments,
    int? watchedDuration,
    int? totalDuration,
    String? currentLessonId,
    DateTime? lastAccessedAt,
    DateTime? completedAt,
  }) {
    return CourseProgress(
      courseId: courseId ?? this.courseId,
      completedLessons: completedLessons ?? this.completedLessons,
      totalLessons: totalLessons ?? this.totalLessons,
      completedQuizzes: completedQuizzes ?? this.completedQuizzes,
      totalQuizzes: totalQuizzes ?? this.totalQuizzes,
      completedAssignments: completedAssignments ?? this.completedAssignments,
      totalAssignments: totalAssignments ?? this.totalAssignments,
      watchedDuration: watchedDuration ?? this.watchedDuration,
      totalDuration: totalDuration ?? this.totalDuration,
      currentLessonId: currentLessonId ?? this.currentLessonId,
      lastAccessedAt: lastAccessedAt ?? this.lastAccessedAt,
      completedAt: completedAt ?? this.completedAt,
    );
  }

  @override
  List<Object?> get props => [
        courseId,
        completedLessons,
        totalLessons,
        completedQuizzes,
        totalQuizzes,
        completedAssignments,
        totalAssignments,
        watchedDuration,
        totalDuration,
        currentLessonId,
        lastAccessedAt,
        completedAt,
      ];
}