// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'analytics_model.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

AnalyticsDashboardModel _$AnalyticsDashboardModelFromJson(
        Map<String, dynamic> json) =>
    AnalyticsDashboardModel(
      userEngagement: UserEngagementMetrics.fromJson(
          json['userEngagement'] as Map<String, dynamic>),
      revenue: RevenueMetrics.fromJson(json['revenue'] as Map<String, dynamic>),
      courseMetrics:
          CourseMetrics.fromJson(json['courseMetrics'] as Map<String, dynamic>),
      kpiMetrics: (json['kpiMetrics'] as List<dynamic>)
          .map((e) => KpiMetric.fromJson(e as Map<String, dynamic>))
          .toList(),
      lastUpdated: DateTime.parse(json['lastUpdated'] as String),
    );

Map<String, dynamic> _$AnalyticsDashboardModelToJson(
        AnalyticsDashboardModel instance) =>
    <String, dynamic>{
      'userEngagement': instance.userEngagement,
      'revenue': instance.revenue,
      'courseMetrics': instance.courseMetrics,
      'kpiMetrics': instance.kpiMetrics,
      'lastUpdated': instance.lastUpdated.toIso8601String(),
    };

UserEngagementMetrics _$UserEngagementMetricsFromJson(
        Map<String, dynamic> json) =>
    UserEngagementMetrics(
      totalActiveUsers: (json['totalActiveUsers'] as num).toInt(),
      newUsersToday: (json['newUsersToday'] as num).toInt(),
      newUsersThisWeek: (json['newUsersThisWeek'] as num).toInt(),
      newUsersThisMonth: (json['newUsersThisMonth'] as num).toInt(),
      retentionRate: (json['retentionRate'] as num).toDouble(),
      churnRate: (json['churnRate'] as num).toDouble(),
      averageDailyActiveUsers: (json['averageDailyActiveUsers'] as num).toInt(),
      dailyActiveUsersHistory:
          (json['dailyActiveUsersHistory'] as List<dynamic>)
              .map((e) => TimeSeriesData.fromJson(e as Map<String, dynamic>))
              .toList(),
      newUsersHistory: (json['newUsersHistory'] as List<dynamic>)
          .map((e) => TimeSeriesData.fromJson(e as Map<String, dynamic>))
          .toList(),
      usersByPlatform: (json['usersByPlatform'] as Map<String, dynamic>).map(
        (k, e) => MapEntry(k, (e as num).toDouble()),
      ),
      usersByCountry: (json['usersByCountry'] as Map<String, dynamic>).map(
        (k, e) => MapEntry(k, (e as num).toDouble()),
      ),
    );

Map<String, dynamic> _$UserEngagementMetricsToJson(
        UserEngagementMetrics instance) =>
    <String, dynamic>{
      'totalActiveUsers': instance.totalActiveUsers,
      'newUsersToday': instance.newUsersToday,
      'newUsersThisWeek': instance.newUsersThisWeek,
      'newUsersThisMonth': instance.newUsersThisMonth,
      'retentionRate': instance.retentionRate,
      'churnRate': instance.churnRate,
      'averageDailyActiveUsers': instance.averageDailyActiveUsers,
      'dailyActiveUsersHistory': instance.dailyActiveUsersHistory,
      'newUsersHistory': instance.newUsersHistory,
      'usersByPlatform': instance.usersByPlatform,
      'usersByCountry': instance.usersByCountry,
    };

RevenueMetrics _$RevenueMetricsFromJson(Map<String, dynamic> json) =>
    RevenueMetrics(
      totalRevenue: (json['totalRevenue'] as num).toDouble(),
      revenueToday: (json['revenueToday'] as num).toDouble(),
      revenueThisWeek: (json['revenueThisWeek'] as num).toDouble(),
      revenueThisMonth: (json['revenueThisMonth'] as num).toDouble(),
      revenueGrowthRate: (json['revenueGrowthRate'] as num).toDouble(),
      averageOrderValue: (json['averageOrderValue'] as num).toDouble(),
      revenueHistory: (json['revenueHistory'] as List<dynamic>)
          .map((e) => TimeSeriesData.fromJson(e as Map<String, dynamic>))
          .toList(),
      ordersHistory: (json['ordersHistory'] as List<dynamic>)
          .map((e) => TimeSeriesData.fromJson(e as Map<String, dynamic>))
          .toList(),
      revenueByProduct: (json['revenueByProduct'] as Map<String, dynamic>).map(
        (k, e) => MapEntry(k, (e as num).toDouble()),
      ),
      revenueByCountry: (json['revenueByCountry'] as Map<String, dynamic>).map(
        (k, e) => MapEntry(k, (e as num).toDouble()),
      ),
    );

Map<String, dynamic> _$RevenueMetricsToJson(RevenueMetrics instance) =>
    <String, dynamic>{
      'totalRevenue': instance.totalRevenue,
      'revenueToday': instance.revenueToday,
      'revenueThisWeek': instance.revenueThisWeek,
      'revenueThisMonth': instance.revenueThisMonth,
      'revenueGrowthRate': instance.revenueGrowthRate,
      'averageOrderValue': instance.averageOrderValue,
      'revenueHistory': instance.revenueHistory,
      'ordersHistory': instance.ordersHistory,
      'revenueByProduct': instance.revenueByProduct,
      'revenueByCountry': instance.revenueByCountry,
    };

CourseMetrics _$CourseMetricsFromJson(Map<String, dynamic> json) =>
    CourseMetrics(
      totalCourses: (json['totalCourses'] as num).toInt(),
      activeCourses: (json['activeCourses'] as num).toInt(),
      averageCompletionRate: (json['averageCompletionRate'] as num).toDouble(),
      averageRating: (json['averageRating'] as num).toDouble(),
      totalEnrollments: (json['totalEnrollments'] as num).toInt(),
      enrollmentsToday: (json['enrollmentsToday'] as num).toInt(),
      enrollmentsThisWeek: (json['enrollmentsThisWeek'] as num).toInt(),
      enrollmentsThisMonth: (json['enrollmentsThisMonth'] as num).toInt(),
      enrollmentsHistory: (json['enrollmentsHistory'] as List<dynamic>)
          .map((e) => TimeSeriesData.fromJson(e as Map<String, dynamic>))
          .toList(),
      topPerformingCourses: (json['topPerformingCourses'] as List<dynamic>)
          .map((e) => CoursePerformance.fromJson(e as Map<String, dynamic>))
          .toList(),
      lowPerformingCourses: (json['lowPerformingCourses'] as List<dynamic>)
          .map((e) => CoursePerformance.fromJson(e as Map<String, dynamic>))
          .toList(),
    );

Map<String, dynamic> _$CourseMetricsToJson(CourseMetrics instance) =>
    <String, dynamic>{
      'totalCourses': instance.totalCourses,
      'activeCourses': instance.activeCourses,
      'averageCompletionRate': instance.averageCompletionRate,
      'averageRating': instance.averageRating,
      'totalEnrollments': instance.totalEnrollments,
      'enrollmentsToday': instance.enrollmentsToday,
      'enrollmentsThisWeek': instance.enrollmentsThisWeek,
      'enrollmentsThisMonth': instance.enrollmentsThisMonth,
      'enrollmentsHistory': instance.enrollmentsHistory,
      'topPerformingCourses': instance.topPerformingCourses,
      'lowPerformingCourses': instance.lowPerformingCourses,
    };

CoursePerformance _$CoursePerformanceFromJson(Map<String, dynamic> json) =>
    CoursePerformance(
      id: json['id'] as String,
      title: json['title'] as String,
      schoolId: json['schoolId'] as String,
      schoolName: json['schoolName'] as String,
      enrollments: (json['enrollments'] as num).toInt(),
      completionRate: (json['completionRate'] as num).toDouble(),
      rating: (json['rating'] as num).toDouble(),
      revenue: (json['revenue'] as num).toDouble(),
    );

Map<String, dynamic> _$CoursePerformanceToJson(CoursePerformance instance) =>
    <String, dynamic>{
      'id': instance.id,
      'title': instance.title,
      'schoolId': instance.schoolId,
      'schoolName': instance.schoolName,
      'enrollments': instance.enrollments,
      'completionRate': instance.completionRate,
      'rating': instance.rating,
      'revenue': instance.revenue,
    };

KpiMetric _$KpiMetricFromJson(Map<String, dynamic> json) => KpiMetric(
      name: json['name'] as String,
      category: json['category'] as String,
      currentValue: (json['currentValue'] as num).toDouble(),
      previousValue: (json['previousValue'] as num).toDouble(),
      changePercentage: (json['changePercentage'] as num).toDouble(),
      unit: json['unit'] as String,
      history: (json['history'] as List<dynamic>)
          .map((e) => TimeSeriesData.fromJson(e as Map<String, dynamic>))
          .toList(),
    );

Map<String, dynamic> _$KpiMetricToJson(KpiMetric instance) => <String, dynamic>{
      'name': instance.name,
      'category': instance.category,
      'currentValue': instance.currentValue,
      'previousValue': instance.previousValue,
      'changePercentage': instance.changePercentage,
      'unit': instance.unit,
      'history': instance.history,
    };

TimeSeriesData _$TimeSeriesDataFromJson(Map<String, dynamic> json) =>
    TimeSeriesData(
      timestamp: DateTime.parse(json['timestamp'] as String),
      value: (json['value'] as num).toDouble(),
    );

Map<String, dynamic> _$TimeSeriesDataToJson(TimeSeriesData instance) =>
    <String, dynamic>{
      'timestamp': instance.timestamp.toIso8601String(),
      'value': instance.value,
    };

AnalyticsResponse _$AnalyticsResponseFromJson(Map<String, dynamic> json) =>
    AnalyticsResponse(
      data: AnalyticsDashboardModel.fromJson(
          json['data'] as Map<String, dynamic>),
      success: json['success'] as bool,
      message: json['message'] as String?,
    );

Map<String, dynamic> _$AnalyticsResponseToJson(AnalyticsResponse instance) =>
    <String, dynamic>{
      'data': instance.data,
      'success': instance.success,
      'message': instance.message,
    };

AnalyticsFilterOptions _$AnalyticsFilterOptionsFromJson(
        Map<String, dynamic> json) =>
    AnalyticsFilterOptions(
      timeRange: json['timeRange'] as String,
      startDate: json['startDate'] == null
          ? null
          : DateTime.parse(json['startDate'] as String),
      endDate: json['endDate'] == null
          ? null
          : DateTime.parse(json['endDate'] as String),
      schoolIds: (json['schoolIds'] as List<dynamic>?)
          ?.map((e) => e as String)
          .toList(),
      courseIds: (json['courseIds'] as List<dynamic>?)
          ?.map((e) => e as String)
          .toList(),
      country: json['country'] as String?,
    );

Map<String, dynamic> _$AnalyticsFilterOptionsToJson(
        AnalyticsFilterOptions instance) =>
    <String, dynamic>{
      'timeRange': instance.timeRange,
      'startDate': instance.startDate?.toIso8601String(),
      'endDate': instance.endDate?.toIso8601String(),
      'schoolIds': instance.schoolIds,
      'courseIds': instance.courseIds,
      'country': instance.country,
    };
