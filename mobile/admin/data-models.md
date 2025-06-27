# CourseFunnels Admin App - Data Models

This document defines the data models used in the Admin mobile application for platform administration and management.

## Core Models

### 1. Admin User Models

#### AdminUserModel
```dart
class AdminUserModel {
  final String id;
  final String email;
  final String firstName;
  final String lastName;
  final String? profileImage;
  final AdminRoleEnum role;
  final List<String> permissions;
  final DateTime createdAt;
  final DateTime lastLoginAt;
  final bool isActive;
  final bool isSuperAdmin;
}
```

#### AdminRoleModel
```dart
class AdminRoleModel {
  final String id;
  final String name;
  final String description;
  final List<String> permissions;
  final DateTime createdAt;
  final bool isSystemRole;
}
```

### 2. Platform Management Models

#### PlatformStatsModel
```dart
class PlatformStatsModel {
  final int totalUsers;
  final int totalSchools;
  final int totalCourses;
  final int totalStudents;
  final int totalInstructors;
  final double totalRevenue;
  final int activeSubscriptions;
  final DateTime lastUpdated;
  final List<DailyStatsModel> dailyStats;
}
```

#### SchoolManagementModel
```dart
class SchoolManagementModel {
  final String id;
  final String name;
  final String ownerEmail;
  final String? logo;
  final SubscriptionModel subscription;
  final SchoolStatusEnum status;
  final DateTime createdAt;
  final DateTime lastActivity;
  final SchoolMetricsModel metrics;
  final List<InstructorModel> instructors;
  final List<CourseModel> courses;
}
```

#### UserManagementModel
```dart
class UserManagementModel {
  final String id;
  final String email;
  final String firstName;
  final String lastName;
  final UserTypeEnum userType;
  final UserStatusEnum status;
  final DateTime createdAt;
  final DateTime lastLoginAt;
  final String? schoolId;
  final List<String> enrolledCourses;
  final UserActivityModel activity;
}
```

### 3. Subscription & Billing Models

#### SubscriptionModel
```dart
class SubscriptionModel {
  final String id;
  final String schoolId;
  final SubscriptionPlanEnum plan;
  final SubscriptionStatusEnum status;
  final DateTime startDate;
  final DateTime endDate;
  final double monthlyPrice;
  final String currency;
  final PaymentMethodModel paymentMethod;
  final List<BillingHistoryModel> billingHistory;
}
```

#### PaymentModel
```dart
class PaymentModel {
  final String id;
  final String subscriptionId;
  final double amount;
  final String currency;
  final PaymentStatusEnum status;
  final PaymentMethodEnum method;
  final DateTime processedAt;
  final String? transactionId;
  final String? failureReason;
}
```

### 4. System Monitoring Models

#### SystemHealthModel
```dart
class SystemHealthModel {
  final String id;
  final DateTime timestamp;
  final double cpuUsage;
  final double memoryUsage;
  final double diskUsage;
  final int activeConnections;
  final double responseTime;
  final List<ServiceStatusModel> services;
  final SystemStatusEnum overallStatus;
}
```

#### ErrorLogModel
```dart
class ErrorLogModel {
  final String id;
  final String message;
  final String stackTrace;
  final ErrorSeverityEnum severity;
  final String? userId;
  final String? schoolId;
  final String endpoint;
  final DateTime timestamp;
  final bool isResolved;
  final String? resolution;
}
```

### 5. Analytics Models

#### PlatformAnalyticsModel
```dart
class PlatformAnalyticsModel {
  final String id;
  final DateTime date;
  final int dailyActiveUsers;
  final int newRegistrations;
  final int courseCompletions;
  final double revenue;
  final List<TopCourseModel> topCourses;
  final List<TopSchoolModel> topSchools;
  final UserEngagementModel engagement;
}
```

#### RevenueAnalyticsModel
```dart
class RevenueAnalyticsModel {
  final DateTime period;
  final double totalRevenue;
  final double subscriptionRevenue;
  final double courseRevenue;
  final int totalTransactions;
  final double averageTransactionValue;
  final List<RevenueByPlanModel> revenueByPlan;
  final List<MonthlyRevenueModel> monthlyTrends;
}
```

### 6. Content Moderation Models

#### ContentReportModel
```dart
class ContentReportModel {
  final String id;
  final String reporterId;
  final String contentId;
  final ContentTypeEnum contentType;
  final ReportReasonEnum reason;
  final String description;
  final DateTime reportedAt;
  final ModerationStatusEnum status;
  final String? moderatorId;
  final DateTime? reviewedAt;
  final String? moderatorNotes;
}
```

#### ModerationActionModel
```dart
class ModerationActionModel {
  final String id;
  final String moderatorId;
  final String targetId;
  final ModerationActionEnum action;
  final String reason;
  final DateTime actionDate;
  final DateTime? expiresAt;
  final bool isActive;
}
```

### 7. Notification Models

#### SystemNotificationModel
```dart
class SystemNotificationModel {
  final String id;
  final String title;
  final String message;
  final NotificationTypeEnum type;
  final NotificationPriorityEnum priority;
  final List<String> targetAudience;
  final DateTime createdAt;
  final DateTime? scheduledAt;
  final bool isPublished;
  final NotificationStatsModel stats;
}
```

#### AlertModel
```dart
class AlertModel {
  final String id;
  final String title;
  final String description;
  final AlertSeverityEnum severity;
  final AlertCategoryEnum category;
  final DateTime triggeredAt;
  final bool isAcknowledged;
  final String? acknowledgedBy;
  final DateTime? acknowledgedAt;
  final bool isResolved;
}
```

## Enums

### Admin & User Related
```dart
enum AdminRoleEnum {
  superAdmin,
  platformAdmin,
  contentModerator,
  supportAgent,
  analyst
}

enum UserTypeEnum {
  student,
  instructor,
  schoolOwner,
  admin
}

enum UserStatusEnum {
  active,
  inactive,
  suspended,
  banned,
  pending
}
```

### Subscription & Billing
```dart
enum SubscriptionPlanEnum {
  free,
  basic,
  premium,
  enterprise,
  custom
}

enum SubscriptionStatusEnum {
  active,
  expired,
  cancelled,
  suspended,
  trial
}

enum PaymentStatusEnum {
  pending,
  completed,
  failed,
  refunded,
  disputed
}
```

### System & Monitoring
```dart
enum SystemStatusEnum {
  healthy,
  warning,
  critical,
  maintenance
}

enum ErrorSeverityEnum {
  low,
  medium,
  high,
  critical
}

enum AlertSeverityEnum {
  info,
  warning,
  error,
  critical
}
```

### Content & Moderation
```dart
enum ContentTypeEnum {
  course,
  lesson,
  comment,
  review,
  message,
  profile
}

enum ReportReasonEnum {
  inappropriate,
  spam,
  harassment,
  copyright,
  misinformation,
  other
}

enum ModerationStatusEnum {
  pending,
  reviewed,
  approved,
  rejected,
  escalated
}
```

## Dashboard Models

### AdminDashboardModel
```dart
class AdminDashboardModel {
  final PlatformStatsModel platformStats;
  final List<RecentActivityModel> recentActivities;
  final List<AlertModel> activeAlerts;
  final SystemHealthModel systemHealth;
  final List<TopPerformingSchoolModel> topSchools;
  final RevenueAnalyticsModel revenueOverview;
  final List<PendingReportModel> pendingReports;
}
```

### KPIModel
```dart
class KPIModel {
  final String name;
  final double currentValue;
  final double previousValue;
  final double changePercentage;
  final KPITrendEnum trend;
  final String unit;
  final DateTime lastUpdated;
}
```

## API Response Models

### AdminApiResponse
```dart
class AdminApiResponse<T> {
  final bool success;
  final String? message;
  final T? data;
  final List<String>? errors;
  final AdminMetadataModel? metadata;
  final PaginationModel? pagination;
}
```

### BulkOperationResult
```dart
class BulkOperationResult {
  final int totalItems;
  final int successCount;
  final int failureCount;
  final List<BulkOperationError> errors;
  final DateTime processedAt;
}
```

## Security Models

### AuditLogModel
```dart
class AuditLogModel {
  final String id;
  final String adminId;
  final String action;
  final String targetType;
  final String? targetId;
  final Map<String, dynamic> oldValues;
  final Map<String, dynamic> newValues;
  final String ipAddress;
  final String userAgent;
  final DateTime timestamp;
}
```

### PermissionModel
```dart
class PermissionModel {
  final String id;
  final String name;
  final String description;
  final String category;
  final bool isSystemPermission;
  final List<String> dependencies;
}
```

## Data Validation Rules

### Admin User Model
- Email: Required, valid email format, unique
- Names: Required, 2-50 characters each
- Role: Must be valid AdminRoleEnum value
- Permissions: Must be valid permission IDs

### School Management Model
- Name: Required, 3-100 characters
- Owner Email: Required, valid email format
- Status: Must be valid SchoolStatusEnum value

### Subscription Model
- Plan: Must be valid SubscriptionPlanEnum value
- Dates: End date must be after start date
- Price: Must be >= 0

## Caching Strategy

### Cached Data
- Platform statistics (5-minute cache)
- System health status (1-minute cache)
- User permissions (15-minute cache)
- Dashboard data (2-minute cache)

### Real-time Data
- Active alerts
- System notifications
- Error logs
- Audit logs

## Data Relationships

### One-to-Many
- Admin → Audit Logs
- School → Users
- School → Subscriptions
- Subscription → Payments

### Many-to-Many
- Admins ↔ Roles (through AdminRoles)
- Roles ↔ Permissions (through RolePermissions)

---

**Last Updated**: December 2024  
**Version**: 1.0  
**Status**: Implemented - Production Ready