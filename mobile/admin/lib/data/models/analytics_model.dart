import 'package:json_annotation/json_annotation.dart';

part 'analytics_model.g.dart';

@JsonSerializable()
class AnalyticsDashboardModel {
  final UserEngagementMetrics userEngagement;
  final RevenueMetrics revenue;
  final CourseMetrics courseMetrics;
  final List<KpiMetric> kpiMetrics;
  final DateTime lastUpdated;

  AnalyticsDashboardModel({
    required this.userEngagement,
    required this.revenue,
    required this.courseMetrics,
    required this.kpiMetrics,
    required this.lastUpdated,
  });

  factory AnalyticsDashboardModel.fromJson(Map<String, dynamic> json) =>
      _$AnalyticsDashboardModelFromJson(json);

  Map<String, dynamic> toJson() => _$AnalyticsDashboardModelToJson(this);
}

@JsonSerializable()
class UserEngagementMetrics {
  final int totalActiveUsers;
  final int newUsersToday;
  final int newUsersThisWeek;
  final int newUsersThisMonth;
  final double retentionRate; // percentage
  final double churnRate; // percentage
  final int averageDailyActiveUsers;
  final List<TimeSeriesData> dailyActiveUsersHistory;
  final List<TimeSeriesData> newUsersHistory;
  final Map<String, double> usersByPlatform; // platform -> percentage
  final Map<String, double> usersByCountry; // country -> percentage

  UserEngagementMetrics({
    required this.totalActiveUsers,
    required this.newUsersToday,
    required this.newUsersThisWeek,
    required this.newUsersThisMonth,
    required this.retentionRate,
    required this.churnRate,
    required this.averageDailyActiveUsers,
    required this.dailyActiveUsersHistory,
    required this.newUsersHistory,
    required this.usersByPlatform,
    required this.usersByCountry,
  });

  factory UserEngagementMetrics.fromJson(Map<String, dynamic> json) =>
      _$UserEngagementMetricsFromJson(json);

  Map<String, dynamic> toJson() => _$UserEngagementMetricsToJson(this);
}

@JsonSerializable()
class RevenueMetrics {
  final double totalRevenue;
  final double revenueToday;
  final double revenueThisWeek;
  final double revenueThisMonth;
  final double revenueGrowthRate; // percentage
  final double averageOrderValue;
  final List<TimeSeriesData> revenueHistory;
  final List<TimeSeriesData> ordersHistory;
  final Map<String, double> revenueByProduct; // product -> amount
  final Map<String, double> revenueByCountry; // country -> amount

  RevenueMetrics({
    required this.totalRevenue,
    required this.revenueToday,
    required this.revenueThisWeek,
    required this.revenueThisMonth,
    required this.revenueGrowthRate,
    required this.averageOrderValue,
    required this.revenueHistory,
    required this.ordersHistory,
    required this.revenueByProduct,
    required this.revenueByCountry,
  });

  factory RevenueMetrics.fromJson(Map<String, dynamic> json) =>
      _$RevenueMetricsFromJson(json);

  Map<String, dynamic> toJson() => _$RevenueMetricsToJson(this);
}

@JsonSerializable()
class CourseMetrics {
  final int totalCourses;
  final int activeCourses;
  final double averageCompletionRate; // percentage
  final double averageRating;
  final int totalEnrollments;
  final int enrollmentsToday;
  final int enrollmentsThisWeek;
  final int enrollmentsThisMonth;
  final List<TimeSeriesData> enrollmentsHistory;
  final List<CoursePerformance> topPerformingCourses;
  final List<CoursePerformance> lowPerformingCourses;

  CourseMetrics({
    required this.totalCourses,
    required this.activeCourses,
    required this.averageCompletionRate,
    required this.averageRating,
    required this.totalEnrollments,
    required this.enrollmentsToday,
    required this.enrollmentsThisWeek,
    required this.enrollmentsThisMonth,
    required this.enrollmentsHistory,
    required this.topPerformingCourses,
    required this.lowPerformingCourses,
  });

  factory CourseMetrics.fromJson(Map<String, dynamic> json) =>
      _$CourseMetricsFromJson(json);

  Map<String, dynamic> toJson() => _$CourseMetricsToJson(this);
}

@JsonSerializable()
class CoursePerformance {
  final String id;
  final String title;
  final String schoolId;
  final String schoolName;
  final int enrollments;
  final double completionRate; // percentage
  final double rating;
  final double revenue;

  CoursePerformance({
    required this.id,
    required this.title,
    required this.schoolId,
    required this.schoolName,
    required this.enrollments,
    required this.completionRate,
    required this.rating,
    required this.revenue,
  });

  factory CoursePerformance.fromJson(Map<String, dynamic> json) =>
      _$CoursePerformanceFromJson(json);

  Map<String, dynamic> toJson() => _$CoursePerformanceToJson(this);
}

@JsonSerializable()
class KpiMetric {
  final String name;
  final String category; // 'user', 'revenue', 'course', 'custom'
  final double currentValue;
  final double previousValue;
  final double changePercentage;
  final String unit; // '$', '%', '#', ''
  final List<TimeSeriesData> history;

  KpiMetric({
    required this.name,
    required this.category,
    required this.currentValue,
    required this.previousValue,
    required this.changePercentage,
    required this.unit,
    required this.history,
  });

  factory KpiMetric.fromJson(Map<String, dynamic> json) =>
      _$KpiMetricFromJson(json);

  Map<String, dynamic> toJson() => _$KpiMetricToJson(this);
}

@JsonSerializable()
class TimeSeriesData {
  final DateTime timestamp;
  final double value;

  TimeSeriesData({
    required this.timestamp,
    required this.value,
  });

  factory TimeSeriesData.fromJson(Map<String, dynamic> json) =>
      _$TimeSeriesDataFromJson(json);

  Map<String, dynamic> toJson() => _$TimeSeriesDataToJson(this);
}

@JsonSerializable()
class AnalyticsResponse {
  final AnalyticsDashboardModel data;
  final bool success;
  final String? message;

  AnalyticsResponse({
    required this.data,
    required this.success,
    this.message,
  });

  factory AnalyticsResponse.fromJson(Map<String, dynamic> json) =>
      _$AnalyticsResponseFromJson(json);

  Map<String, dynamic> toJson() => _$AnalyticsResponseToJson(this);
}

@JsonSerializable()
class AnalyticsFilterOptions {
  final String timeRange; // 'day', 'week', 'month', 'quarter', 'year', 'custom'
  final DateTime? startDate; // for custom time range
  final DateTime? endDate; // for custom time range
  final List<String>? schoolIds; // filter by specific schools
  final List<String>? courseIds; // filter by specific courses
  final String? country; // filter by country

  AnalyticsFilterOptions({
    required this.timeRange,
    this.startDate,
    this.endDate,
    this.schoolIds,
    this.courseIds,
    this.country,
  });

  factory AnalyticsFilterOptions.fromJson(Map<String, dynamic> json) =>
      _$AnalyticsFilterOptionsFromJson(json);

  Map<String, dynamic> toJson() => _$AnalyticsFilterOptionsToJson(this);
}