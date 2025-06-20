import 'package:json_annotation/json_annotation.dart';

part 'system_health_model.g.dart';

@JsonSerializable()
class SystemHealthModel {
  final String id;
  final ServerStatus serverStatus;
  final List<ResourceMetric> resources;
  final List<ErrorLog> errorLogs;
  final DateTime timestamp;

  SystemHealthModel({
    required this.id,
    required this.serverStatus,
    required this.resources,
    required this.errorLogs,
    required this.timestamp,
  });

  factory SystemHealthModel.fromJson(Map<String, dynamic> json) =>
      _$SystemHealthModelFromJson(json);

  Map<String, dynamic> toJson() => _$SystemHealthModelToJson(this);
}

@JsonSerializable()
class ServerStatus {
  final bool isOnline;
  final String version;
  final double uptime; // in hours
  final int activeConnections;
  final String environment; // dev, staging, prod

  ServerStatus({
    required this.isOnline,
    required this.version,
    required this.uptime,
    required this.activeConnections,
    required this.environment,
  });

  factory ServerStatus.fromJson(Map<String, dynamic> json) =>
      _$ServerStatusFromJson(json);

  Map<String, dynamic> toJson() => _$ServerStatusToJson(this);
}

@JsonSerializable()
class ResourceMetric {
  final String name; // CPU, Memory, Disk, Network
  final double currentUsage; // percentage
  final double averageUsage; // percentage
  final double peakUsage; // percentage
  final List<TimeSeriesData> usageHistory;

  ResourceMetric({
    required this.name,
    required this.currentUsage,
    required this.averageUsage,
    required this.peakUsage,
    required this.usageHistory,
  });

  factory ResourceMetric.fromJson(Map<String, dynamic> json) =>
      _$ResourceMetricFromJson(json);

  Map<String, dynamic> toJson() => _$ResourceMetricToJson(this);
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
class ErrorLog {
  final String id;
  final String type; // Error, Warning, Critical
  final String message;
  final String? stackTrace;
  final String? service;
  final DateTime timestamp;
  final bool isResolved;

  ErrorLog({
    required this.id,
    required this.type,
    required this.message,
    this.stackTrace,
    this.service,
    required this.timestamp,
    required this.isResolved,
  });

  factory ErrorLog.fromJson(Map<String, dynamic> json) =>
      _$ErrorLogFromJson(json);

  Map<String, dynamic> toJson() => _$ErrorLogToJson(this);
}

@JsonSerializable()
class SystemHealthResponse {
  final SystemHealthModel data;
  final bool success;
  final String? message;

  SystemHealthResponse({
    required this.data,
    required this.success,
    this.message,
  });

  factory SystemHealthResponse.fromJson(Map<String, dynamic> json) =>
      _$SystemHealthResponseFromJson(json);

  Map<String, dynamic> toJson() => _$SystemHealthResponseToJson(this);
}

@JsonSerializable()
class ErrorLogsResponse {
  final List<ErrorLog> logs;
  final PaginationMeta meta;
  final bool success;
  final String? message;

  ErrorLogsResponse({
    required this.logs,
    required this.meta,
    required this.success,
    this.message,
  });

  factory ErrorLogsResponse.fromJson(Map<String, dynamic> json) =>
      _$ErrorLogsResponseFromJson(json);

  Map<String, dynamic> toJson() => _$ErrorLogsResponseToJson(this);
}

@JsonSerializable()
class PaginationMeta {
  final int currentPage;
  final int totalPages;
  final int itemsPerPage;
  final int totalItems;

  PaginationMeta({
    required this.currentPage,
    required this.totalPages,
    required this.itemsPerPage,
    required this.totalItems,
  });

  factory PaginationMeta.fromJson(Map<String, dynamic> json) =>
      _$PaginationMetaFromJson(json);

  Map<String, dynamic> toJson() => _$PaginationMetaToJson(this);
}