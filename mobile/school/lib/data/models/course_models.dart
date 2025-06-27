/// Models for course-related data structures

import 'auth_models.dart';

class Course {
  final String id;
  final String title;
  final String description;
  final String? shortDescription;
  final String instructorId;
  final String schoolId;
  final String categoryId;
  final String levelId;
  final String languageCode;
  final double price;
  final bool isFree;
  final String? thumbnailUrl;
  final String? previewVideoUrl;
  final int duration; // in minutes
  final List<String> learningObjectives;
  final List<String> requirements;
  final List<String> tags;
  final CourseStatus status;
  final bool isPublished;
  final bool isFeatured;
  final double rating;
  final int totalRatings;
  final int enrolledStudents;
  final int totalLessons;
  final DateTime createdAt;
  final DateTime updatedAt;
  final DateTime? publishedAt;
  final Instructor? instructor;
  final Category? category;
  final Level? level;
  final List<Lesson>? lessons;

  Course({
    required this.id,
    required this.title,
    required this.description,
    this.shortDescription,
    required this.instructorId,
    required this.schoolId,
    required this.categoryId,
    required this.levelId,
    required this.languageCode,
    required this.price,
    required this.isFree,
    this.thumbnailUrl,
    this.previewVideoUrl,
    required this.duration,
    required this.learningObjectives,
    required this.requirements,
    required this.tags,
    required this.status,
    required this.isPublished,
    required this.isFeatured,
    required this.rating,
    required this.totalRatings,
    required this.enrolledStudents,
    required this.totalLessons,
    required this.createdAt,
    required this.updatedAt,
    this.publishedAt,
    this.instructor,
    this.category,
    this.level,
    this.lessons,
  });

  factory Course.fromJson(Map<String, dynamic> json) {
    return Course(
      id: json['id'] as String,
      title: json['title'] as String,
      description: json['description'] as String,
      shortDescription: json['short_description'] as String?,
      instructorId: json['instructor_id'] as String,
      schoolId: json['school_id'] as String,
      categoryId: json['category_id'] as String,
      levelId: json['level_id'] as String,
      languageCode: json['language_code'] as String,
      price: (json['price'] as num?)?.toDouble() ?? 0.0,
      isFree: json['is_free'] as bool? ?? false,
      thumbnailUrl: json['thumbnail_url'] as String?,
      previewVideoUrl: json['preview_video_url'] as String?,
      duration: json['duration'] as int? ?? 0,
      learningObjectives: List<String>.from(json['learning_objectives'] ?? []),
      requirements: List<String>.from(json['requirements'] ?? []),
      tags: List<String>.from(json['tags'] ?? []),
      status: CourseStatus.values.firstWhere(
        (e) => e.name == json['status'],
        orElse: () => CourseStatus.draft,
      ),
      isPublished: json['is_published'] as bool? ?? false,
      isFeatured: json['is_featured'] as bool? ?? false,
      rating: (json['rating'] as num?)?.toDouble() ?? 0.0,
      totalRatings: json['total_ratings'] as int? ?? 0,
      enrolledStudents: json['enrolled_students'] as int? ?? 0,
      totalLessons: json['total_lessons'] as int? ?? 0,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: DateTime.parse(json['updated_at'] as String),
      publishedAt: json['published_at'] != null 
          ? DateTime.parse(json['published_at'] as String) 
          : null,
      instructor: json['instructor'] != null 
          ? Instructor.fromJson(json['instructor']) 
          : null,
      category: json['category'] != null 
          ? Category.fromJson(json['category']) 
          : null,
      level: json['level'] != null 
          ? Level.fromJson(json['level']) 
          : null,
      lessons: json['lessons'] != null 
          ? (json['lessons'] as List).map((e) => Lesson.fromJson(e)).toList() 
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'short_description': shortDescription,
      'instructor_id': instructorId,
      'school_id': schoolId,
      'category_id': categoryId,
      'level_id': levelId,
      'language_code': languageCode,
      'price': price,
      'is_free': isFree,
      'thumbnail_url': thumbnailUrl,
      'preview_video_url': previewVideoUrl,
      'duration': duration,
      'learning_objectives': learningObjectives,
      'requirements': requirements,
      'tags': tags,
      'status': status.name,
      'is_published': isPublished,
      'is_featured': isFeatured,
      'rating': rating,
      'total_ratings': totalRatings,
      'enrolled_students': enrolledStudents,
      'total_lessons': totalLessons,
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
      'published_at': publishedAt?.toIso8601String(),
      'instructor': instructor?.toJson(),
      'category': category?.toJson(),
      'level': level?.toJson(),
      'lessons': lessons?.map((e) => e.toJson()).toList(),
    };
  }
}

enum CourseStatus {
  draft,
  review,
  published,
  archived,
  suspended
}

class Lesson {
  final String id;
  final String courseId;
  final String title;
  final String? description;
  final LessonType type;
  final String? content;
  final String? videoUrl;
  final String? audioUrl;
  final List<String>? attachments;
  final int duration; // in minutes
  final int order;
  final bool isFree;
  final bool isPublished;
  final DateTime createdAt;
  final DateTime updatedAt;

  Lesson({
    required this.id,
    required this.courseId,
    required this.title,
    this.description,
    required this.type,
    this.content,
    this.videoUrl,
    this.audioUrl,
    this.attachments,
    required this.duration,
    required this.order,
    required this.isFree,
    required this.isPublished,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Lesson.fromJson(Map<String, dynamic> json) {
    return Lesson(
      id: json['id'] as String,
      courseId: json['course_id'] as String,
      title: json['title'] as String,
      description: json['description'] as String?,
      type: LessonType.values.firstWhere(
        (e) => e.name == json['type'],
        orElse: () => LessonType.video,
      ),
      content: json['content'] as String?,
      videoUrl: json['video_url'] as String?,
      audioUrl: json['audio_url'] as String?,
      attachments: json['attachments'] != null 
          ? List<String>.from(json['attachments']) 
          : null,
      duration: json['duration'] as int? ?? 0,
      order: json['order'] as int? ?? 0,
      isFree: json['is_free'] as bool? ?? false,
      isPublished: json['is_published'] as bool? ?? false,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: DateTime.parse(json['updated_at'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'course_id': courseId,
      'title': title,
      'description': description,
      'type': type.name,
      'content': content,
      'video_url': videoUrl,
      'audio_url': audioUrl,
      'attachments': attachments,
      'duration': duration,
      'order': order,
      'is_free': isFree,
      'is_published': isPublished,
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
    };
  }
}

enum LessonType {
  video,
  audio,
  text,
  quiz,
  assignment,
  live
}

class Category {
  final String id;
  final String name;
  final String? description;
  final String? icon;
  final String? color;
  final bool isActive;
  final int courseCount;
  final DateTime createdAt;
  final DateTime updatedAt;

  Category({
    required this.id,
    required this.name,
    this.description,
    this.icon,
    this.color,
    required this.isActive,
    required this.courseCount,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Category.fromJson(Map<String, dynamic> json) {
    return Category(
      id: json['id'] as String,
      name: json['name'] as String,
      description: json['description'] as String?,
      icon: json['icon'] as String?,
      color: json['color'] as String?,
      isActive: json['is_active'] as bool? ?? true,
      courseCount: json['course_count'] as int? ?? 0,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: DateTime.parse(json['updated_at'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'icon': icon,
      'color': color,
      'is_active': isActive,
      'course_count': courseCount,
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
    };
  }
}

class Level {
  final String id;
  final String name;
  final String? description;
  final int order;
  final bool isActive;
  final DateTime createdAt;
  final DateTime updatedAt;

  Level({
    required this.id,
    required this.name,
    this.description,
    required this.order,
    required this.isActive,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Level.fromJson(Map<String, dynamic> json) {
    return Level(
      id: json['id'] as String,
      name: json['name'] as String,
      description: json['description'] as String?,
      order: json['order'] as int? ?? 0,
      isActive: json['is_active'] as bool? ?? true,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: DateTime.parse(json['updated_at'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'order': order,
      'is_active': isActive,
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
    };
  }
}

class Instructor {
  final String id;
  final String userId;
  final String schoolId;
  final String? bio;
  final String? expertise;
  final List<String> subjects;
  final double rating;
  final int totalStudents;
  final int totalCourses;
  final bool isActive;
  final DateTime createdAt;
  final DateTime updatedAt;

  Instructor({
    required this.id,
    required this.userId,
    required this.schoolId,
    this.bio,
    this.expertise,
    required this.subjects,
    required this.rating,
    required this.totalStudents,
    required this.totalCourses,
    required this.isActive,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Instructor.fromJson(Map<String, dynamic> json) {
    return Instructor(
      id: json['id'] as String,
      userId: json['user_id'] as String,
      schoolId: json['school_id'] as String,
      bio: json['bio'] as String?,
      expertise: json['expertise'] as String?,
      subjects: List<String>.from(json['subjects'] ?? []),
      rating: (json['rating'] as num?)?.toDouble() ?? 0.0,
      totalStudents: json['total_students'] as int? ?? 0,
      totalCourses: json['total_courses'] as int? ?? 0,
      isActive: json['is_active'] as bool? ?? true,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: DateTime.parse(json['updated_at'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'user_id': userId,
      'school_id': schoolId,
      'bio': bio,
      'expertise': expertise,
      'subjects': subjects,
      'rating': rating,
      'total_students': totalStudents,
      'total_courses': totalCourses,
      'is_active': isActive,
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
    };
  }
}

class CourseAnalyticsData {
  final int totalViews;
  final int totalEnrollments;
  final int completedStudents;
  final double completionRate;
  final double averageRating;
  final int totalRevenue;
  final List<ChartDataPoint> enrollmentTrend;
  final List<ChartDataPoint> completionTrend;
  final List<LessonAnalytics> lessonAnalytics;

  CourseAnalyticsData({
    required this.totalViews,
    required this.totalEnrollments,
    required this.completedStudents,
    required this.completionRate,
    required this.averageRating,
    required this.totalRevenue,
    required this.enrollmentTrend,
    required this.completionTrend,
    required this.lessonAnalytics,
  });

  factory CourseAnalyticsData.fromJson(Map<String, dynamic> json) {
    return CourseAnalyticsData(
      totalViews: json['total_views'] as int? ?? 0,
      totalEnrollments: json['total_enrollments'] as int? ?? 0,
      completedStudents: json['completed_students'] as int? ?? 0,
      completionRate: (json['completion_rate'] as num?)?.toDouble() ?? 0.0,
      averageRating: (json['average_rating'] as num?)?.toDouble() ?? 0.0,
      totalRevenue: json['total_revenue'] as int? ?? 0,
      enrollmentTrend: (json['enrollment_trend'] as List<dynamic>? ?? [])
          .map((e) => ChartDataPoint.fromJson(e))
          .toList(),
      completionTrend: (json['completion_trend'] as List<dynamic>? ?? [])
          .map((e) => ChartDataPoint.fromJson(e))
          .toList(),
      lessonAnalytics: (json['lesson_analytics'] as List<dynamic>? ?? [])
          .map((e) => LessonAnalytics.fromJson(e))
          .toList(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'total_views': totalViews,
      'total_enrollments': totalEnrollments,
      'completed_students': completedStudents,
      'completion_rate': completionRate,
      'average_rating': averageRating,
      'total_revenue': totalRevenue,
      'enrollment_trend': enrollmentTrend.map((e) => e.toJson()).toList(),
      'completion_trend': completionTrend.map((e) => e.toJson()).toList(),
      'lesson_analytics': lessonAnalytics.map((e) => e.toJson()).toList(),
    };
  }
}

class ChartDataPoint {
  final String label;
  final double value;
  final DateTime? date;

  ChartDataPoint({
    required this.label,
    required this.value,
    this.date,
  });

  factory ChartDataPoint.fromJson(Map<String, dynamic> json) {
    return ChartDataPoint(
      label: json['label'] as String,
      value: (json['value'] as num?)?.toDouble() ?? 0.0,
      date: json['date'] != null ? DateTime.parse(json['date'] as String) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'label': label,
      'value': value,
      'date': date?.toIso8601String(),
    };
  }
}

class LessonAnalytics {
  final String lessonId;
  final String title;
  final int views;
  final int completions;
  final double completionRate;
  final double averageWatchTime;

  LessonAnalytics({
    required this.lessonId,
    required this.title,
    required this.views,
    required this.completions,
    required this.completionRate,
    required this.averageWatchTime,
  });

  factory LessonAnalytics.fromJson(Map<String, dynamic> json) {
    return LessonAnalytics(
      lessonId: json['lesson_id'] as String,
      title: json['title'] as String,
      views: json['views'] as int? ?? 0,
      completions: json['completions'] as int? ?? 0,
      completionRate: (json['completion_rate'] as num?)?.toDouble() ?? 0.0,
      averageWatchTime: (json['average_watch_time'] as num?)?.toDouble() ?? 0.0,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'lesson_id': lessonId,
      'title': title,
      'views': views,
      'completions': completions,
      'completion_rate': completionRate,
      'average_watch_time': averageWatchTime,
    };
  }
}