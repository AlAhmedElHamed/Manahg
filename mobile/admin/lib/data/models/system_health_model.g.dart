// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'system_health_model.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

SystemHealthModel _$SystemHealthModelFromJson(Map<String, dynamic> json) =>
    SystemHealthModel(
      id: json['id'] as String,
      serverStatus:
          ServerStatus.fromJson(json['serverStatus'] as Map<String, dynamic>),
      resources: (json['resources'] as List<dynamic>)
          .map((e) => ResourceMetric.fromJson(e as Map<String, dynamic>))
          .toList(),
      errorLogs: (json['errorLogs'] as List<dynamic>)
          .map((e) => ErrorLog.fromJson(e as Map<String, dynamic>))
          .toList(),
      timestamp: DateTime.parse(json['timestamp'] as String),
    );

Map<String, dynamic> _$SystemHealthModelToJson(SystemHealthModel instance) =>
    <String, dynamic>{
      'id': instance.id,
      'serverStatus': instance.serverStatus,
      'resources': instance.resources,
      'errorLogs': instance.errorLogs,
      'timestamp': instance.timestamp.toIso8601String(),
    };

ServerStatus _$ServerStatusFromJson(Map<String, dynamic> json) => ServerStatus(
      isOnline: json['isOnline'] as bool,
      version: json['version'] as String,
      uptime: (json['uptime'] as num).toDouble(),
      activeConnections: (json['activeConnections'] as num).toInt(),
      environment: json['environment'] as String,
    );

Map<String, dynamic> _$ServerStatusToJson(ServerStatus instance) =>
    <String, dynamic>{
      'isOnline': instance.isOnline,
      'version': instance.version,
      'uptime': instance.uptime,
      'activeConnections': instance.activeConnections,
      'environment': instance.environment,
    };

ResourceMetric _$ResourceMetricFromJson(Map<String, dynamic> json) =>
    ResourceMetric(
      name: json['name'] as String,
      currentUsage: (json['currentUsage'] as num).toDouble(),
      averageUsage: (json['averageUsage'] as num).toDouble(),
      peakUsage: (json['peakUsage'] as num).toDouble(),
      usageHistory: (json['usageHistory'] as List<dynamic>)
          .map((e) => TimeSeriesData.fromJson(e as Map<String, dynamic>))
          .toList(),
    );

Map<String, dynamic> _$ResourceMetricToJson(ResourceMetric instance) =>
    <String, dynamic>{
      'name': instance.name,
      'currentUsage': instance.currentUsage,
      'averageUsage': instance.averageUsage,
      'peakUsage': instance.peakUsage,
      'usageHistory': instance.usageHistory,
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

ErrorLog _$ErrorLogFromJson(Map<String, dynamic> json) => ErrorLog(
      id: json['id'] as String,
      type: json['type'] as String,
      message: json['message'] as String,
      stackTrace: json['stackTrace'] as String?,
      service: json['service'] as String?,
      timestamp: DateTime.parse(json['timestamp'] as String),
      isResolved: json['isResolved'] as bool,
    );

Map<String, dynamic> _$ErrorLogToJson(ErrorLog instance) => <String, dynamic>{
      'id': instance.id,
      'type': instance.type,
      'message': instance.message,
      'stackTrace': instance.stackTrace,
      'service': instance.service,
      'timestamp': instance.timestamp.toIso8601String(),
      'isResolved': instance.isResolved,
    };

SystemHealthResponse _$SystemHealthResponseFromJson(
        Map<String, dynamic> json) =>
    SystemHealthResponse(
      data: SystemHealthModel.fromJson(json['data'] as Map<String, dynamic>),
      success: json['success'] as bool,
      message: json['message'] as String?,
    );

Map<String, dynamic> _$SystemHealthResponseToJson(
        SystemHealthResponse instance) =>
    <String, dynamic>{
      'data': instance.data,
      'success': instance.success,
      'message': instance.message,
    };

ErrorLogsResponse _$ErrorLogsResponseFromJson(Map<String, dynamic> json) =>
    ErrorLogsResponse(
      logs: (json['logs'] as List<dynamic>)
          .map((e) => ErrorLog.fromJson(e as Map<String, dynamic>))
          .toList(),
      meta: PaginationMeta.fromJson(json['meta'] as Map<String, dynamic>),
      success: json['success'] as bool,
      message: json['message'] as String?,
    );

Map<String, dynamic> _$ErrorLogsResponseToJson(ErrorLogsResponse instance) =>
    <String, dynamic>{
      'logs': instance.logs,
      'meta': instance.meta,
      'success': instance.success,
      'message': instance.message,
    };

PaginationMeta _$PaginationMetaFromJson(Map<String, dynamic> json) =>
    PaginationMeta(
      currentPage: (json['currentPage'] as num).toInt(),
      totalPages: (json['totalPages'] as num).toInt(),
      itemsPerPage: (json['itemsPerPage'] as num).toInt(),
      totalItems: (json['totalItems'] as num).toInt(),
    );

Map<String, dynamic> _$PaginationMetaToJson(PaginationMeta instance) =>
    <String, dynamic>{
      'currentPage': instance.currentPage,
      'totalPages': instance.totalPages,
      'itemsPerPage': instance.itemsPerPage,
      'totalItems': instance.totalItems,
    };
