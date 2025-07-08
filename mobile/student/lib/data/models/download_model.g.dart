// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'download_model.dart';

// **************************************************************************
// TypeAdapterGenerator
// **************************************************************************

class DownloadModelAdapter extends TypeAdapter<DownloadModel> {
  @override
  final int typeId = 60;

  @override
  DownloadModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return DownloadModel(
      id: fields[0] as String,
      userId: fields[1] as String,
      courseId: fields[2] as String,
      lessonId: fields[3] as String?,
      sectionId: fields[4] as String?,
      type: fields[5] as DownloadType,
      title: fields[6] as String,
      description: fields[7] as String?,
      url: fields[8] as String,
      localPath: fields[9] as String?,
      status: fields[10] as DownloadStatus,
      quality: fields[11] as DownloadQuality,
      totalBytes: fields[12] as int,
      downloadedBytes: fields[13] as int,
      progress: fields[14] as double,
      createdAt: fields[15] as DateTime,
      startedAt: fields[16] as DateTime?,
      completedAt: fields[17] as DateTime?,
      lastPausedAt: fields[18] as DateTime?,
      expiresAt: fields[19] as DateTime?,
      errorMessage: fields[20] as String?,
      retryCount: fields[21] as int,
      metadata: (fields[22] as Map?)?.cast<String, dynamic>(),
      dependencies: (fields[23] as List).cast<String>(),
      thumbnailUrl: fields[24] as String?,
      thumbnailPath: fields[25] as String?,
      duration: fields[26] as int,
      mimeType: fields[27] as String?,
      isAutoDownload: fields[28] as bool,
      priority: fields[29] as DownloadPriority,
    );
  }

  @override
  void write(BinaryWriter writer, DownloadModel obj) {
    writer
      ..writeByte(30)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.userId)
      ..writeByte(2)
      ..write(obj.courseId)
      ..writeByte(3)
      ..write(obj.lessonId)
      ..writeByte(4)
      ..write(obj.sectionId)
      ..writeByte(5)
      ..write(obj.type)
      ..writeByte(6)
      ..write(obj.title)
      ..writeByte(7)
      ..write(obj.description)
      ..writeByte(8)
      ..write(obj.url)
      ..writeByte(9)
      ..write(obj.localPath)
      ..writeByte(10)
      ..write(obj.status)
      ..writeByte(11)
      ..write(obj.quality)
      ..writeByte(12)
      ..write(obj.totalBytes)
      ..writeByte(13)
      ..write(obj.downloadedBytes)
      ..writeByte(14)
      ..write(obj.progress)
      ..writeByte(15)
      ..write(obj.createdAt)
      ..writeByte(16)
      ..write(obj.startedAt)
      ..writeByte(17)
      ..write(obj.completedAt)
      ..writeByte(18)
      ..write(obj.lastPausedAt)
      ..writeByte(19)
      ..write(obj.expiresAt)
      ..writeByte(20)
      ..write(obj.errorMessage)
      ..writeByte(21)
      ..write(obj.retryCount)
      ..writeByte(22)
      ..write(obj.metadata)
      ..writeByte(23)
      ..write(obj.dependencies)
      ..writeByte(24)
      ..write(obj.thumbnailUrl)
      ..writeByte(25)
      ..write(obj.thumbnailPath)
      ..writeByte(26)
      ..write(obj.duration)
      ..writeByte(27)
      ..write(obj.mimeType)
      ..writeByte(28)
      ..write(obj.isAutoDownload)
      ..writeByte(29)
      ..write(obj.priority);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is DownloadModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class DownloadBatchModelAdapter extends TypeAdapter<DownloadBatchModel> {
  @override
  final int typeId = 65;

  @override
  DownloadBatchModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return DownloadBatchModel(
      id: fields[0] as String,
      userId: fields[1] as String,
      title: fields[2] as String,
      description: fields[3] as String?,
      downloadIds: (fields[4] as List).cast<String>(),
      status: fields[5] as DownloadStatus,
      createdAt: fields[6] as DateTime,
      startedAt: fields[7] as DateTime?,
      completedAt: fields[8] as DateTime?,
      totalItems: fields[9] as int,
      completedItems: fields[10] as int,
      failedItems: fields[11] as int,
      progress: fields[12] as double,
      metadata: (fields[13] as Map?)?.cast<String, dynamic>(),
    );
  }

  @override
  void write(BinaryWriter writer, DownloadBatchModel obj) {
    writer
      ..writeByte(14)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.userId)
      ..writeByte(2)
      ..write(obj.title)
      ..writeByte(3)
      ..write(obj.description)
      ..writeByte(4)
      ..write(obj.downloadIds)
      ..writeByte(5)
      ..write(obj.status)
      ..writeByte(6)
      ..write(obj.createdAt)
      ..writeByte(7)
      ..write(obj.startedAt)
      ..writeByte(8)
      ..write(obj.completedAt)
      ..writeByte(9)
      ..write(obj.totalItems)
      ..writeByte(10)
      ..write(obj.completedItems)
      ..writeByte(11)
      ..write(obj.failedItems)
      ..writeByte(12)
      ..write(obj.progress)
      ..writeByte(13)
      ..write(obj.metadata);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is DownloadBatchModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class DownloadSettingsModelAdapter extends TypeAdapter<DownloadSettingsModel> {
  @override
  final int typeId = 66;

  @override
  DownloadSettingsModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return DownloadSettingsModel(
      autoDownloadEnabled: fields[0] as bool,
      wifiOnlyDownload: fields[1] as bool,
      defaultQuality: fields[2] as DownloadQuality,
      maxConcurrentDownloads: fields[3] as int,
      maxRetryAttempts: fields[4] as int,
      downloadTimeoutSeconds: fields[5] as int,
      deleteAfterExpiry: fields[6] as bool,
      defaultExpiryDays: fields[7] as int,
      downloadSubtitles: fields[8] as bool,
      downloadThumbnails: fields[9] as bool,
      downloadPath: fields[10] as String,
      maxStorageGB: fields[11] as int,
      pauseOnLowBattery: fields[12] as bool,
      lowBatteryThreshold: fields[13] as int,
      pauseOnLowStorage: fields[14] as bool,
      lowStorageThresholdMB: fields[15] as int,
      lastUpdated: fields[16] as DateTime,
    );
  }

  @override
  void write(BinaryWriter writer, DownloadSettingsModel obj) {
    writer
      ..writeByte(17)
      ..writeByte(0)
      ..write(obj.autoDownloadEnabled)
      ..writeByte(1)
      ..write(obj.wifiOnlyDownload)
      ..writeByte(2)
      ..write(obj.defaultQuality)
      ..writeByte(3)
      ..write(obj.maxConcurrentDownloads)
      ..writeByte(4)
      ..write(obj.maxRetryAttempts)
      ..writeByte(5)
      ..write(obj.downloadTimeoutSeconds)
      ..writeByte(6)
      ..write(obj.deleteAfterExpiry)
      ..writeByte(7)
      ..write(obj.defaultExpiryDays)
      ..writeByte(8)
      ..write(obj.downloadSubtitles)
      ..writeByte(9)
      ..write(obj.downloadThumbnails)
      ..writeByte(10)
      ..write(obj.downloadPath)
      ..writeByte(11)
      ..write(obj.maxStorageGB)
      ..writeByte(12)
      ..write(obj.pauseOnLowBattery)
      ..writeByte(13)
      ..write(obj.lowBatteryThreshold)
      ..writeByte(14)
      ..write(obj.pauseOnLowStorage)
      ..writeByte(15)
      ..write(obj.lowStorageThresholdMB)
      ..writeByte(16)
      ..write(obj.lastUpdated);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is DownloadSettingsModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class DownloadTypeAdapter extends TypeAdapter<DownloadType> {
  @override
  final int typeId = 61;

  @override
  DownloadType read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return DownloadType.video;
      case 1:
        return DownloadType.audio;
      case 2:
        return DownloadType.document;
      case 3:
        return DownloadType.image;
      case 4:
        return DownloadType.course;
      case 5:
        return DownloadType.lesson;
      case 6:
        return DownloadType.quiz;
      case 7:
        return DownloadType.assignment;
      case 8:
        return DownloadType.resource;
      case 9:
        return DownloadType.subtitle;
      default:
        return DownloadType.video;
    }
  }

  @override
  void write(BinaryWriter writer, DownloadType obj) {
    switch (obj) {
      case DownloadType.video:
        writer.writeByte(0);
        break;
      case DownloadType.audio:
        writer.writeByte(1);
        break;
      case DownloadType.document:
        writer.writeByte(2);
        break;
      case DownloadType.image:
        writer.writeByte(3);
        break;
      case DownloadType.course:
        writer.writeByte(4);
        break;
      case DownloadType.lesson:
        writer.writeByte(5);
        break;
      case DownloadType.quiz:
        writer.writeByte(6);
        break;
      case DownloadType.assignment:
        writer.writeByte(7);
        break;
      case DownloadType.resource:
        writer.writeByte(8);
        break;
      case DownloadType.subtitle:
        writer.writeByte(9);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is DownloadTypeAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class DownloadStatusAdapter extends TypeAdapter<DownloadStatus> {
  @override
  final int typeId = 62;

  @override
  DownloadStatus read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return DownloadStatus.pending;
      case 1:
        return DownloadStatus.queued;
      case 2:
        return DownloadStatus.downloading;
      case 3:
        return DownloadStatus.paused;
      case 4:
        return DownloadStatus.completed;
      case 5:
        return DownloadStatus.failed;
      case 6:
        return DownloadStatus.cancelled;
      case 7:
        return DownloadStatus.expired;
      default:
        return DownloadStatus.pending;
    }
  }

  @override
  void write(BinaryWriter writer, DownloadStatus obj) {
    switch (obj) {
      case DownloadStatus.pending:
        writer.writeByte(0);
        break;
      case DownloadStatus.queued:
        writer.writeByte(1);
        break;
      case DownloadStatus.downloading:
        writer.writeByte(2);
        break;
      case DownloadStatus.paused:
        writer.writeByte(3);
        break;
      case DownloadStatus.completed:
        writer.writeByte(4);
        break;
      case DownloadStatus.failed:
        writer.writeByte(5);
        break;
      case DownloadStatus.cancelled:
        writer.writeByte(6);
        break;
      case DownloadStatus.expired:
        writer.writeByte(7);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is DownloadStatusAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class DownloadQualityAdapter extends TypeAdapter<DownloadQuality> {
  @override
  final int typeId = 63;

  @override
  DownloadQuality read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return DownloadQuality.low;
      case 1:
        return DownloadQuality.medium;
      case 2:
        return DownloadQuality.high;
      case 3:
        return DownloadQuality.ultra;
      case 4:
        return DownloadQuality.auto;
      default:
        return DownloadQuality.low;
    }
  }

  @override
  void write(BinaryWriter writer, DownloadQuality obj) {
    switch (obj) {
      case DownloadQuality.low:
        writer.writeByte(0);
        break;
      case DownloadQuality.medium:
        writer.writeByte(1);
        break;
      case DownloadQuality.high:
        writer.writeByte(2);
        break;
      case DownloadQuality.ultra:
        writer.writeByte(3);
        break;
      case DownloadQuality.auto:
        writer.writeByte(4);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is DownloadQualityAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class DownloadPriorityAdapter extends TypeAdapter<DownloadPriority> {
  @override
  final int typeId = 64;

  @override
  DownloadPriority read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return DownloadPriority.low;
      case 1:
        return DownloadPriority.normal;
      case 2:
        return DownloadPriority.high;
      case 3:
        return DownloadPriority.urgent;
      default:
        return DownloadPriority.low;
    }
  }

  @override
  void write(BinaryWriter writer, DownloadPriority obj) {
    switch (obj) {
      case DownloadPriority.low:
        writer.writeByte(0);
        break;
      case DownloadPriority.normal:
        writer.writeByte(1);
        break;
      case DownloadPriority.high:
        writer.writeByte(2);
        break;
      case DownloadPriority.urgent:
        writer.writeByte(3);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is DownloadPriorityAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}
