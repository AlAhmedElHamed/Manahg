import 'package:equatable/equatable.dart';
import 'package:hive/hive.dart';

part 'download_model.g.dart';

/// Download model for offline content
@HiveType(typeId: 60)
class DownloadModel extends Equatable {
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
  final DownloadType type;
  
  @HiveField(6)
  final String title;
  
  @HiveField(7)
  final String? description;
  
  @HiveField(8)
  final String url;
  
  @HiveField(9)
  final String? localPath;
  
  @HiveField(10)
  final DownloadStatus status;
  
  @HiveField(11)
  final DownloadQuality quality;
  
  @HiveField(12)
  final int totalBytes;
  
  @HiveField(13)
  final int downloadedBytes;
  
  @HiveField(14)
  final double progress;
  
  @HiveField(15)
  final DateTime createdAt;
  
  @HiveField(16)
  final DateTime? startedAt;
  
  @HiveField(17)
  final DateTime? completedAt;
  
  @HiveField(18)
  final DateTime? lastPausedAt;
  
  @HiveField(19)
  final DateTime? expiresAt;
  
  @HiveField(20)
  final String? errorMessage;
  
  @HiveField(21)
  final int retryCount;
  
  @HiveField(22)
  final Map<String, dynamic>? metadata;
  
  @HiveField(23)
  final List<String> dependencies;
  
  @HiveField(24)
  final String? thumbnailUrl;
  
  @HiveField(25)
  final String? thumbnailPath;
  
  @HiveField(26)
  final int duration; // in seconds for videos
  
  @HiveField(27)
  final String? mimeType;
  
  @HiveField(28)
  final bool isAutoDownload;
  
  @HiveField(29)
  final DownloadPriority priority;

  const DownloadModel({
    required this.id,
    required this.userId,
    required this.courseId,
    this.lessonId,
    this.sectionId,
    required this.type,
    required this.title,
    this.description,
    required this.url,
    this.localPath,
    this.status = DownloadStatus.pending,
    this.quality = DownloadQuality.medium,
    this.totalBytes = 0,
    this.downloadedBytes = 0,
    this.progress = 0.0,
    required this.createdAt,
    this.startedAt,
    this.completedAt,
    this.lastPausedAt,
    this.expiresAt,
    this.errorMessage,
    this.retryCount = 0,
    this.metadata,
    this.dependencies = const [],
    this.thumbnailUrl,
    this.thumbnailPath,
    this.duration = 0,
    this.mimeType,
    this.isAutoDownload = false,
    this.priority = DownloadPriority.normal,
  });

  /// Check if download is completed
  bool get isCompleted => status == DownloadStatus.completed;

  /// Check if download is in progress
  bool get isInProgress => status == DownloadStatus.downloading;

  /// Check if download is paused
  bool get isPaused => status == DownloadStatus.paused;

  /// Check if download has failed
  bool get hasFailed => status == DownloadStatus.failed;

  /// Check if download is expired
  bool get isExpired {
    if (expiresAt == null) return false;
    return DateTime.now().isAfter(expiresAt!);
  }

  /// Get remaining bytes to download
  int get remainingBytes => totalBytes - downloadedBytes;

  /// Get download speed (bytes per second)
  double getDownloadSpeed() {
    if (startedAt == null || !isInProgress) return 0.0;
    
    final elapsed = DateTime.now().difference(startedAt!).inSeconds;
    if (elapsed == 0) return 0.0;
    
    return downloadedBytes / elapsed;
  }

  /// Get estimated time remaining (in seconds)
  int getEstimatedTimeRemaining() {
    final speed = getDownloadSpeed();
    if (speed == 0) return 0;
    
    return (remainingBytes / speed).round();
  }

  /// Get formatted file size
  String get formattedSize {
    return _formatBytes(totalBytes);
  }

  /// Get formatted downloaded size
  String get formattedDownloadedSize {
    return _formatBytes(downloadedBytes);
  }

  /// Get formatted download speed
  String get formattedSpeed {
    final speed = getDownloadSpeed();
    return '${_formatBytes(speed.round())}/s';
  }

  /// Get formatted duration
  String get formattedDuration {
    if (duration == 0) return '';
    
    final hours = duration ~/ 3600;
    final minutes = (duration % 3600) ~/ 60;
    final seconds = duration % 60;

    if (hours > 0) {
      return '${hours}:${minutes.toString().padLeft(2, '0')}:${seconds.toString().padLeft(2, '0')}';
    } else {
      return '${minutes}:${seconds.toString().padLeft(2, '0')}';
    }
  }

  /// Check if download can be retried
  bool get canRetry {
    return hasFailed && retryCount < 3 && !isExpired;
  }

  /// Check if download can be paused
  bool get canPause {
    return isInProgress;
  }

  /// Check if download can be resumed
  bool get canResume {
    return isPaused && !isExpired;
  }

  /// Check if download can be cancelled
  bool get canCancel {
    return status != DownloadStatus.completed && status != DownloadStatus.cancelled;
  }

  String _formatBytes(int bytes) {
    if (bytes < 1024) return '${bytes}B';
    if (bytes < 1024 * 1024) return '${(bytes / 1024).toStringAsFixed(1)}KB';
    if (bytes < 1024 * 1024 * 1024) return '${(bytes / (1024 * 1024)).toStringAsFixed(1)}MB';
    return '${(bytes / (1024 * 1024 * 1024)).toStringAsFixed(1)}GB';
  }

  factory DownloadModel.fromJson(Map<String, dynamic> json) {
    return DownloadModel(
      id: json['id'] as String,
      userId: json['user_id'] as String,
      courseId: json['course_id'] as String,
      lessonId: json['lesson_id'] as String?,
      sectionId: json['section_id'] as String?,
      type: DownloadType.fromString(json['type'] as String),
      title: json['title'] as String,
      description: json['description'] as String?,
      url: json['url'] as String,
      localPath: json['local_path'] as String?,
      status: DownloadStatus.fromString(json['status'] as String? ?? 'pending'),
      quality: DownloadQuality.fromString(json['quality'] as String? ?? 'medium'),
      totalBytes: json['total_bytes'] as int? ?? 0,
      downloadedBytes: json['downloaded_bytes'] as int? ?? 0,
      progress: (json['progress'] as num?)?.toDouble() ?? 0.0,
      createdAt: DateTime.parse(json['created_at'] as String),
      startedAt: json['started_at'] != null
          ? DateTime.parse(json['started_at'] as String)
          : null,
      completedAt: json['completed_at'] != null
          ? DateTime.parse(json['completed_at'] as String)
          : null,
      lastPausedAt: json['last_paused_at'] != null
          ? DateTime.parse(json['last_paused_at'] as String)
          : null,
      expiresAt: json['expires_at'] != null
          ? DateTime.parse(json['expires_at'] as String)
          : null,
      errorMessage: json['error_message'] as String?,
      retryCount: json['retry_count'] as int? ?? 0,
      metadata: json['metadata'] as Map<String, dynamic>?,
      dependencies: (json['dependencies'] as List<dynamic>?)
          ?.map((dep) => dep as String)
          .toList() ?? [],
      thumbnailUrl: json['thumbnail_url'] as String?,
      thumbnailPath: json['thumbnail_path'] as String?,
      duration: json['duration'] as int? ?? 0,
      mimeType: json['mime_type'] as String?,
      isAutoDownload: json['is_auto_download'] as bool? ?? false,
      priority: DownloadPriority.fromString(json['priority'] as String? ?? 'normal'),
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
      'title': title,
      'description': description,
      'url': url,
      'local_path': localPath,
      'status': status.value,
      'quality': quality.value,
      'total_bytes': totalBytes,
      'downloaded_bytes': downloadedBytes,
      'progress': progress,
      'created_at': createdAt.toIso8601String(),
      'started_at': startedAt?.toIso8601String(),
      'completed_at': completedAt?.toIso8601String(),
      'last_paused_at': lastPausedAt?.toIso8601String(),
      'expires_at': expiresAt?.toIso8601String(),
      'error_message': errorMessage,
      'retry_count': retryCount,
      'metadata': metadata,
      'dependencies': dependencies,
      'thumbnail_url': thumbnailUrl,
      'thumbnail_path': thumbnailPath,
      'duration': duration,
      'mime_type': mimeType,
      'is_auto_download': isAutoDownload,
      'priority': priority.value,
    };
  }

  DownloadModel copyWith({
    String? id,
    String? userId,
    String? courseId,
    String? lessonId,
    String? sectionId,
    DownloadType? type,
    String? title,
    String? description,
    String? url,
    String? localPath,
    DownloadStatus? status,
    DownloadQuality? quality,
    int? totalBytes,
    int? downloadedBytes,
    double? progress,
    DateTime? createdAt,
    DateTime? startedAt,
    DateTime? completedAt,
    DateTime? lastPausedAt,
    DateTime? expiresAt,
    String? errorMessage,
    int? retryCount,
    Map<String, dynamic>? metadata,
    List<String>? dependencies,
    String? thumbnailUrl,
    String? thumbnailPath,
    int? duration,
    String? mimeType,
    bool? isAutoDownload,
    DownloadPriority? priority,
  }) {
    return DownloadModel(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      courseId: courseId ?? this.courseId,
      lessonId: lessonId ?? this.lessonId,
      sectionId: sectionId ?? this.sectionId,
      type: type ?? this.type,
      title: title ?? this.title,
      description: description ?? this.description,
      url: url ?? this.url,
      localPath: localPath ?? this.localPath,
      status: status ?? this.status,
      quality: quality ?? this.quality,
      totalBytes: totalBytes ?? this.totalBytes,
      downloadedBytes: downloadedBytes ?? this.downloadedBytes,
      progress: progress ?? this.progress,
      createdAt: createdAt ?? this.createdAt,
      startedAt: startedAt ?? this.startedAt,
      completedAt: completedAt ?? this.completedAt,
      lastPausedAt: lastPausedAt ?? this.lastPausedAt,
      expiresAt: expiresAt ?? this.expiresAt,
      errorMessage: errorMessage ?? this.errorMessage,
      retryCount: retryCount ?? this.retryCount,
      metadata: metadata ?? this.metadata,
      dependencies: dependencies ?? this.dependencies,
      thumbnailUrl: thumbnailUrl ?? this.thumbnailUrl,
      thumbnailPath: thumbnailPath ?? this.thumbnailPath,
      duration: duration ?? this.duration,
      mimeType: mimeType ?? this.mimeType,
      isAutoDownload: isAutoDownload ?? this.isAutoDownload,
      priority: priority ?? this.priority,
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
        title,
        description,
        url,
        localPath,
        status,
        quality,
        totalBytes,
        downloadedBytes,
        progress,
        createdAt,
        startedAt,
        completedAt,
        lastPausedAt,
        expiresAt,
        errorMessage,
        retryCount,
        metadata,
        dependencies,
        thumbnailUrl,
        thumbnailPath,
        duration,
        mimeType,
        isAutoDownload,
        priority,
      ];
}

/// Download type enum
@HiveType(typeId: 61)
enum DownloadType {
  @HiveField(0)
  video('video'),
  @HiveField(1)
  audio('audio'),
  @HiveField(2)
  document('document'),
  @HiveField(3)
  image('image'),
  @HiveField(4)
  course('course'),
  @HiveField(5)
  lesson('lesson'),
  @HiveField(6)
  quiz('quiz'),
  @HiveField(7)
  assignment('assignment'),
  @HiveField(8)
  resource('resource'),
  @HiveField(9)
  subtitle('subtitle');

  const DownloadType(this.value);
  final String value;

  static DownloadType fromString(String value) {
    return DownloadType.values.firstWhere(
      (type) => type.value == value,
      orElse: () => DownloadType.video,
    );
  }

  /// Get display name for download type
  String get displayName {
    switch (this) {
      case DownloadType.video:
        return 'Video';
      case DownloadType.audio:
        return 'Audio';
      case DownloadType.document:
        return 'Document';
      case DownloadType.image:
        return 'Image';
      case DownloadType.course:
        return 'Course';
      case DownloadType.lesson:
        return 'Lesson';
      case DownloadType.quiz:
        return 'Quiz';
      case DownloadType.assignment:
        return 'Assignment';
      case DownloadType.resource:
        return 'Resource';
      case DownloadType.subtitle:
        return 'Subtitle';
    }
  }

  /// Get icon for download type
  String get icon {
    switch (this) {
      case DownloadType.video:
        return 'play_circle_filled';
      case DownloadType.audio:
        return 'audiotrack';
      case DownloadType.document:
        return 'description';
      case DownloadType.image:
        return 'image';
      case DownloadType.course:
        return 'school';
      case DownloadType.lesson:
        return 'play_lesson';
      case DownloadType.quiz:
        return 'quiz';
      case DownloadType.assignment:
        return 'assignment';
      case DownloadType.resource:
        return 'folder';
      case DownloadType.subtitle:
        return 'subtitles';
    }
  }
}

/// Download status enum
@HiveType(typeId: 62)
enum DownloadStatus {
  @HiveField(0)
  pending('pending'),
  @HiveField(1)
  queued('queued'),
  @HiveField(2)
  downloading('downloading'),
  @HiveField(3)
  paused('paused'),
  @HiveField(4)
  completed('completed'),
  @HiveField(5)
  failed('failed'),
  @HiveField(6)
  cancelled('cancelled'),
  @HiveField(7)
  expired('expired');

  const DownloadStatus(this.value);
  final String value;

  static DownloadStatus fromString(String value) {
    return DownloadStatus.values.firstWhere(
      (status) => status.value == value,
      orElse: () => DownloadStatus.pending,
    );
  }

  /// Get display name for status
  String get displayName {
    switch (this) {
      case DownloadStatus.pending:
        return 'Pending';
      case DownloadStatus.queued:
        return 'Queued';
      case DownloadStatus.downloading:
        return 'Downloading';
      case DownloadStatus.paused:
        return 'Paused';
      case DownloadStatus.completed:
        return 'Completed';
      case DownloadStatus.failed:
        return 'Failed';
      case DownloadStatus.cancelled:
        return 'Cancelled';
      case DownloadStatus.expired:
        return 'Expired';
    }
  }

  /// Get color for status
  String get color {
    switch (this) {
      case DownloadStatus.pending:
        return '#9E9E9E'; // Grey
      case DownloadStatus.queued:
        return '#FF9800'; // Orange
      case DownloadStatus.downloading:
        return '#2196F3'; // Blue
      case DownloadStatus.paused:
        return '#FF9800'; // Orange
      case DownloadStatus.completed:
        return '#4CAF50'; // Green
      case DownloadStatus.failed:
        return '#F44336'; // Red
      case DownloadStatus.cancelled:
        return '#9E9E9E'; // Grey
      case DownloadStatus.expired:
        return '#795548'; // Brown
    }
  }
}

/// Download quality enum
@HiveType(typeId: 63)
enum DownloadQuality {
  @HiveField(0)
  low('low'),
  @HiveField(1)
  medium('medium'),
  @HiveField(2)
  high('high'),
  @HiveField(3)
  ultra('ultra'),
  @HiveField(4)
  auto('auto');

  const DownloadQuality(this.value);
  final String value;

  static DownloadQuality fromString(String value) {
    return DownloadQuality.values.firstWhere(
      (quality) => quality.value == value,
      orElse: () => DownloadQuality.medium,
    );
  }

  /// Get display name for quality
  String get displayName {
    switch (this) {
      case DownloadQuality.low:
        return 'Low (360p)';
      case DownloadQuality.medium:
        return 'Medium (720p)';
      case DownloadQuality.high:
        return 'High (1080p)';
      case DownloadQuality.ultra:
        return 'Ultra (4K)';
      case DownloadQuality.auto:
        return 'Auto';
    }
  }

  /// Get resolution for quality
  String get resolution {
    switch (this) {
      case DownloadQuality.low:
        return '360p';
      case DownloadQuality.medium:
        return '720p';
      case DownloadQuality.high:
        return '1080p';
      case DownloadQuality.ultra:
        return '4K';
      case DownloadQuality.auto:
        return 'Auto';
    }
  }

  /// Get estimated file size multiplier
  double get sizeMultiplier {
    switch (this) {
      case DownloadQuality.low:
        return 0.3;
      case DownloadQuality.medium:
        return 1.0;
      case DownloadQuality.high:
        return 2.5;
      case DownloadQuality.ultra:
        return 6.0;
      case DownloadQuality.auto:
        return 1.0;
    }
  }
}

/// Download priority enum
@HiveType(typeId: 64)
enum DownloadPriority {
  @HiveField(0)
  low('low'),
  @HiveField(1)
  normal('normal'),
  @HiveField(2)
  high('high'),
  @HiveField(3)
  urgent('urgent');

  const DownloadPriority(this.value);
  final String value;

  static DownloadPriority fromString(String value) {
    return DownloadPriority.values.firstWhere(
      (priority) => priority.value == value,
      orElse: () => DownloadPriority.normal,
    );
  }

  /// Get display name for priority
  String get displayName {
    switch (this) {
      case DownloadPriority.low:
        return 'Low';
      case DownloadPriority.normal:
        return 'Normal';
      case DownloadPriority.high:
        return 'High';
      case DownloadPriority.urgent:
        return 'Urgent';
    }
  }

  /// Get sort order for priority (higher number = higher priority)
  int get sortOrder {
    switch (this) {
      case DownloadPriority.low:
        return 1;
      case DownloadPriority.normal:
        return 2;
      case DownloadPriority.high:
        return 3;
      case DownloadPriority.urgent:
        return 4;
    }
  }
}

/// Download batch model for bulk operations
@HiveType(typeId: 65)
class DownloadBatchModel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String userId;
  
  @HiveField(2)
  final String title;
  
  @HiveField(3)
  final String? description;
  
  @HiveField(4)
  final List<String> downloadIds;
  
  @HiveField(5)
  final DownloadStatus status;
  
  @HiveField(6)
  final DateTime createdAt;
  
  @HiveField(7)
  final DateTime? startedAt;
  
  @HiveField(8)
  final DateTime? completedAt;
  
  @HiveField(9)
  final int totalItems;
  
  @HiveField(10)
  final int completedItems;
  
  @HiveField(11)
  final int failedItems;
  
  @HiveField(12)
  final double progress;
  
  @HiveField(13)
  final Map<String, dynamic>? metadata;

  const DownloadBatchModel({
    required this.id,
    required this.userId,
    required this.title,
    this.description,
    this.downloadIds = const [],
    this.status = DownloadStatus.pending,
    required this.createdAt,
    this.startedAt,
    this.completedAt,
    this.totalItems = 0,
    this.completedItems = 0,
    this.failedItems = 0,
    this.progress = 0.0,
    this.metadata,
  });

  /// Check if batch is completed
  bool get isCompleted => status == DownloadStatus.completed;

  /// Check if batch is in progress
  bool get isInProgress => status == DownloadStatus.downloading;

  /// Get remaining items
  int get remainingItems => totalItems - completedItems - failedItems;

  /// Get success rate
  double get successRate {
    if (totalItems == 0) return 0.0;
    return (completedItems / totalItems * 100).clamp(0.0, 100.0);
  }

  factory DownloadBatchModel.fromJson(Map<String, dynamic> json) {
    return DownloadBatchModel(
      id: json['id'] as String,
      userId: json['user_id'] as String,
      title: json['title'] as String,
      description: json['description'] as String?,
      downloadIds: (json['download_ids'] as List<dynamic>?)
          ?.map((id) => id as String)
          .toList() ?? [],
      status: DownloadStatus.fromString(json['status'] as String? ?? 'pending'),
      createdAt: DateTime.parse(json['created_at'] as String),
      startedAt: json['started_at'] != null
          ? DateTime.parse(json['started_at'] as String)
          : null,
      completedAt: json['completed_at'] != null
          ? DateTime.parse(json['completed_at'] as String)
          : null,
      totalItems: json['total_items'] as int? ?? 0,
      completedItems: json['completed_items'] as int? ?? 0,
      failedItems: json['failed_items'] as int? ?? 0,
      progress: (json['progress'] as num?)?.toDouble() ?? 0.0,
      metadata: json['metadata'] as Map<String, dynamic>?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'user_id': userId,
      'title': title,
      'description': description,
      'download_ids': downloadIds,
      'status': status.value,
      'created_at': createdAt.toIso8601String(),
      'started_at': startedAt?.toIso8601String(),
      'completed_at': completedAt?.toIso8601String(),
      'total_items': totalItems,
      'completed_items': completedItems,
      'failed_items': failedItems,
      'progress': progress,
      'metadata': metadata,
    };
  }

  DownloadBatchModel copyWith({
    String? id,
    String? userId,
    String? title,
    String? description,
    List<String>? downloadIds,
    DownloadStatus? status,
    DateTime? createdAt,
    DateTime? startedAt,
    DateTime? completedAt,
    int? totalItems,
    int? completedItems,
    int? failedItems,
    double? progress,
    Map<String, dynamic>? metadata,
  }) {
    return DownloadBatchModel(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      title: title ?? this.title,
      description: description ?? this.description,
      downloadIds: downloadIds ?? this.downloadIds,
      status: status ?? this.status,
      createdAt: createdAt ?? this.createdAt,
      startedAt: startedAt ?? this.startedAt,
      completedAt: completedAt ?? this.completedAt,
      totalItems: totalItems ?? this.totalItems,
      completedItems: completedItems ?? this.completedItems,
      failedItems: failedItems ?? this.failedItems,
      progress: progress ?? this.progress,
      metadata: metadata ?? this.metadata,
    );
  }

  @override
  List<Object?> get props => [
        id,
        userId,
        title,
        description,
        downloadIds,
        status,
        createdAt,
        startedAt,
        completedAt,
        totalItems,
        completedItems,
        failedItems,
        progress,
        metadata,
      ];
}

/// Download settings model
@HiveType(typeId: 66)
class DownloadSettingsModel extends Equatable {
  @HiveField(0)
  final bool autoDownloadEnabled;
  
  @HiveField(1)
  final bool wifiOnlyDownload;
  
  @HiveField(2)
  final DownloadQuality defaultQuality;
  
  @HiveField(3)
  final int maxConcurrentDownloads;
  
  @HiveField(4)
  final int maxRetryAttempts;
  
  @HiveField(5)
  final int downloadTimeoutSeconds;
  
  @HiveField(6)
  final bool deleteAfterExpiry;
  
  @HiveField(7)
  final int defaultExpiryDays;
  
  @HiveField(8)
  final bool downloadSubtitles;
  
  @HiveField(9)
  final bool downloadThumbnails;
  
  @HiveField(10)
  final String downloadPath;
  
  @HiveField(11)
  final int maxStorageGB;
  
  @HiveField(12)
  final bool pauseOnLowBattery;
  
  @HiveField(13)
  final int lowBatteryThreshold;
  
  @HiveField(14)
  final bool pauseOnLowStorage;
  
  @HiveField(15)
  final int lowStorageThresholdMB;
  
  @HiveField(16)
  final DateTime lastUpdated;

  const DownloadSettingsModel({
    this.autoDownloadEnabled = false,
    this.wifiOnlyDownload = true,
    this.defaultQuality = DownloadQuality.medium,
    this.maxConcurrentDownloads = 3,
    this.maxRetryAttempts = 3,
    this.downloadTimeoutSeconds = 300,
    this.deleteAfterExpiry = true,
    this.defaultExpiryDays = 30,
    this.downloadSubtitles = true,
    this.downloadThumbnails = true,
    this.downloadPath = '/storage/emulated/0/Download/CourseFunnels',
    this.maxStorageGB = 5,
    this.pauseOnLowBattery = true,
    this.lowBatteryThreshold = 20,
    this.pauseOnLowStorage = true,
    this.lowStorageThresholdMB = 500,
    required this.lastUpdated,
  });

  factory DownloadSettingsModel.fromJson(Map<String, dynamic> json) {
    return DownloadSettingsModel(
      autoDownloadEnabled: json['auto_download_enabled'] as bool? ?? false,
      wifiOnlyDownload: json['wifi_only_download'] as bool? ?? true,
      defaultQuality: DownloadQuality.fromString(json['default_quality'] as String? ?? 'medium'),
      maxConcurrentDownloads: json['max_concurrent_downloads'] as int? ?? 3,
      maxRetryAttempts: json['max_retry_attempts'] as int? ?? 3,
      downloadTimeoutSeconds: json['download_timeout_seconds'] as int? ?? 300,
      deleteAfterExpiry: json['delete_after_expiry'] as bool? ?? true,
      defaultExpiryDays: json['default_expiry_days'] as int? ?? 30,
      downloadSubtitles: json['download_subtitles'] as bool? ?? true,
      downloadThumbnails: json['download_thumbnails'] as bool? ?? true,
      downloadPath: json['download_path'] as String? ?? '/storage/emulated/0/Download/CourseFunnels',
      maxStorageGB: json['max_storage_gb'] as int? ?? 5,
      pauseOnLowBattery: json['pause_on_low_battery'] as bool? ?? true,
      lowBatteryThreshold: json['low_battery_threshold'] as int? ?? 20,
      pauseOnLowStorage: json['pause_on_low_storage'] as bool? ?? true,
      lowStorageThresholdMB: json['low_storage_threshold_mb'] as int? ?? 500,
      lastUpdated: DateTime.parse(json['last_updated'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'auto_download_enabled': autoDownloadEnabled,
      'wifi_only_download': wifiOnlyDownload,
      'default_quality': defaultQuality.value,
      'max_concurrent_downloads': maxConcurrentDownloads,
      'max_retry_attempts': maxRetryAttempts,
      'download_timeout_seconds': downloadTimeoutSeconds,
      'delete_after_expiry': deleteAfterExpiry,
      'default_expiry_days': defaultExpiryDays,
      'download_subtitles': downloadSubtitles,
      'download_thumbnails': downloadThumbnails,
      'download_path': downloadPath,
      'max_storage_gb': maxStorageGB,
      'pause_on_low_battery': pauseOnLowBattery,
      'low_battery_threshold': lowBatteryThreshold,
      'pause_on_low_storage': pauseOnLowStorage,
      'low_storage_threshold_mb': lowStorageThresholdMB,
      'last_updated': lastUpdated.toIso8601String(),
    };
  }

  DownloadSettingsModel copyWith({
    bool? autoDownloadEnabled,
    bool? wifiOnlyDownload,
    DownloadQuality? defaultQuality,
    int? maxConcurrentDownloads,
    int? maxRetryAttempts,
    int? downloadTimeoutSeconds,
    bool? deleteAfterExpiry,
    int? defaultExpiryDays,
    bool? downloadSubtitles,
    bool? downloadThumbnails,
    String? downloadPath,
    int? maxStorageGB,
    bool? pauseOnLowBattery,
    int? lowBatteryThreshold,
    bool? pauseOnLowStorage,
    int? lowStorageThresholdMB,
    DateTime? lastUpdated,
  }) {
    return DownloadSettingsModel(
      autoDownloadEnabled: autoDownloadEnabled ?? this.autoDownloadEnabled,
      wifiOnlyDownload: wifiOnlyDownload ?? this.wifiOnlyDownload,
      defaultQuality: defaultQuality ?? this.defaultQuality,
      maxConcurrentDownloads: maxConcurrentDownloads ?? this.maxConcurrentDownloads,
      maxRetryAttempts: maxRetryAttempts ?? this.maxRetryAttempts,
      downloadTimeoutSeconds: downloadTimeoutSeconds ?? this.downloadTimeoutSeconds,
      deleteAfterExpiry: deleteAfterExpiry ?? this.deleteAfterExpiry,
      defaultExpiryDays: defaultExpiryDays ?? this.defaultExpiryDays,
      downloadSubtitles: downloadSubtitles ?? this.downloadSubtitles,
      downloadThumbnails: downloadThumbnails ?? this.downloadThumbnails,
      downloadPath: downloadPath ?? this.downloadPath,
      maxStorageGB: maxStorageGB ?? this.maxStorageGB,
      pauseOnLowBattery: pauseOnLowBattery ?? this.pauseOnLowBattery,
      lowBatteryThreshold: lowBatteryThreshold ?? this.lowBatteryThreshold,
      pauseOnLowStorage: pauseOnLowStorage ?? this.pauseOnLowStorage,
      lowStorageThresholdMB: lowStorageThresholdMB ?? this.lowStorageThresholdMB,
      lastUpdated: lastUpdated ?? this.lastUpdated,
    );
  }

  @override
  List<Object?> get props => [
        autoDownloadEnabled,
        wifiOnlyDownload,
        defaultQuality,
        maxConcurrentDownloads,
        maxRetryAttempts,
        downloadTimeoutSeconds,
        deleteAfterExpiry,
        defaultExpiryDays,
        downloadSubtitles,
        downloadThumbnails,
        downloadPath,
        maxStorageGB,
        pauseOnLowBattery,
        lowBatteryThreshold,
        pauseOnLowStorage,
        lowStorageThresholdMB,
        lastUpdated,
      ];
}