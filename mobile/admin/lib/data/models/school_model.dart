import 'package:json_annotation/json_annotation.dart';

part 'school_model.g.dart';

@JsonSerializable()
class SchoolModel {
  final String id;
  final String name;
  final String domain;
  final String? description;
  final String? logo;
  final ContactInfo contactInfo;
  final bool isActive;
  final String subscriptionTier;
  final DateTime subscriptionStartDate;
  final DateTime? subscriptionEndDate;
  final UsageStatistics usageStatistics;
  final DateTime createdAt;
  final DateTime updatedAt;

  SchoolModel({
    required this.id,
    required this.name,
    required this.domain,
    this.description,
    this.logo,
    required this.contactInfo,
    required this.isActive,
    required this.subscriptionTier,
    required this.subscriptionStartDate,
    this.subscriptionEndDate,
    required this.usageStatistics,
    required this.createdAt,
    required this.updatedAt,
  });

  factory SchoolModel.fromJson(Map<String, dynamic> json) => _$SchoolModelFromJson(json);
  Map<String, dynamic> toJson() => _$SchoolModelToJson(this);
}

@JsonSerializable()
class ContactInfo {
  final String email;
  final String? phone;
  final String? address;
  final String? city;
  final String? state;
  final String? country;
  final String? zipCode;

  ContactInfo({
    required this.email,
    this.phone,
    this.address,
    this.city,
    this.state,
    this.country,
    this.zipCode,
  });

  factory ContactInfo.fromJson(Map<String, dynamic> json) => _$ContactInfoFromJson(json);
  Map<String, dynamic> toJson() => _$ContactInfoToJson(this);
}

@JsonSerializable()
class UsageStatistics {
  final int totalUsers;
  final int activeUsers;
  final int totalCourses;
  final int activeCourses;
  final int totalEnrollments;
  final double storageUsedMB;
  final double bandwidthUsedMB;

  UsageStatistics({
    required this.totalUsers,
    required this.activeUsers,
    required this.totalCourses,
    required this.activeCourses,
    required this.totalEnrollments,
    required this.storageUsedMB,
    required this.bandwidthUsedMB,
  });

  factory UsageStatistics.fromJson(Map<String, dynamic> json) => _$UsageStatisticsFromJson(json);
  Map<String, dynamic> toJson() => _$UsageStatisticsToJson(this);
}

@JsonSerializable()
class SchoolListResponse {
  final List<SchoolModel> schools;
  final PaginationMeta meta;

  SchoolListResponse({
    required this.schools,
    required this.meta,
  });

  factory SchoolListResponse.fromJson(Map<String, dynamic> json) => _$SchoolListResponseFromJson(json);
  Map<String, dynamic> toJson() => _$SchoolListResponseToJson(this);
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

  factory PaginationMeta.fromJson(Map<String, dynamic> json) => _$PaginationMetaFromJson(json);
  Map<String, dynamic> toJson() => _$PaginationMetaToJson(this);
}

@JsonSerializable()
class SubscriptionPlan {
  final String id;
  final String name;
  final String description;
  final double price;
  final String billingCycle; // monthly, quarterly, yearly
  final int maxUsers;
  final int maxCourses;
  final double maxStorageGB;
  final double maxBandwidthGB;
  final List<String> features;

  SubscriptionPlan({
    required this.id,
    required this.name,
    required this.description,
    required this.price,
    required this.billingCycle,
    required this.maxUsers,
    required this.maxCourses,
    required this.maxStorageGB,
    required this.maxBandwidthGB,
    required this.features,
  });

  factory SubscriptionPlan.fromJson(Map<String, dynamic> json) => _$SubscriptionPlanFromJson(json);
  Map<String, dynamic> toJson() => _$SubscriptionPlanToJson(this);
}