import 'package:equatable/equatable.dart';
import 'package:hive/hive.dart';

part 'progress_model.g.dart';

/// Learning progress model
@HiveType(typeId: 50)
class LearningProgressModel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String userId;
  
  @HiveField(2)
  final String courseId;
  
  @HiveField(3)
  final String? lessonId;
  
  @HiveField(4)
  final String? sectionId;
  
  @HiveField(5)
  final ProgressType type;
  
  @HiveField(6)
  final ProgressStatus status;
  
  @HiveField(7)
  final double progressPercentage;
  
  @HiveField(8)
  final int timeSpentSeconds;
  
  @HiveField(9)
  final DateTime startedAt;
  
  @HiveField(10)
  final DateTime? completedAt;
  
  @HiveField(11)
  final DateTime lastAccessedAt;
  
  @HiveField(12)
  final Map<String, dynamic>? metadata;
  
  @HiveField(13)
  final List<String> completedLessons;
  
  @HiveField(14)
  final List<String> completedQuizzes;
  
  @HiveField(15)
  final List<String> completedAssignments;
  
  @HiveField(16)
  final double? currentVideoPosition;
  
  @HiveField(17)
  final String? currentVideoId;
  
  @HiveField(18)
  final int streakDays;
  
  @HiveField(19)
  final DateTime? lastStreakDate;
  
  @HiveField(20)
  final int totalPoints;
  
  @HiveField(21)
  final Map<String, int> skillPoints;

  const LearningProgressModel({
    required this.id,
    required this.userId,
    required this.courseId,
    this.lessonId,
    this.sectionId,
    required this.type,
    this.status = ProgressStatus.notStarted,
    this.progressPercentage = 0.0,
    this.timeSpentSeconds = 0,
    required this.startedAt,
    this.completedAt,
    required this.lastAccessedAt,
    this.metadata,
    this.completedLessons = const [],
    this.completedQuizzes = const [],
    this.completedAssignments = const [],
    this.currentVideoPosition,
    this.currentVideoId,
    this.streakDays = 0,
    this.lastStreakDate,
    this.totalPoints = 0,
    this.skillPoints = const {},
  });

  /// Check if progress is completed
  bool get isCompleted => status == ProgressStatus.completed;

  /// Check if progress is in progress
  bool get isInProgress => status == ProgressStatus.inProgress;

  /// Get formatted time spent
  String get formattedTimeSpent {
    final hours = timeSpentSeconds ~/ 3600;
    final minutes = (timeSpentSeconds % 3600) ~/ 60;
    final seconds = timeSpentSeconds % 60;

    if (hours > 0) {
      return '${hours}h ${minutes}m';
    } else if (minutes > 0) {
      return '${minutes}m ${seconds}s';
    } else {
      return '${seconds}s';
    }
  }

  /// Get completion rate as percentage string
  String get completionRateString {
    return '${progressPercentage.toStringAsFixed(1)}%';
  }

  /// Check if streak is active (last activity was yesterday or today)
  bool get isStreakActive {
    if (lastStreakDate == null) return false;
    
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final yesterday = today.subtract(const Duration(days: 1));
    final lastStreakDay = DateTime(
      lastStreakDate!.year,
      lastStreakDate!.month,
      lastStreakDate!.day,
    );

    return lastStreakDay.isAtSameMomentAs(today) || 
           lastStreakDay.isAtSameMomentAs(yesterday);
  }

  /// Get days since last access
  int get daysSinceLastAccess {
    final now = DateTime.now();
    return now.difference(lastAccessedAt).inDays;
  }

  factory LearningProgressModel.fromJson(Map<String, dynamic> json) {
    return LearningProgressModel(
      id: json['id'] as String,
      userId: json['user_id'] as String,
      courseId: json['course_id'] as String,
      lessonId: json['lesson_id'] as String?,
      sectionId: json['section_id'] as String?,
      type: ProgressType.fromString(json['type'] as String),
      status: ProgressStatus.fromString(json['status'] as String? ?? 'not_started'),
      progressPercentage: (json['progress_percentage'] as num?)?.toDouble() ?? 0.0,
      timeSpentSeconds: json['time_spent_seconds'] as int? ?? 0,
      startedAt: DateTime.parse(json['started_at'] as String),
      completedAt: json['completed_at'] != null
          ? DateTime.parse(json['completed_at'] as String)
          : null,
      lastAccessedAt: DateTime.parse(json['last_accessed_at'] as String),
      metadata: json['metadata'] as Map<String, dynamic>?,
      completedLessons: (json['completed_lessons'] as List<dynamic>?)
          ?.map((lesson) => lesson as String)
          .toList() ?? [],
      completedQuizzes: (json['completed_quizzes'] as List<dynamic>?)
          ?.map((quiz) => quiz as String)
          .toList() ?? [],
      completedAssignments: (json['completed_assignments'] as List<dynamic>?)
          ?.map((assignment) => assignment as String)
          .toList() ?? [],
      currentVideoPosition: (json['current_video_position'] as num?)?.toDouble(),
      currentVideoId: json['current_video_id'] as String?,
      streakDays: json['streak_days'] as int? ?? 0,
      lastStreakDate: json['last_streak_date'] != null
          ? DateTime.parse(json['last_streak_date'] as String)
          : null,
      totalPoints: json['total_points'] as int? ?? 0,
      skillPoints: Map<String, int>.from(json['skill_points'] as Map? ?? {}),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'user_id': userId,
      'course_id': courseId,
      'lesson_id': lessonId,
      'section_id': sectionId,
      'type': type.value,
      'status': status.value,
      'progress_percentage': progressPercentage,
      'time_spent_seconds': timeSpentSeconds,
      'started_at': startedAt.toIso8601String(),
      'completed_at': completedAt?.toIso8601String(),
      'last_accessed_at': lastAccessedAt.toIso8601String(),
      'metadata': metadata,
      'completed_lessons': completedLessons,
      'completed_quizzes': completedQuizzes,
      'completed_assignments': completedAssignments,
      'current_video_position': currentVideoPosition,
      'current_video_id': currentVideoId,
      'streak_days': streakDays,
      'last_streak_date': lastStreakDate?.toIso8601String(),
      'total_points': totalPoints,
      'skill_points': skillPoints,
    };
  }

  LearningProgressModel copyWith({
    String? id,
    String? userId,
    String? courseId,
    String? lessonId,
    String? sectionId,
    ProgressType? type,
    ProgressStatus? status,
    double? progressPercentage,
    int? timeSpentSeconds,
    DateTime? startedAt,
    DateTime? completedAt,
    DateTime? lastAccessedAt,
    Map<String, dynamic>? metadata,
    List<String>? completedLessons,
    List<String>? completedQuizzes,
    List<String>? completedAssignments,
    double? currentVideoPosition,
    String? currentVideoId,
    int? streakDays,
    DateTime? lastStreakDate,
    int? totalPoints,
    Map<String, int>? skillPoints,
  }) {
    return LearningProgressModel(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      courseId: courseId ?? this.courseId,
      lessonId: lessonId ?? this.lessonId,
      sectionId: sectionId ?? this.sectionId,
      type: type ?? this.type,
      status: status ?? this.status,
      progressPercentage: progressPercentage ?? this.progressPercentage,
      timeSpentSeconds: timeSpentSeconds ?? this.timeSpentSeconds,
      startedAt: startedAt ?? this.startedAt,
      completedAt: completedAt ?? this.completedAt,
      lastAccessedAt: lastAccessedAt ?? this.lastAccessedAt,
      metadata: metadata ?? this.metadata,
      completedLessons: completedLessons ?? this.completedLessons,
      completedQuizzes: completedQuizzes ?? this.completedQuizzes,
      completedAssignments: completedAssignments ?? this.completedAssignments,
      currentVideoPosition: currentVideoPosition ?? this.currentVideoPosition,
      currentVideoId: currentVideoId ?? this.currentVideoId,
      streakDays: streakDays ?? this.streakDays,
      lastStreakDate: lastStreakDate ?? this.lastStreakDate,
      totalPoints: totalPoints ?? this.totalPoints,
      skillPoints: skillPoints ?? this.skillPoints,
    );
  }

  @override
  List<Object?> get props => [
        id,
        userId,
        courseId,
        lessonId,
        sectionId,
        type,
        status,
        progressPercentage,
        timeSpentSeconds,
        startedAt,
        completedAt,
        lastAccessedAt,
        metadata,
        completedLessons,
        completedQuizzes,
        completedAssignments,
        currentVideoPosition,
        currentVideoId,
        streakDays,
        lastStreakDate,
        totalPoints,
        skillPoints,
      ];
}

/// Progress type enum
@HiveType(typeId: 51)
enum ProgressType {
  @HiveField(0)
  course('course'),
  @HiveField(1)
  lesson('lesson'),
  @HiveField(2)
  quiz('quiz'),
  @HiveField(3)
  assignment('assignment'),
  @HiveField(4)
  video('video'),
  @HiveField(5)
  reading('reading'),
  @HiveField(6)
  exercise('exercise'),
  @HiveField(7)
  project('project');

  const ProgressType(this.value);
  final String value;

  static ProgressType fromString(String value) {
    return ProgressType.values.firstWhere(
      (type) => type.value == value,
      orElse: () => ProgressType.course,
    );
  }
}

/// Progress status enum
@HiveType(typeId: 52)
enum ProgressStatus {
  @HiveField(0)
  notStarted('not_started'),
  @HiveField(1)
  inProgress('in_progress'),
  @HiveField(2)
  completed('completed'),
  @HiveField(3)
  paused('paused'),
  @HiveField(4)
  failed('failed'),
  @HiveField(5)
  skipped('skipped');

  const ProgressStatus(this.value);
  final String value;

  static ProgressStatus fromString(String value) {
    return ProgressStatus.values.firstWhere(
      (status) => status.value == value,
      orElse: () => ProgressStatus.notStarted,
    );
  }

  /// Get display name for status
  String get displayName {
    switch (this) {
      case ProgressStatus.notStarted:
        return 'Not Started';
      case ProgressStatus.inProgress:
        return 'In Progress';
      case ProgressStatus.completed:
        return 'Completed';
      case ProgressStatus.paused:
        return 'Paused';
      case ProgressStatus.failed:
        return 'Failed';
      case ProgressStatus.skipped:
        return 'Skipped';
    }
  }

  /// Get color for status
  String get color {
    switch (this) {
      case ProgressStatus.notStarted:
        return '#9E9E9E'; // Grey
      case ProgressStatus.inProgress:
        return '#2196F3'; // Blue
      case ProgressStatus.completed:
        return '#4CAF50'; // Green
      case ProgressStatus.paused:
        return '#FF9800'; // Orange
      case ProgressStatus.failed:
        return '#F44336'; // Red
      case ProgressStatus.skipped:
        return '#9C27B0'; // Purple
    }
  }
}

/// Achievement model
@HiveType(typeId: 53)
class AchievementModel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String title;
  
  @HiveField(2)
  final String description;
  
  @HiveField(3)
  final AchievementType type;
  
  @HiveField(4)
  final AchievementCategory category;
  
  @HiveField(5)
  final String iconUrl;
  
  @HiveField(6)
  final String? badgeUrl;
  
  @HiveField(7)
  final int points;
  
  @HiveField(8)
  final AchievementRarity rarity;
  
  @HiveField(9)
  final Map<String, dynamic> criteria;
  
  @HiveField(10)
  final bool isUnlocked;
  
  @HiveField(11)
  final DateTime? unlockedAt;
  
  @HiveField(12)
  final double progress;
  
  @HiveField(13)
  final double target;
  
  @HiveField(14)
  final bool isHidden;
  
  @HiveField(15)
  final DateTime? expiresAt;
  
  @HiveField(16)
  final List<String> prerequisites;
  
  @HiveField(17)
  final Map<String, dynamic>? metadata;

  const AchievementModel({
    required this.id,
    required this.title,
    required this.description,
    required this.type,
    required this.category,
    required this.iconUrl,
    this.badgeUrl,
    this.points = 0,
    this.rarity = AchievementRarity.common,
    this.criteria = const {},
    this.isUnlocked = false,
    this.unlockedAt,
    this.progress = 0.0,
    this.target = 1.0,
    this.isHidden = false,
    this.expiresAt,
    this.prerequisites = const [],
    this.metadata,
  });

  /// Get progress percentage
  double get progressPercentage {
    if (target == 0) return 0.0;
    return (progress / target * 100).clamp(0.0, 100.0);
  }

  /// Check if achievement is completed
  bool get isCompleted => progress >= target;

  /// Check if achievement is expired
  bool get isExpired {
    if (expiresAt == null) return false;
    return DateTime.now().isAfter(expiresAt!);
  }

  /// Check if achievement is available (prerequisites met)
  bool isAvailable(List<String> unlockedAchievements) {
    if (isHidden && !isUnlocked) return false;
    if (isExpired) return false;
    
    for (final prerequisite in prerequisites) {
      if (!unlockedAchievements.contains(prerequisite)) {
        return false;
      }
    }
    
    return true;
  }

  /// Get remaining time until expiry
  Duration? get timeUntilExpiry {
    if (expiresAt == null) return null;
    final now = DateTime.now();
    if (now.isAfter(expiresAt!)) return Duration.zero;
    return expiresAt!.difference(now);
  }

  factory AchievementModel.fromJson(Map<String, dynamic> json) {
    return AchievementModel(
      id: json['id'] as String,
      title: json['title'] as String,
      description: json['description'] as String,
      type: AchievementType.fromString(json['type'] as String),
      category: AchievementCategory.fromString(json['category'] as String),
      iconUrl: json['icon_url'] as String,
      badgeUrl: json['badge_url'] as String?,
      points: json['points'] as int? ?? 0,
      rarity: AchievementRarity.fromString(json['rarity'] as String? ?? 'common'),
      criteria: json['criteria'] as Map<String, dynamic>? ?? {},
      isUnlocked: json['is_unlocked'] as bool? ?? false,
      unlockedAt: json['unlocked_at'] != null
          ? DateTime.parse(json['unlocked_at'] as String)
          : null,
      progress: (json['progress'] as num?)?.toDouble() ?? 0.0,
      target: (json['target'] as num?)?.toDouble() ?? 1.0,
      isHidden: json['is_hidden'] as bool? ?? false,
      expiresAt: json['expires_at'] != null
          ? DateTime.parse(json['expires_at'] as String)
          : null,
      prerequisites: (json['prerequisites'] as List<dynamic>?)
          ?.map((prerequisite) => prerequisite as String)
          .toList() ?? [],
      metadata: json['metadata'] as Map<String, dynamic>?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'type': type.value,
      'category': category.value,
      'icon_url': iconUrl,
      'badge_url': badgeUrl,
      'points': points,
      'rarity': rarity.value,
      'criteria': criteria,
      'is_unlocked': isUnlocked,
      'unlocked_at': unlockedAt?.toIso8601String(),
      'progress': progress,
      'target': target,
      'is_hidden': isHidden,
      'expires_at': expiresAt?.toIso8601String(),
      'prerequisites': prerequisites,
      'metadata': metadata,
    };
  }

  AchievementModel copyWith({
    String? id,
    String? title,
    String? description,
    AchievementType? type,
    AchievementCategory? category,
    String? iconUrl,
    String? badgeUrl,
    int? points,
    AchievementRarity? rarity,
    Map<String, dynamic>? criteria,
    bool? isUnlocked,
    DateTime? unlockedAt,
    double? progress,
    double? target,
    bool? isHidden,
    DateTime? expiresAt,
    List<String>? prerequisites,
    Map<String, dynamic>? metadata,
  }) {
    return AchievementModel(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      type: type ?? this.type,
      category: category ?? this.category,
      iconUrl: iconUrl ?? this.iconUrl,
      badgeUrl: badgeUrl ?? this.badgeUrl,
      points: points ?? this.points,
      rarity: rarity ?? this.rarity,
      criteria: criteria ?? this.criteria,
      isUnlocked: isUnlocked ?? this.isUnlocked,
      unlockedAt: unlockedAt ?? this.unlockedAt,
      progress: progress ?? this.progress,
      target: target ?? this.target,
      isHidden: isHidden ?? this.isHidden,
      expiresAt: expiresAt ?? this.expiresAt,
      prerequisites: prerequisites ?? this.prerequisites,
      metadata: metadata ?? this.metadata,
    );
  }

  @override
  List<Object?> get props => [
        id,
        title,
        description,
        type,
        category,
        iconUrl,
        badgeUrl,
        points,
        rarity,
        criteria,
        isUnlocked,
        unlockedAt,
        progress,
        target,
        isHidden,
        expiresAt,
        prerequisites,
        metadata,
      ];
}

/// Achievement type enum
@HiveType(typeId: 54)
enum AchievementType {
  @HiveField(0)
  milestone('milestone'),
  @HiveField(1)
  streak('streak'),
  @HiveField(2)
  completion('completion'),
  @HiveField(3)
  performance('performance'),
  @HiveField(4)
  social('social'),
  @HiveField(5)
  special('special'),
  @HiveField(6)
  seasonal('seasonal'),
  @HiveField(7)
  challenge('challenge');

  const AchievementType(this.value);
  final String value;

  static AchievementType fromString(String value) {
    return AchievementType.values.firstWhere(
      (type) => type.value == value,
      orElse: () => AchievementType.milestone,
    );
  }
}

/// Achievement category enum
@HiveType(typeId: 55)
enum AchievementCategory {
  @HiveField(0)
  learning('learning'),
  @HiveField(1)
  engagement('engagement'),
  @HiveField(2)
  mastery('mastery'),
  @HiveField(3)
  consistency('consistency'),
  @HiveField(4)
  exploration('exploration'),
  @HiveField(5)
  collaboration('collaboration'),
  @HiveField(6)
  creativity('creativity'),
  @HiveField(7)
  leadership('leadership');

  const AchievementCategory(this.value);
  final String value;

  static AchievementCategory fromString(String value) {
    return AchievementCategory.values.firstWhere(
      (category) => category.value == value,
      orElse: () => AchievementCategory.learning,
    );
  }

  /// Get display name for category
  String get displayName {
    switch (this) {
      case AchievementCategory.learning:
        return 'Learning';
      case AchievementCategory.engagement:
        return 'Engagement';
      case AchievementCategory.mastery:
        return 'Mastery';
      case AchievementCategory.consistency:
        return 'Consistency';
      case AchievementCategory.exploration:
        return 'Exploration';
      case AchievementCategory.collaboration:
        return 'Collaboration';
      case AchievementCategory.creativity:
        return 'Creativity';
      case AchievementCategory.leadership:
        return 'Leadership';
    }
  }
}

/// Achievement rarity enum
@HiveType(typeId: 56)
enum AchievementRarity {
  @HiveField(0)
  common('common'),
  @HiveField(1)
  uncommon('uncommon'),
  @HiveField(2)
  rare('rare'),
  @HiveField(3)
  epic('epic'),
  @HiveField(4)
  legendary('legendary');

  const AchievementRarity(this.value);
  final String value;

  static AchievementRarity fromString(String value) {
    return AchievementRarity.values.firstWhere(
      (rarity) => rarity.value == value,
      orElse: () => AchievementRarity.common,
    );
  }

  /// Get color for rarity
  String get color {
    switch (this) {
      case AchievementRarity.common:
        return '#9E9E9E'; // Grey
      case AchievementRarity.uncommon:
        return '#4CAF50'; // Green
      case AchievementRarity.rare:
        return '#2196F3'; // Blue
      case AchievementRarity.epic:
        return '#9C27B0'; // Purple
      case AchievementRarity.legendary:
        return '#FF9800'; // Orange
    }
  }

  /// Get display name for rarity
  String get displayName {
    switch (this) {
      case AchievementRarity.common:
        return 'Common';
      case AchievementRarity.uncommon:
        return 'Uncommon';
      case AchievementRarity.rare:
        return 'Rare';
      case AchievementRarity.epic:
        return 'Epic';
      case AchievementRarity.legendary:
        return 'Legendary';
    }
  }
}

/// Learning statistics model
@HiveType(typeId: 57)
class LearningStatsModel extends Equatable {
  @HiveField(0)
  final String userId;
  
  @HiveField(1)
  final int totalCoursesEnrolled;
  
  @HiveField(2)
  final int totalCoursesCompleted;
  
  @HiveField(3)
  final int totalLessonsCompleted;
  
  @HiveField(4)
  final int totalQuizzesCompleted;
  
  @HiveField(5)
  final int totalAssignmentsCompleted;
  
  @HiveField(6)
  final int totalTimeSpentSeconds;
  
  @HiveField(7)
  final int currentStreakDays;
  
  @HiveField(8)
  final int longestStreakDays;
  
  @HiveField(9)
  final int totalPoints;
  
  @HiveField(10)
  final int totalAchievements;
  
  @HiveField(11)
  final double averageQuizScore;
  
  @HiveField(12)
  final double averageCourseRating;
  
  @HiveField(13)
  final Map<String, int> skillLevels;
  
  @HiveField(14)
  final Map<String, int> categoryProgress;
  
  @HiveField(15)
  final List<String> favoriteTopics;
  
  @HiveField(16)
  final DateTime? lastActivityDate;
  
  @HiveField(17)
  final DateTime lastUpdated;
  
  @HiveField(18)
  final Map<String, dynamic>? metadata;

  const LearningStatsModel({
    required this.userId,
    this.totalCoursesEnrolled = 0,
    this.totalCoursesCompleted = 0,
    this.totalLessonsCompleted = 0,
    this.totalQuizzesCompleted = 0,
    this.totalAssignmentsCompleted = 0,
    this.totalTimeSpentSeconds = 0,
    this.currentStreakDays = 0,
    this.longestStreakDays = 0,
    this.totalPoints = 0,
    this.totalAchievements = 0,
    this.averageQuizScore = 0.0,
    this.averageCourseRating = 0.0,
    this.skillLevels = const {},
    this.categoryProgress = const {},
    this.favoriteTopics = const [],
    this.lastActivityDate,
    required this.lastUpdated,
    this.metadata,
  });

  /// Get completion rate for courses
  double get courseCompletionRate {
    if (totalCoursesEnrolled == 0) return 0.0;
    return (totalCoursesCompleted / totalCoursesEnrolled * 100).clamp(0.0, 100.0);
  }

  /// Get formatted total time spent
  String get formattedTotalTimeSpent {
    final hours = totalTimeSpentSeconds ~/ 3600;
    final minutes = (totalTimeSpentSeconds % 3600) ~/ 60;

    if (hours > 24) {
      final days = hours ~/ 24;
      final remainingHours = hours % 24;
      return '${days}d ${remainingHours}h';
    } else if (hours > 0) {
      return '${hours}h ${minutes}m';
    } else {
      return '${minutes}m';
    }
  }

  /// Get average daily learning time (in minutes)
  double get averageDailyLearningTime {
    if (lastActivityDate == null) return 0.0;
    
    final daysSinceStart = DateTime.now().difference(lastActivityDate!).inDays;
    if (daysSinceStart == 0) return 0.0;
    
    return (totalTimeSpentSeconds / 60) / daysSinceStart;
  }

  /// Check if user is active learner (activity in last 7 days)
  bool get isActiveLearner {
    if (lastActivityDate == null) return false;
    
    final daysSinceLastActivity = DateTime.now().difference(lastActivityDate!).inDays;
    return daysSinceLastActivity <= 7;
  }

  /// Get learning level based on total points
  int get learningLevel {
    if (totalPoints < 100) return 1;
    if (totalPoints < 500) return 2;
    if (totalPoints < 1000) return 3;
    if (totalPoints < 2500) return 4;
    if (totalPoints < 5000) return 5;
    if (totalPoints < 10000) return 6;
    if (totalPoints < 25000) return 7;
    if (totalPoints < 50000) return 8;
    if (totalPoints < 100000) return 9;
    return 10;
  }

  /// Get points needed for next level
  int get pointsForNextLevel {
    final currentLevel = learningLevel;
    if (currentLevel >= 10) return 0;
    
    final levelThresholds = [0, 100, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000];
    return levelThresholds[currentLevel] - totalPoints;
  }

  factory LearningStatsModel.fromJson(Map<String, dynamic> json) {
    return LearningStatsModel(
      userId: json['user_id'] as String,
      totalCoursesEnrolled: json['total_courses_enrolled'] as int? ?? 0,
      totalCoursesCompleted: json['total_courses_completed'] as int? ?? 0,
      totalLessonsCompleted: json['total_lessons_completed'] as int? ?? 0,
      totalQuizzesCompleted: json['total_quizzes_completed'] as int? ?? 0,
      totalAssignmentsCompleted: json['total_assignments_completed'] as int? ?? 0,
      totalTimeSpentSeconds: json['total_time_spent_seconds'] as int? ?? 0,
      currentStreakDays: json['current_streak_days'] as int? ?? 0,
      longestStreakDays: json['longest_streak_days'] as int? ?? 0,
      totalPoints: json['total_points'] as int? ?? 0,
      totalAchievements: json['total_achievements'] as int? ?? 0,
      averageQuizScore: (json['average_quiz_score'] as num?)?.toDouble() ?? 0.0,
      averageCourseRating: (json['average_course_rating'] as num?)?.toDouble() ?? 0.0,
      skillLevels: Map<String, int>.from(json['skill_levels'] as Map? ?? {}),
      categoryProgress: Map<String, int>.from(json['category_progress'] as Map? ?? {}),
      favoriteTopics: (json['favorite_topics'] as List<dynamic>?)
          ?.map((topic) => topic as String)
          .toList() ?? [],
      lastActivityDate: json['last_activity_date'] != null
          ? DateTime.parse(json['last_activity_date'] as String)
          : null,
      lastUpdated: DateTime.parse(json['last_updated'] as String),
      metadata: json['metadata'] as Map<String, dynamic>?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'user_id': userId,
      'total_courses_enrolled': totalCoursesEnrolled,
      'total_courses_completed': totalCoursesCompleted,
      'total_lessons_completed': totalLessonsCompleted,
      'total_quizzes_completed': totalQuizzesCompleted,
      'total_assignments_completed': totalAssignmentsCompleted,
      'total_time_spent_seconds': totalTimeSpentSeconds,
      'current_streak_days': currentStreakDays,
      'longest_streak_days': longestStreakDays,
      'total_points': totalPoints,
      'total_achievements': totalAchievements,
      'average_quiz_score': averageQuizScore,
      'average_course_rating': averageCourseRating,
      'skill_levels': skillLevels,
      'category_progress': categoryProgress,
      'favorite_topics': favoriteTopics,
      'last_activity_date': lastActivityDate?.toIso8601String(),
      'last_updated': lastUpdated.toIso8601String(),
      'metadata': metadata,
    };
  }

  LearningStatsModel copyWith({
    String? userId,
    int? totalCoursesEnrolled,
    int? totalCoursesCompleted,
    int? totalLessonsCompleted,
    int? totalQuizzesCompleted,
    int? totalAssignmentsCompleted,
    int? totalTimeSpentSeconds,
    int? currentStreakDays,
    int? longestStreakDays,
    int? totalPoints,
    int? totalAchievements,
    double? averageQuizScore,
    double? averageCourseRating,
    Map<String, int>? skillLevels,
    Map<String, int>? categoryProgress,
    List<String>? favoriteTopics,
    DateTime? lastActivityDate,
    DateTime? lastUpdated,
    Map<String, dynamic>? metadata,
  }) {
    return LearningStatsModel(
      userId: userId ?? this.userId,
      totalCoursesEnrolled: totalCoursesEnrolled ?? this.totalCoursesEnrolled,
      totalCoursesCompleted: totalCoursesCompleted ?? this.totalCoursesCompleted,
      totalLessonsCompleted: totalLessonsCompleted ?? this.totalLessonsCompleted,
      totalQuizzesCompleted: totalQuizzesCompleted ?? this.totalQuizzesCompleted,
      totalAssignmentsCompleted: totalAssignmentsCompleted ?? this.totalAssignmentsCompleted,
      totalTimeSpentSeconds: totalTimeSpentSeconds ?? this.totalTimeSpentSeconds,
      currentStreakDays: currentStreakDays ?? this.currentStreakDays,
      longestStreakDays: longestStreakDays ?? this.longestStreakDays,
      totalPoints: totalPoints ?? this.totalPoints,
      totalAchievements: totalAchievements ?? this.totalAchievements,
      averageQuizScore: averageQuizScore ?? this.averageQuizScore,
      averageCourseRating: averageCourseRating ?? this.averageCourseRating,
      skillLevels: skillLevels ?? this.skillLevels,
      categoryProgress: categoryProgress ?? this.categoryProgress,
      favoriteTopics: favoriteTopics ?? this.favoriteTopics,
      lastActivityDate: lastActivityDate ?? this.lastActivityDate,
      lastUpdated: lastUpdated ?? this.lastUpdated,
      metadata: metadata ?? this.metadata,
    );
  }

  @override
  List<Object?> get props => [
        userId,
        totalCoursesEnrolled,
        totalCoursesCompleted,
        totalLessonsCompleted,
        totalQuizzesCompleted,
        totalAssignmentsCompleted,
        totalTimeSpentSeconds,
        currentStreakDays,
        longestStreakDays,
        totalPoints,
        totalAchievements,
        averageQuizScore,
        averageCourseRating,
        skillLevels,
        categoryProgress,
        favoriteTopics,
        lastActivityDate,
        lastUpdated,
        metadata,
      ];
}