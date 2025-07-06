/// Models for analytics-related data structures

class AnalyticsOverview {
  final int totalStudents;
  final int totalCourses;
  final int totalRevenue;
  final int totalEnrollments;
  final double averageRating;
  final double completionRate;
  final List<ChartData> revenueChart;
  final List<ChartData> enrollmentChart;
  final List<TopCourse> topCourses;
  final List<RecentActivity> recentActivities;
  
  // Additional fields for stats overview
  final int totalActiveStudents;
  final double studentGrowthRate;
  final double averageCompletionRate;
  final double completionRateChange;
  final double ratingChange;
  final double revenueGrowthRate;

  AnalyticsOverview({
    required this.totalStudents,
    required this.totalCourses,
    required this.totalRevenue,
    required this.totalEnrollments,
    required this.averageRating,
    required this.completionRate,
    required this.revenueChart,
    required this.enrollmentChart,
    required this.topCourses,
    required this.recentActivities,
    required this.totalActiveStudents,
    required this.studentGrowthRate,
    required this.averageCompletionRate,
    required this.completionRateChange,
    required this.ratingChange,
    required this.revenueGrowthRate,
  });

  factory AnalyticsOverview.fromJson(Map<String, dynamic> json) {
    return AnalyticsOverview(
      totalStudents: json['total_students'] as int? ?? 0,
      totalCourses: json['total_courses'] as int? ?? 0,
      totalRevenue: json['total_revenue'] as int? ?? 0,
      totalEnrollments: json['total_enrollments'] as int? ?? 0,
      averageRating: (json['average_rating'] as num?)?.toDouble() ?? 0.0,
      completionRate: (json['completion_rate'] as num?)?.toDouble() ?? 0.0,
      revenueChart: (json['revenue_chart'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
      enrollmentChart: (json['enrollment_chart'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
      topCourses: (json['top_courses'] as List<dynamic>? ?? [])
          .map((e) => TopCourse.fromJson(e))
          .toList(),
      recentActivities: (json['recent_activities'] as List<dynamic>? ?? [])
          .map((e) => RecentActivity.fromJson(e))
          .toList(),
      totalActiveStudents: json['total_active_students'] as int? ?? 0,
      studentGrowthRate: (json['student_growth_rate'] as num?)?.toDouble() ?? 0.0,
      averageCompletionRate: (json['average_completion_rate'] as num?)?.toDouble() ?? 0.0,
      completionRateChange: (json['completion_rate_change'] as num?)?.toDouble() ?? 0.0,
      ratingChange: (json['rating_change'] as num?)?.toDouble() ?? 0.0,
      revenueGrowthRate: (json['revenue_growth_rate'] as num?)?.toDouble() ?? 0.0,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'total_students': totalStudents,
      'total_courses': totalCourses,
      'total_revenue': totalRevenue,
      'total_enrollments': totalEnrollments,
      'average_rating': averageRating,
      'completion_rate': completionRate,
      'revenue_chart': revenueChart.map((e) => e.toJson()).toList(),
      'enrollment_chart': enrollmentChart.map((e) => e.toJson()).toList(),
      'top_courses': topCourses.map((e) => e.toJson()).toList(),
      'recent_activities': recentActivities.map((e) => e.toJson()).toList(),
      'total_active_students': totalActiveStudents,
      'student_growth_rate': studentGrowthRate,
      'average_completion_rate': averageCompletionRate,
      'completion_rate_change': completionRateChange,
      'rating_change': ratingChange,
      'revenue_growth_rate': revenueGrowthRate,
    };
  }
}

class StudentAnalytics {
  final int totalStudents;
  final int activeStudents;
  final int newStudents;
  final double retentionRate;
  final List<ChartData> enrollmentTrend;
  final List<ChartData> activityTrend;
  final List<StudentPerformance> topPerformers;
  final Map<String, int> geographicDistribution;
  final Map<String, int> deviceAnalytics;

  StudentAnalytics({
    required this.totalStudents,
    required this.activeStudents,
    required this.newStudents,
    required this.retentionRate,
    required this.enrollmentTrend,
    required this.activityTrend,
    required this.topPerformers,
    required this.geographicDistribution,
    required this.deviceAnalytics,
  });

  factory StudentAnalytics.fromJson(Map<String, dynamic> json) {
    return StudentAnalytics(
      totalStudents: json['total_students'] as int? ?? 0,
      activeStudents: json['active_students'] as int? ?? 0,
      newStudents: json['new_students'] as int? ?? 0,
      retentionRate: (json['retention_rate'] as num?)?.toDouble() ?? 0.0,
      enrollmentTrend: (json['enrollment_trend'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
      activityTrend: (json['activity_trend'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
      topPerformers: (json['top_performers'] as List<dynamic>? ?? [])
          .map((e) => StudentPerformance.fromJson(e))
          .toList(),
      geographicDistribution: Map<String, int>.from(json['geographic_distribution'] ?? {}),
      deviceAnalytics: Map<String, int>.from(json['device_analytics'] ?? {}),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'total_students': totalStudents,
      'active_students': activeStudents,
      'new_students': newStudents,
      'retention_rate': retentionRate,
      'enrollment_trend': enrollmentTrend.map((e) => e.toJson()).toList(),
      'activity_trend': activityTrend.map((e) => e.toJson()).toList(),
      'top_performers': topPerformers.map((e) => e.toJson()).toList(),
      'geographic_distribution': geographicDistribution,
      'device_analytics': deviceAnalytics,
    };
  }
}

class CourseAnalytics {
  final int totalCourses;
  final int publishedCourses;
  final int draftCourses;
  final double averageRating;
  final double averageCompletionRate;
  final List<CoursePerformance> topCourses;
  final List<CoursePerformance> lowPerformingCourses;
  final List<ChartData> enrollmentsByCategory;
  final List<ChartData> completionRatesTrend;

  CourseAnalytics({
    required this.totalCourses,
    required this.publishedCourses,
    required this.draftCourses,
    required this.averageRating,
    required this.averageCompletionRate,
    required this.topCourses,
    required this.lowPerformingCourses,
    required this.enrollmentsByCategory,
    required this.completionRatesTrend,
  });

  factory CourseAnalytics.fromJson(Map<String, dynamic> json) {
    return CourseAnalytics(
      totalCourses: json['total_courses'] as int? ?? 0,
      publishedCourses: json['published_courses'] as int? ?? 0,
      draftCourses: json['draft_courses'] as int? ?? 0,
      averageRating: (json['average_rating'] as num?)?.toDouble() ?? 0.0,
      averageCompletionRate: (json['average_completion_rate'] as num?)?.toDouble() ?? 0.0,
      topCourses: (json['top_courses'] as List<dynamic>? ?? [])
          .map((e) => CoursePerformance.fromJson(e))
          .toList(),
      lowPerformingCourses: (json['low_performing_courses'] as List<dynamic>? ?? [])
          .map((e) => CoursePerformance.fromJson(e))
          .toList(),
      enrollmentsByCategory: (json['enrollments_by_category'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
      completionRatesTrend: (json['completion_rates_trend'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'total_courses': totalCourses,
      'published_courses': publishedCourses,
      'draft_courses': draftCourses,
      'average_rating': averageRating,
      'average_completion_rate': averageCompletionRate,
      'top_courses': topCourses.map((e) => e.toJson()).toList(),
      'low_performing_courses': lowPerformingCourses.map((e) => e.toJson()).toList(),
      'enrollments_by_category': enrollmentsByCategory.map((e) => e.toJson()).toList(),
      'completion_rates_trend': completionRatesTrend.map((e) => e.toJson()).toList(),
    };
  }
}

class RevenueAnalytics {
  final int totalRevenue;
  final int monthlyRevenue;
  final int yearlyRevenue;
  final double growthRate;
  final List<ChartData> revenueByMonth;
  final List<ChartData> revenueByCategory;
  final List<TopCourse> topRevenueGenerators;
  final Map<String, int> paymentMethods;

  RevenueAnalytics({
    required this.totalRevenue,
    required this.monthlyRevenue,
    required this.yearlyRevenue,
    required this.growthRate,
    required this.revenueByMonth,
    required this.revenueByCategory,
    required this.topRevenueGenerators,
    required this.paymentMethods,
  });

  factory RevenueAnalytics.fromJson(Map<String, dynamic> json) {
    return RevenueAnalytics(
      totalRevenue: json['total_revenue'] as int? ?? 0,
      monthlyRevenue: json['monthly_revenue'] as int? ?? 0,
      yearlyRevenue: json['yearly_revenue'] as int? ?? 0,
      growthRate: (json['growth_rate'] as num?)?.toDouble() ?? 0.0,
      revenueByMonth: (json['revenue_by_month'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
      revenueByCategory: (json['revenue_by_category'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
      topRevenueGenerators: (json['top_revenue_generators'] as List<dynamic>? ?? [])
          .map((e) => TopCourse.fromJson(e))
          .toList(),
      paymentMethods: Map<String, int>.from(json['payment_methods'] ?? {}),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'total_revenue': totalRevenue,
      'monthly_revenue': monthlyRevenue,
      'yearly_revenue': yearlyRevenue,
      'growth_rate': growthRate,
      'revenue_by_month': revenueByMonth.map((e) => e.toJson()).toList(),
      'revenue_by_category': revenueByCategory.map((e) => e.toJson()).toList(),
      'top_revenue_generators': topRevenueGenerators.map((e) => e.toJson()).toList(),
      'payment_methods': paymentMethods,
    };
  }
}

class EngagementAnalytics {
  final double averageSessionDuration;
  final int totalPageViews;
  final double bounceRate;
  final List<ChartData> dailyActiveUsers;
  final List<ChartData> sessionDurationTrend;
  final List<PopularContent> popularContent;
  final Map<String, double> engagementByDevice;

  EngagementAnalytics({
    required this.averageSessionDuration,
    required this.totalPageViews,
    required this.bounceRate,
    required this.dailyActiveUsers,
    required this.sessionDurationTrend,
    required this.popularContent,
    required this.engagementByDevice,
  });

  factory EngagementAnalytics.fromJson(Map<String, dynamic> json) {
    return EngagementAnalytics(
      averageSessionDuration: (json['average_session_duration'] as num?)?.toDouble() ?? 0.0,
      totalPageViews: json['total_page_views'] as int? ?? 0,
      bounceRate: (json['bounce_rate'] as num?)?.toDouble() ?? 0.0,
      dailyActiveUsers: (json['daily_active_users'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
      sessionDurationTrend: (json['session_duration_trend'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
      popularContent: (json['popular_content'] as List<dynamic>? ?? [])
          .map((e) => PopularContent.fromJson(e))
          .toList(),
      engagementByDevice: Map<String, double>.from(json['engagement_by_device'] ?? {}),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'average_session_duration': averageSessionDuration,
      'total_page_views': totalPageViews,
      'bounce_rate': bounceRate,
      'daily_active_users': dailyActiveUsers.map((e) => e.toJson()).toList(),
      'session_duration_trend': sessionDurationTrend.map((e) => e.toJson()).toList(),
      'popular_content': popularContent.map((e) => e.toJson()).toList(),
      'engagement_by_device': engagementByDevice,
    };
  }
}

class ChartData {
  final String label;
  final double value;
  final DateTime? date;
  final String? category;
  final Map<String, dynamic>? metadata;

  ChartData({
    required this.label,
    required this.value,
    this.date,
    this.category,
    this.metadata,
  });

  factory ChartData.fromJson(Map<String, dynamic> json) {
    return ChartData(
      label: json['label'] as String,
      value: (json['value'] as num?)?.toDouble() ?? 0.0,
      date: json['date'] != null ? DateTime.parse(json['date'] as String) : null,
      category: json['category'] as String?,
      metadata: json['metadata'] as Map<String, dynamic>?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'label': label,
      'value': value,
      'date': date?.toIso8601String(),
      'category': category,
      'metadata': metadata,
    };
  }
}

class TopCourse {
  final String id;
  final String title;
  final int enrollments;
  final double rating;
  final int revenue;
  final double completionRate;
  final String? thumbnailUrl;

  TopCourse({
    required this.id,
    required this.title,
    required this.enrollments,
    required this.rating,
    required this.revenue,
    required this.completionRate,
    this.thumbnailUrl,
  });

  factory TopCourse.fromJson(Map<String, dynamic> json) {
    return TopCourse(
      id: json['id'] as String,
      title: json['title'] as String,
      enrollments: json['enrollments'] as int? ?? 0,
      rating: (json['rating'] as num?)?.toDouble() ?? 0.0,
      revenue: json['revenue'] as int? ?? 0,
      completionRate: (json['completion_rate'] as num?)?.toDouble() ?? 0.0,
      thumbnailUrl: json['thumbnail_url'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'enrollments': enrollments,
      'rating': rating,
      'revenue': revenue,
      'completion_rate': completionRate,
      'thumbnail_url': thumbnailUrl,
    };
  }
}

class StudentPerformance {
  final String id;
  final String name;
  final String email;
  final double averageScore;
  final int completedCourses;
  final int totalTimeSpent;
  final String? avatar;

  StudentPerformance({
    required this.id,
    required this.name,
    required this.email,
    required this.averageScore,
    required this.completedCourses,
    required this.totalTimeSpent,
    this.avatar,
  });

  factory StudentPerformance.fromJson(Map<String, dynamic> json) {
    return StudentPerformance(
      id: json['id'] as String,
      name: json['name'] as String,
      email: json['email'] as String,
      averageScore: (json['average_score'] as num?)?.toDouble() ?? 0.0,
      completedCourses: json['completed_courses'] as int? ?? 0,
      totalTimeSpent: json['total_time_spent'] as int? ?? 0,
      avatar: json['avatar'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'email': email,
      'average_score': averageScore,
      'completed_courses': completedCourses,
      'total_time_spent': totalTimeSpent,
      'avatar': avatar,
    };
  }
}

class CoursePerformance {
  final String id;
  final String title;
  final int enrollments;
  final double completionRate;
  final double rating;
  final int revenue;
  final String? thumbnailUrl;

  CoursePerformance({
    required this.id,
    required this.title,
    required this.enrollments,
    required this.completionRate,
    required this.rating,
    required this.revenue,
    this.thumbnailUrl,
  });

  factory CoursePerformance.fromJson(Map<String, dynamic> json) {
    return CoursePerformance(
      id: json['id'] as String,
      title: json['title'] as String,
      enrollments: json['enrollments'] as int? ?? 0,
      completionRate: (json['completion_rate'] as num?)?.toDouble() ?? 0.0,
      rating: (json['rating'] as num?)?.toDouble() ?? 0.0,
      revenue: json['revenue'] as int? ?? 0,
      thumbnailUrl: json['thumbnail_url'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'enrollments': enrollments,
      'completion_rate': completionRate,
      'rating': rating,
      'revenue': revenue,
      'thumbnail_url': thumbnailUrl,
    };
  }
}

class PopularContent {
  final String id;
  final String title;
  final String type; // lesson, course, quiz, etc.
  final int views;
  final double engagementRate;
  final int timeSpent;

  PopularContent({
    required this.id,
    required this.title,
    required this.type,
    required this.views,
    required this.engagementRate,
    required this.timeSpent,
  });

  factory PopularContent.fromJson(Map<String, dynamic> json) {
    return PopularContent(
      id: json['id'] as String,
      title: json['title'] as String,
      type: json['type'] as String,
      views: json['views'] as int? ?? 0,
      engagementRate: (json['engagement_rate'] as num?)?.toDouble() ?? 0.0,
      timeSpent: json['time_spent'] as int? ?? 0,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'type': type,
      'views': views,
      'engagement_rate': engagementRate,
      'time_spent': timeSpent,
    };
  }
}

class RecentActivity {
  final String id;
  final String type;
  final String description;
  final String? userId;
  final String? userName;
  final DateTime timestamp;
  final Map<String, dynamic>? metadata;

  RecentActivity({
    required this.id,
    required this.type,
    required this.description,
    this.userId,
    this.userName,
    required this.timestamp,
    this.metadata,
  });

  factory RecentActivity.fromJson(Map<String, dynamic> json) {
    return RecentActivity(
      id: json['id'] as String,
      type: json['type'] as String,
      description: json['description'] as String,
      userId: json['user_id'] as String?,
      userName: json['user_name'] as String?,
      timestamp: DateTime.parse(json['timestamp'] as String),
      metadata: json['metadata'] as Map<String, dynamic>?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'type': type,
      'description': description,
      'user_id': userId,
      'user_name': userName,
      'timestamp': timestamp.toIso8601String(),
      'metadata': metadata,
    };
  }
}

class LearningProgress {
  final String studentId;
  final String courseId;
  final double progressPercentage;
  final int lessonsCompleted;
  final int totalLessons;
  final int timeSpent;
  final DateTime lastAccessed;
  final List<LessonProgressData> lessonProgress;

  LearningProgress({
    required this.studentId,
    required this.courseId,
    required this.progressPercentage,
    required this.lessonsCompleted,
    required this.totalLessons,
    required this.timeSpent,
    required this.lastAccessed,
    required this.lessonProgress,
  });

  factory LearningProgress.fromJson(Map<String, dynamic> json) {
    return LearningProgress(
      studentId: json['student_id'] as String,
      courseId: json['course_id'] as String,
      progressPercentage: (json['progress_percentage'] as num?)?.toDouble() ?? 0.0,
      lessonsCompleted: json['lessons_completed'] as int? ?? 0,
      totalLessons: json['total_lessons'] as int? ?? 0,
      timeSpent: json['time_spent'] as int? ?? 0,
      lastAccessed: DateTime.parse(json['last_accessed'] as String),
      lessonProgress: (json['lesson_progress'] as List<dynamic>? ?? [])
          .map((e) => LessonProgressData.fromJson(e))
          .toList(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'student_id': studentId,
      'course_id': courseId,
      'progress_percentage': progressPercentage,
      'lessons_completed': lessonsCompleted,
      'total_lessons': totalLessons,
      'time_spent': timeSpent,
      'last_accessed': lastAccessed.toIso8601String(),
      'lesson_progress': lessonProgress.map((e) => e.toJson()).toList(),
    };
  }
}

class LessonProgressData {
  final String lessonId;
  final String title;
  final bool isCompleted;
  final double watchPercentage;
  final int timeSpent;
  final DateTime? completedAt;

  LessonProgressData({
    required this.lessonId,
    required this.title,
    required this.isCompleted,
    required this.watchPercentage,
    required this.timeSpent,
    this.completedAt,
  });

  factory LessonProgressData.fromJson(Map<String, dynamic> json) {
    return LessonProgressData(
      lessonId: json['lesson_id'] as String,
      title: json['title'] as String,
      isCompleted: json['is_completed'] as bool? ?? false,
      watchPercentage: (json['watch_percentage'] as num?)?.toDouble() ?? 0.0,
      timeSpent: json['time_spent'] as int? ?? 0,
      completedAt: json['completed_at'] != null 
          ? DateTime.parse(json['completed_at'] as String) 
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'lesson_id': lessonId,
      'title': title,
      'is_completed': isCompleted,
      'watch_percentage': watchPercentage,
      'time_spent': timeSpent,
      'completed_at': completedAt?.toIso8601String(),
    };
  }
}

class CompletionRates {
  final double overallCompletionRate;
  final List<ChartData> completionByCategory;
  final List<ChartData> completionByLevel;
  final List<ChartData> completionTrend;
  final Map<String, double> completionByTimeframe;

  CompletionRates({
    required this.overallCompletionRate,
    required this.completionByCategory,
    required this.completionByLevel,
    required this.completionTrend,
    required this.completionByTimeframe,
  });

  factory CompletionRates.fromJson(Map<String, dynamic> json) {
    return CompletionRates(
      overallCompletionRate: (json['overall_completion_rate'] as num?)?.toDouble() ?? 0.0,
      completionByCategory: (json['completion_by_category'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
      completionByLevel: (json['completion_by_level'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
      completionTrend: (json['completion_trend'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
      completionByTimeframe: Map<String, double>.from(json['completion_by_timeframe'] ?? {}),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'overall_completion_rate': overallCompletionRate,
      'completion_by_category': completionByCategory.map((e) => e.toJson()).toList(),
      'completion_by_level': completionByLevel.map((e) => e.toJson()).toList(),
      'completion_trend': completionTrend.map((e) => e.toJson()).toList(),
      'completion_by_timeframe': completionByTimeframe,
    };
  }
}

class ActivityHeatmap {
  final Map<String, Map<String, int>> heatmapData; // date -> hour -> activity_count
  final List<ChartData> dailyActivity;
  final List<ChartData> hourlyActivity;
  final Map<String, int> activityByDayOfWeek;

  ActivityHeatmap({
    required this.heatmapData,
    required this.dailyActivity,
    required this.hourlyActivity,
    required this.activityByDayOfWeek,
  });

  factory ActivityHeatmap.fromJson(Map<String, dynamic> json) {
    return ActivityHeatmap(
      heatmapData: (json['heatmap_data'] as Map<String, dynamic>? ?? {})
          .map((key, value) => MapEntry(
              key, Map<String, int>.from(value as Map<String, dynamic>))),
      dailyActivity: (json['daily_activity'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
      hourlyActivity: (json['hourly_activity'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
      activityByDayOfWeek: Map<String, int>.from(json['activity_by_day_of_week'] ?? {}),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'heatmap_data': heatmapData,
      'daily_activity': dailyActivity.map((e) => e.toJson()).toList(),
      'hourly_activity': hourlyActivity.map((e) => e.toJson()).toList(),
      'activity_by_day_of_week': activityByDayOfWeek,
    };
  }
}

class GeographicDistribution {
  final Map<String, int> countryDistribution;
  final Map<String, int> cityDistribution;
  final List<ChartData> topCountries;
  final List<ChartData> topCities;

  GeographicDistribution({
    required this.countryDistribution,
    required this.cityDistribution,
    required this.topCountries,
    required this.topCities,
  });

  factory GeographicDistribution.fromJson(Map<String, dynamic> json) {
    return GeographicDistribution(
      countryDistribution: Map<String, int>.from(json['country_distribution'] ?? {}),
      cityDistribution: Map<String, int>.from(json['city_distribution'] ?? {}),
      topCountries: (json['top_countries'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
      topCities: (json['top_cities'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'country_distribution': countryDistribution,
      'city_distribution': cityDistribution,
      'top_countries': topCountries.map((e) => e.toJson()).toList(),
      'top_cities': topCities.map((e) => e.toJson()).toList(),
    };
  }
}

class DeviceAnalytics {
  final Map<String, int> deviceTypes;
  final Map<String, int> operatingSystems;
  final Map<String, int> browsers;
  final Map<String, double> averageSessionByDevice;

  DeviceAnalytics({
    required this.deviceTypes,
    required this.operatingSystems,
    required this.browsers,
    required this.averageSessionByDevice,
  });

  factory DeviceAnalytics.fromJson(Map<String, dynamic> json) {
    return DeviceAnalytics(
      deviceTypes: Map<String, int>.from(json['device_types'] ?? {}),
      operatingSystems: Map<String, int>.from(json['operating_systems'] ?? {}),
      browsers: Map<String, int>.from(json['browsers'] ?? {}),
      averageSessionByDevice: Map<String, double>.from(json['average_session_by_device'] ?? {}),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'device_types': deviceTypes,
      'operating_systems': operatingSystems,
      'browsers': browsers,
      'average_session_by_device': averageSessionByDevice,
    };
  }
}

class RealTimeAnalytics {
  final int activeUsers;
  final int currentSessions;
  final List<RecentActivity> recentActivities;
  final Map<String, int> activeUsersByPage;
  final List<ChartData> realTimeMetrics;

  RealTimeAnalytics({
    required this.activeUsers,
    required this.currentSessions,
    required this.recentActivities,
    required this.activeUsersByPage,
    required this.realTimeMetrics,
  });

  factory RealTimeAnalytics.fromJson(Map<String, dynamic> json) {
    return RealTimeAnalytics(
      activeUsers: json['active_users'] as int? ?? 0,
      currentSessions: json['current_sessions'] as int? ?? 0,
      recentActivities: (json['recent_activities'] as List<dynamic>? ?? [])
          .map((e) => RecentActivity.fromJson(e))
          .toList(),
      activeUsersByPage: Map<String, int>.from(json['active_users_by_page'] ?? {}),
      realTimeMetrics: (json['real_time_metrics'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'active_users': activeUsers,
      'current_sessions': currentSessions,
      'recent_activities': recentActivities.map((e) => e.toJson()).toList(),
      'active_users_by_page': activeUsersByPage,
      'real_time_metrics': realTimeMetrics.map((e) => e.toJson()).toList(),
    };
  }
}

class CustomReport {
  final String id;
  final String name;
  final String description;
  final Map<String, dynamic> filters;
  final List<String> metrics;
  final List<ChartData> data;
  final DateTime generatedAt;
  final String? exportUrl;

  CustomReport({
    required this.id,
    required this.name,
    required this.description,
    required this.filters,
    required this.metrics,
    required this.data,
    required this.generatedAt,
    this.exportUrl,
  });

  factory CustomReport.fromJson(Map<String, dynamic> json) {
    return CustomReport(
      id: json['id'] as String,
      name: json['name'] as String,
      description: json['description'] as String,
      filters: Map<String, dynamic>.from(json['filters'] ?? {}),
      metrics: List<String>.from(json['metrics'] ?? []),
      data: (json['data'] as List<dynamic>? ?? [])
          .map((e) => ChartData.fromJson(e))
          .toList(),
      generatedAt: DateTime.parse(json['generated_at'] as String),
      exportUrl: json['export_url'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'filters': filters,
      'metrics': metrics,
      'data': data.map((e) => e.toJson()).toList(),
      'generated_at': generatedAt.toIso8601String(),
      'export_url': exportUrl,
    };
  }
}