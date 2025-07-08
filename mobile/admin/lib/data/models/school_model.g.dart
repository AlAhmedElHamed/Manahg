// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'school_model.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

SchoolModel _$SchoolModelFromJson(Map<String, dynamic> json) => SchoolModel(
      id: json['id'] as String,
      name: json['name'] as String,
      domain: json['domain'] as String,
      description: json['description'] as String?,
      logo: json['logo'] as String?,
      contactInfo:
          ContactInfo.fromJson(json['contactInfo'] as Map<String, dynamic>),
      isActive: json['isActive'] as bool,
      subscriptionTier: json['subscriptionTier'] as String,
      subscriptionStartDate:
          DateTime.parse(json['subscriptionStartDate'] as String),
      subscriptionEndDate: json['subscriptionEndDate'] == null
          ? null
          : DateTime.parse(json['subscriptionEndDate'] as String),
      usageStatistics: UsageStatistics.fromJson(
          json['usageStatistics'] as Map<String, dynamic>),
      createdAt: DateTime.parse(json['createdAt'] as String),
      updatedAt: DateTime.parse(json['updatedAt'] as String),
    );

Map<String, dynamic> _$SchoolModelToJson(SchoolModel instance) =>
    <String, dynamic>{
      'id': instance.id,
      'name': instance.name,
      'domain': instance.domain,
      'description': instance.description,
      'logo': instance.logo,
      'contactInfo': instance.contactInfo,
      'isActive': instance.isActive,
      'subscriptionTier': instance.subscriptionTier,
      'subscriptionStartDate': instance.subscriptionStartDate.toIso8601String(),
      'subscriptionEndDate': instance.subscriptionEndDate?.toIso8601String(),
      'usageStatistics': instance.usageStatistics,
      'createdAt': instance.createdAt.toIso8601String(),
      'updatedAt': instance.updatedAt.toIso8601String(),
    };

ContactInfo _$ContactInfoFromJson(Map<String, dynamic> json) => ContactInfo(
      email: json['email'] as String,
      phone: json['phone'] as String?,
      address: json['address'] as String?,
      city: json['city'] as String?,
      state: json['state'] as String?,
      country: json['country'] as String?,
      zipCode: json['zipCode'] as String?,
    );

Map<String, dynamic> _$ContactInfoToJson(ContactInfo instance) =>
    <String, dynamic>{
      'email': instance.email,
      'phone': instance.phone,
      'address': instance.address,
      'city': instance.city,
      'state': instance.state,
      'country': instance.country,
      'zipCode': instance.zipCode,
    };

UsageStatistics _$UsageStatisticsFromJson(Map<String, dynamic> json) =>
    UsageStatistics(
      totalUsers: (json['totalUsers'] as num).toInt(),
      activeUsers: (json['activeUsers'] as num).toInt(),
      totalCourses: (json['totalCourses'] as num).toInt(),
      activeCourses: (json['activeCourses'] as num).toInt(),
      totalEnrollments: (json['totalEnrollments'] as num).toInt(),
      storageUsedMB: (json['storageUsedMB'] as num).toDouble(),
      bandwidthUsedMB: (json['bandwidthUsedMB'] as num).toDouble(),
    );

Map<String, dynamic> _$UsageStatisticsToJson(UsageStatistics instance) =>
    <String, dynamic>{
      'totalUsers': instance.totalUsers,
      'activeUsers': instance.activeUsers,
      'totalCourses': instance.totalCourses,
      'activeCourses': instance.activeCourses,
      'totalEnrollments': instance.totalEnrollments,
      'storageUsedMB': instance.storageUsedMB,
      'bandwidthUsedMB': instance.bandwidthUsedMB,
    };

SchoolListResponse _$SchoolListResponseFromJson(Map<String, dynamic> json) =>
    SchoolListResponse(
      schools: (json['schools'] as List<dynamic>)
          .map((e) => SchoolModel.fromJson(e as Map<String, dynamic>))
          .toList(),
      meta: PaginationMeta.fromJson(json['meta'] as Map<String, dynamic>),
    );

Map<String, dynamic> _$SchoolListResponseToJson(SchoolListResponse instance) =>
    <String, dynamic>{
      'schools': instance.schools,
      'meta': instance.meta,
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

SubscriptionPlan _$SubscriptionPlanFromJson(Map<String, dynamic> json) =>
    SubscriptionPlan(
      id: json['id'] as String,
      name: json['name'] as String,
      description: json['description'] as String,
      price: (json['price'] as num).toDouble(),
      billingCycle: json['billingCycle'] as String,
      maxUsers: (json['maxUsers'] as num).toInt(),
      maxCourses: (json['maxCourses'] as num).toInt(),
      maxStorageGB: (json['maxStorageGB'] as num).toDouble(),
      maxBandwidthGB: (json['maxBandwidthGB'] as num).toDouble(),
      features:
          (json['features'] as List<dynamic>).map((e) => e as String).toList(),
    );

Map<String, dynamic> _$SubscriptionPlanToJson(SubscriptionPlan instance) =>
    <String, dynamic>{
      'id': instance.id,
      'name': instance.name,
      'description': instance.description,
      'price': instance.price,
      'billingCycle': instance.billingCycle,
      'maxUsers': instance.maxUsers,
      'maxCourses': instance.maxCourses,
      'maxStorageGB': instance.maxStorageGB,
      'maxBandwidthGB': instance.maxBandwidthGB,
      'features': instance.features,
    };
