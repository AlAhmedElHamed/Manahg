import 'package:json_annotation/json_annotation.dart';

part 'peer_interaction_model.g.dart';

enum GroupStatus {
  active,
  inactive,
  full,
}

enum SessionStatus {
  upcoming,
  active,
  completed,
  cancelled,
}

enum MeetingType {
  online,
  inPerson,
  hybrid,
}

enum ConnectionStatus {
  pending,
  accepted,
  blocked,
}

@JsonSerializable()
class StudyGroup {
  final String id;
  final String courseId;
  final String name;
  final String description;
  final String creatorId;
  final String creatorName;
  final int memberCount;
  final int maxMembers;
  final GroupStatus status;
  final MeetingType meetingType;
  final String preferredTimeSlot;
  final DateTime createdAt;
  final DateTime? updatedAt;
  final bool isJoined;
  final String subjects;
  final List<String> tags;
  final String? meetingLink;
  final String? location;
  final List<String>? memberIds;
  final Map<String, dynamic>? settings;

  const StudyGroup({
    required this.id,
    required this.courseId,
    required this.name,
    required this.description,
    required this.creatorId,
    required this.creatorName,
    required this.memberCount,
    required this.maxMembers,
    required this.status,
    required this.meetingType,
    required this.preferredTimeSlot,
    required this.createdAt,
    this.updatedAt,
    required this.isJoined,
    required this.subjects,
    required this.tags,
    this.meetingLink,
    this.location,
    this.memberIds,
    this.settings,
  });

  StudyGroup copyWith({
    String? id,
    String? courseId,
    String? name,
    String? description,
    String? creatorId,
    String? creatorName,
    int? memberCount,
    int? maxMembers,
    GroupStatus? status,
    MeetingType? meetingType,
    String? preferredTimeSlot,
    DateTime? createdAt,
    DateTime? updatedAt,
    bool? isJoined,
    String? subjects,
    List<String>? tags,
    String? meetingLink,
    String? location,
    List<String>? memberIds,
    Map<String, dynamic>? settings,
  }) {
    return StudyGroup(
      id: id ?? this.id,
      courseId: courseId ?? this.courseId,
      name: name ?? this.name,
      description: description ?? this.description,
      creatorId: creatorId ?? this.creatorId,
      creatorName: creatorName ?? this.creatorName,
      memberCount: memberCount ?? this.memberCount,
      maxMembers: maxMembers ?? this.maxMembers,
      status: status ?? this.status,
      meetingType: meetingType ?? this.meetingType,
      preferredTimeSlot: preferredTimeSlot ?? this.preferredTimeSlot,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      isJoined: isJoined ?? this.isJoined,
      subjects: subjects ?? this.subjects,
      tags: tags ?? this.tags,
      meetingLink: meetingLink ?? this.meetingLink,
      location: location ?? this.location,
      memberIds: memberIds ?? this.memberIds,
      settings: settings ?? this.settings,
    );
  }

  factory StudyGroup.fromJson(Map<String, dynamic> json) =>
      _$StudyGroupFromJson(json);

  Map<String, dynamic> toJson() => _$StudyGroupToJson(this);

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is StudyGroup && other.id == id;
  }

  @override
  int get hashCode => id.hashCode;

  @override
  String toString() {
    return 'StudyGroup(id: $id, name: $name, memberCount: $memberCount, status: $status)';
  }
}

@JsonSerializable()
class StudySession {
  final String id;
  final String? groupId;
  final String title;
  final String description;
  final String organizerId;
  final String organizerName;
  final DateTime scheduledAt;
  final int duration; // in minutes
  final int participantCount;
  final int maxParticipants;
  final SessionStatus status;
  final MeetingType meetingType;
  final String subject;
  final bool isJoined;
  final String? meetingLink;
  final String? location;
  final List<String>? participantIds;
  final DateTime? startedAt;
  final DateTime? endedAt;
  final Map<String, dynamic>? sessionData;
  final List<String>? materials;
  final String? recordingUrl;

  const StudySession({
    required this.id,
    this.groupId,
    required this.title,
    required this.description,
    required this.organizerId,
    required this.organizerName,
    required this.scheduledAt,
    required this.duration,
    required this.participantCount,
    required this.maxParticipants,
    required this.status,
    required this.meetingType,
    required this.subject,
    required this.isJoined,
    this.meetingLink,
    this.location,
    this.participantIds,
    this.startedAt,
    this.endedAt,
    this.sessionData,
    this.materials,
    this.recordingUrl,
  });

  StudySession copyWith({
    String? id,
    String? groupId,
    String? title,
    String? description,
    String? organizerId,
    String? organizerName,
    DateTime? scheduledAt,
    int? duration,
    int? participantCount,
    int? maxParticipants,
    SessionStatus? status,
    MeetingType? meetingType,
    String? subject,
    bool? isJoined,
    String? meetingLink,
    String? location,
    List<String>? participantIds,
    DateTime? startedAt,
    DateTime? endedAt,
    Map<String, dynamic>? sessionData,
    List<String>? materials,
    String? recordingUrl,
  }) {
    return StudySession(
      id: id ?? this.id,
      groupId: groupId ?? this.groupId,
      title: title ?? this.title,
      description: description ?? this.description,
      organizerId: organizerId ?? this.organizerId,
      organizerName: organizerName ?? this.organizerName,
      scheduledAt: scheduledAt ?? this.scheduledAt,
      duration: duration ?? this.duration,
      participantCount: participantCount ?? this.participantCount,
      maxParticipants: maxParticipants ?? this.maxParticipants,
      status: status ?? this.status,
      meetingType: meetingType ?? this.meetingType,
      subject: subject ?? this.subject,
      isJoined: isJoined ?? this.isJoined,
      meetingLink: meetingLink ?? this.meetingLink,
      location: location ?? this.location,
      participantIds: participantIds ?? this.participantIds,
      startedAt: startedAt ?? this.startedAt,
      endedAt: endedAt ?? this.endedAt,
      sessionData: sessionData ?? this.sessionData,
      materials: materials ?? this.materials,
      recordingUrl: recordingUrl ?? this.recordingUrl,
    );
  }

  factory StudySession.fromJson(Map<String, dynamic> json) =>
      _$StudySessionFromJson(json);

  Map<String, dynamic> toJson() => _$StudySessionToJson(this);

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is StudySession && other.id == id;
  }

  @override
  int get hashCode => id.hashCode;

  @override
  String toString() {
    return 'StudySession(id: $id, title: $title, scheduledAt: $scheduledAt, status: $status)';
  }
}

@JsonSerializable()
class PeerConnection {
  final String id;
  final String peerId;
  final String peerName;
  final String? peerAvatar;
  final List<String> commonCourses;
  final int studyScore;
  final String preferredStudyTime;
  final DateTime connectionDate;
  final bool isOnline;
  final int mutualConnections;
  final ConnectionStatus status;
  final String? bio;
  final List<String>? interests;
  final Map<String, dynamic>? studyPreferences;
  final DateTime? lastActiveAt;
  final int? responseTime; // in minutes
  final double? compatibilityScore;

  const PeerConnection({
    required this.id,
    required this.peerId,
    required this.peerName,
    this.peerAvatar,
    required this.commonCourses,
    required this.studyScore,
    required this.preferredStudyTime,
    required this.connectionDate,
    required this.isOnline,
    required this.mutualConnections,
    this.status = ConnectionStatus.accepted,
    this.bio,
    this.interests,
    this.studyPreferences,
    this.lastActiveAt,
    this.responseTime,
    this.compatibilityScore,
  });

  PeerConnection copyWith({
    String? id,
    String? peerId,
    String? peerName,
    String? peerAvatar,
    List<String>? commonCourses,
    int? studyScore,
    String? preferredStudyTime,
    DateTime? connectionDate,
    bool? isOnline,
    int? mutualConnections,
    ConnectionStatus? status,
    String? bio,
    List<String>? interests,
    Map<String, dynamic>? studyPreferences,
    DateTime? lastActiveAt,
    int? responseTime,
    double? compatibilityScore,
  }) {
    return PeerConnection(
      id: id ?? this.id,
      peerId: peerId ?? this.peerId,
      peerName: peerName ?? this.peerName,
      peerAvatar: peerAvatar ?? this.peerAvatar,
      commonCourses: commonCourses ?? this.commonCourses,
      studyScore: studyScore ?? this.studyScore,
      preferredStudyTime: preferredStudyTime ?? this.preferredStudyTime,
      connectionDate: connectionDate ?? this.connectionDate,
      isOnline: isOnline ?? this.isOnline,
      mutualConnections: mutualConnections ?? this.mutualConnections,
      status: status ?? this.status,
      bio: bio ?? this.bio,
      interests: interests ?? this.interests,
      studyPreferences: studyPreferences ?? this.studyPreferences,
      lastActiveAt: lastActiveAt ?? this.lastActiveAt,
      responseTime: responseTime ?? this.responseTime,
      compatibilityScore: compatibilityScore ?? this.compatibilityScore,
    );
  }

  factory PeerConnection.fromJson(Map<String, dynamic> json) =>
      _$PeerConnectionFromJson(json);

  Map<String, dynamic> toJson() => _$PeerConnectionToJson(this);

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is PeerConnection && other.id == id;
  }

  @override
  int get hashCode => id.hashCode;

  @override
  String toString() {
    return 'PeerConnection(id: $id, peerName: $peerName, studyScore: $studyScore)';
  }
}

@JsonSerializable()
class GroupMember {
  final String id;
  final String userId;
  final String userName;
  final String? userAvatar;
  final String role; // 'creator', 'moderator', 'member'
  final DateTime joinedAt;
  final bool isActive;
  final int contributionScore;
  final DateTime? lastActiveAt;
  final Map<String, dynamic>? permissions;

  const GroupMember({
    required this.id,
    required this.userId,
    required this.userName,
    this.userAvatar,
    required this.role,
    required this.joinedAt,
    required this.isActive,
    required this.contributionScore,
    this.lastActiveAt,
    this.permissions,
  });

  GroupMember copyWith({
    String? id,
    String? userId,
    String? userName,
    String? userAvatar,
    String? role,
    DateTime? joinedAt,
    bool? isActive,
    int? contributionScore,
    DateTime? lastActiveAt,
    Map<String, dynamic>? permissions,
  }) {
    return GroupMember(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      userName: userName ?? this.userName,
      userAvatar: userAvatar ?? this.userAvatar,
      role: role ?? this.role,
      joinedAt: joinedAt ?? this.joinedAt,
      isActive: isActive ?? this.isActive,
      contributionScore: contributionScore ?? this.contributionScore,
      lastActiveAt: lastActiveAt ?? this.lastActiveAt,
      permissions: permissions ?? this.permissions,
    );
  }

  factory GroupMember.fromJson(Map<String, dynamic> json) =>
      _$GroupMemberFromJson(json);

  Map<String, dynamic> toJson() => _$GroupMemberToJson(this);

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is GroupMember && other.id == id;
  }

  @override
  int get hashCode => id.hashCode;
}

@JsonSerializable()
class SessionParticipant {
  final String id;
  final String userId;
  final String userName;
  final String? userAvatar;
  final DateTime joinedAt;
  final DateTime? leftAt;
  final int participationScore;
  final bool isMuted;
  final bool hasVideo;
  final String role; // 'organizer', 'participant'
  final Map<String, dynamic>? sessionData;

  const SessionParticipant({
    required this.id,
    required this.userId,
    required this.userName,
    this.userAvatar,
    required this.joinedAt,
    this.leftAt,
    required this.participationScore,
    required this.isMuted,
    required this.hasVideo,
    required this.role,
    this.sessionData,
  });

  SessionParticipant copyWith({
    String? id,
    String? userId,
    String? userName,
    String? userAvatar,
    DateTime? joinedAt,
    DateTime? leftAt,
    int? participationScore,
    bool? isMuted,
    bool? hasVideo,
    String? role,
    Map<String, dynamic>? sessionData,
  }) {
    return SessionParticipant(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      userName: userName ?? this.userName,
      userAvatar: userAvatar ?? this.userAvatar,
      joinedAt: joinedAt ?? this.joinedAt,
      leftAt: leftAt ?? this.leftAt,
      participationScore: participationScore ?? this.participationScore,
      isMuted: isMuted ?? this.isMuted,
      hasVideo: hasVideo ?? this.hasVideo,
      role: role ?? this.role,
      sessionData: sessionData ?? this.sessionData,
    );
  }

  factory SessionParticipant.fromJson(Map<String, dynamic> json) =>
      _$SessionParticipantFromJson(json);

  Map<String, dynamic> toJson() => _$SessionParticipantToJson(this);

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is SessionParticipant && other.id == id;
  }

  @override
  int get hashCode => id.hashCode;
}

@JsonSerializable()
class StudyGroupInvitation {
  final String id;
  final String groupId;
  final String groupName;
  final String inviterId;
  final String inviterName;
  final String inviteeId;
  final String inviteeName;
  final DateTime createdAt;
  final DateTime? respondedAt;
  final String status; // 'pending', 'accepted', 'declined', 'expired'
  final String? message;
  final DateTime? expiresAt;

  const StudyGroupInvitation({
    required this.id,
    required this.groupId,
    required this.groupName,
    required this.inviterId,
    required this.inviterName,
    required this.inviteeId,
    required this.inviteeName,
    required this.createdAt,
    this.respondedAt,
    required this.status,
    this.message,
    this.expiresAt,
  });

  StudyGroupInvitation copyWith({
    String? id,
    String? groupId,
    String? groupName,
    String? inviterId,
    String? inviterName,
    String? inviteeId,
    String? inviteeName,
    DateTime? createdAt,
    DateTime? respondedAt,
    String? status,
    String? message,
    DateTime? expiresAt,
  }) {
    return StudyGroupInvitation(
      id: id ?? this.id,
      groupId: groupId ?? this.groupId,
      groupName: groupName ?? this.groupName,
      inviterId: inviterId ?? this.inviterId,
      inviterName: inviterName ?? this.inviterName,
      inviteeId: inviteeId ?? this.inviteeId,
      inviteeName: inviteeName ?? this.inviteeName,
      createdAt: createdAt ?? this.createdAt,
      respondedAt: respondedAt ?? this.respondedAt,
      status: status ?? this.status,
      message: message ?? this.message,
      expiresAt: expiresAt ?? this.expiresAt,
    );
  }

  factory StudyGroupInvitation.fromJson(Map<String, dynamic> json) =>
      _$StudyGroupInvitationFromJson(json);

  Map<String, dynamic> toJson() => _$StudyGroupInvitationToJson(this);

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is StudyGroupInvitation && other.id == id;
  }

  @override
  int get hashCode => id.hashCode;
}

@JsonSerializable()
class PeerInteractionStats {
  final int totalGroups;
  final int activeGroups;
  final int totalSessions;
  final int attendedSessions;
  final int totalConnections;
  final int activeConnections;
  final double averageSessionDuration;
  final int totalStudyHours;
  final double collaborationScore;
  final Map<String, int> subjectBreakdown;
  final DateTime lastUpdated;

  const PeerInteractionStats({
    required this.totalGroups,
    required this.activeGroups,
    required this.totalSessions,
    required this.attendedSessions,
    required this.totalConnections,
    required this.activeConnections,
    required this.averageSessionDuration,
    required this.totalStudyHours,
    required this.collaborationScore,
    required this.subjectBreakdown,
    required this.lastUpdated,
  });

  PeerInteractionStats copyWith({
    int? totalGroups,
    int? activeGroups,
    int? totalSessions,
    int? attendedSessions,
    int? totalConnections,
    int? activeConnections,
    double? averageSessionDuration,
    int? totalStudyHours,
    double? collaborationScore,
    Map<String, int>? subjectBreakdown,
    DateTime? lastUpdated,
  }) {
    return PeerInteractionStats(
      totalGroups: totalGroups ?? this.totalGroups,
      activeGroups: activeGroups ?? this.activeGroups,
      totalSessions: totalSessions ?? this.totalSessions,
      attendedSessions: attendedSessions ?? this.attendedSessions,
      totalConnections: totalConnections ?? this.totalConnections,
      activeConnections: activeConnections ?? this.activeConnections,
      averageSessionDuration: averageSessionDuration ?? this.averageSessionDuration,
      totalStudyHours: totalStudyHours ?? this.totalStudyHours,
      collaborationScore: collaborationScore ?? this.collaborationScore,
      subjectBreakdown: subjectBreakdown ?? this.subjectBreakdown,
      lastUpdated: lastUpdated ?? this.lastUpdated,
    );
  }

  factory PeerInteractionStats.fromJson(Map<String, dynamic> json) =>
      _$PeerInteractionStatsFromJson(json);

  Map<String, dynamic> toJson() => _$PeerInteractionStatsToJson(this);

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is PeerInteractionStats && other.lastUpdated == lastUpdated;
  }

  @override
  int get hashCode => lastUpdated.hashCode;
}

@JsonSerializable()
class PeerInteractionFilter {
  final String? courseId;
  final List<String>? subjects;
  final GroupStatus? groupStatus;
  final SessionStatus? sessionStatus;
  final MeetingType? meetingType;
  final String? timeSlot;
  final bool? isJoined;
  final DateTime? startDate;
  final DateTime? endDate;
  final String? searchQuery;
  final String? sortBy;
  final bool ascending;

  const PeerInteractionFilter({
    this.courseId,
    this.subjects,
    this.groupStatus,
    this.sessionStatus,
    this.meetingType,
    this.timeSlot,
    this.isJoined,
    this.startDate,
    this.endDate,
    this.searchQuery,
    this.sortBy,
    this.ascending = true,
  });

  PeerInteractionFilter copyWith({
    String? courseId,
    List<String>? subjects,
    GroupStatus? groupStatus,
    SessionStatus? sessionStatus,
    MeetingType? meetingType,
    String? timeSlot,
    bool? isJoined,
    DateTime? startDate,
    DateTime? endDate,
    String? searchQuery,
    String? sortBy,
    bool? ascending,
  }) {
    return PeerInteractionFilter(
      courseId: courseId ?? this.courseId,
      subjects: subjects ?? this.subjects,
      groupStatus: groupStatus ?? this.groupStatus,
      sessionStatus: sessionStatus ?? this.sessionStatus,
      meetingType: meetingType ?? this.meetingType,
      timeSlot: timeSlot ?? this.timeSlot,
      isJoined: isJoined ?? this.isJoined,
      startDate: startDate ?? this.startDate,
      endDate: endDate ?? this.endDate,
      searchQuery: searchQuery ?? this.searchQuery,
      sortBy: sortBy ?? this.sortBy,
      ascending: ascending ?? this.ascending,
    );
  }

  factory PeerInteractionFilter.fromJson(Map<String, dynamic> json) =>
      _$PeerInteractionFilterFromJson(json);

  Map<String, dynamic> toJson() => _$PeerInteractionFilterToJson(this);

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is PeerInteractionFilter &&
        other.courseId == courseId &&
        other.groupStatus == groupStatus &&
        other.sessionStatus == sessionStatus &&
        other.searchQuery == searchQuery;
  }

  @override
  int get hashCode => Object.hash(
        courseId,
        groupStatus,
        sessionStatus,
        searchQuery,
      );
}