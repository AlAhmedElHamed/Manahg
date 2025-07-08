enum MessageType {
  text,
  image,
  file,
  voice,
  video,
  system,
}

enum AnnouncementPriority {
  low,
  normal,
  high,
  urgent,
}

enum AttachmentType {
  document,
  image,
  video,
  audio,
  other,
}

enum ForumCategory {
  general,
  courseHelp,
  technical,
  announcements,
}

enum ConversationType {
  direct,
  group,
  broadcast,
}

class Message {
  final String id;
  final String conversationId;
  final String senderId;
  final String senderName;
  final String? senderAvatar;
  final String content;
  final DateTime timestamp;
  final bool isRead;
  final MessageType messageType;
  final String? attachmentUrl;
  final String? attachmentName;
  final int? attachmentSize;
  final String? replyToMessageId;
  final Map<String, dynamic>? metadata;

  const Message({
    required this.id,
    required this.conversationId,
    required this.senderId,
    required this.senderName,
    this.senderAvatar,
    required this.content,
    required this.timestamp,
    required this.isRead,
    required this.messageType,
    this.attachmentUrl,
    this.attachmentName,
    this.attachmentSize,
    this.replyToMessageId,
    this.metadata,
  });

  Message copyWith({
    String? id,
    String? conversationId,
    String? senderId,
    String? senderName,
    String? senderAvatar,
    String? content,
    DateTime? timestamp,
    bool? isRead,
    MessageType? messageType,
    String? attachmentUrl,
    String? attachmentName,
    int? attachmentSize,
    String? replyToMessageId,
    Map<String, dynamic>? metadata,
  }) {
    return Message(
      id: id ?? this.id,
      conversationId: conversationId ?? this.conversationId,
      senderId: senderId ?? this.senderId,
      senderName: senderName ?? this.senderName,
      senderAvatar: senderAvatar ?? this.senderAvatar,
      content: content ?? this.content,
      timestamp: timestamp ?? this.timestamp,
      isRead: isRead ?? this.isRead,
      messageType: messageType ?? this.messageType,
      attachmentUrl: attachmentUrl ?? this.attachmentUrl,
      attachmentName: attachmentName ?? this.attachmentName,
      attachmentSize: attachmentSize ?? this.attachmentSize,
      replyToMessageId: replyToMessageId ?? this.replyToMessageId,
      metadata: metadata ?? this.metadata,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'conversationId': conversationId,
      'senderId': senderId,
      'senderName': senderName,
      'senderAvatar': senderAvatar,
      'content': content,
      'timestamp': timestamp.toIso8601String(),
      'isRead': isRead,
      'messageType': messageType.toString().split('.').last,
      'attachmentUrl': attachmentUrl,
      'attachmentName': attachmentName,
      'attachmentSize': attachmentSize,
      'replyToMessageId': replyToMessageId,
      'metadata': metadata,
    };
  }

  factory Message.fromJson(Map<String, dynamic> json) {
    return Message(
      id: json['id'],
      conversationId: json['conversationId'],
      senderId: json['senderId'],
      senderName: json['senderName'],
      senderAvatar: json['senderAvatar'],
      content: json['content'],
      timestamp: DateTime.parse(json['timestamp']),
      isRead: json['isRead'],
      messageType: MessageType.values.firstWhere(
        (e) => e.toString().split('.').last == json['messageType'],
      ),
      attachmentUrl: json['attachmentUrl'],
      attachmentName: json['attachmentName'],
      attachmentSize: json['attachmentSize'],
      replyToMessageId: json['replyToMessageId'],
      metadata: json['metadata'],
    );
  }
}

class Conversation {
  final String id;
  final String participantId;
  final String participantName;
  final String? participantAvatar;
  final String lastMessage;
  final DateTime lastMessageTime;
  final bool hasUnreadMessages;
  final int unreadCount;
  final bool isGroup;
  final bool isPinned;
  final int participantCount;
  final ConversationType type;
  final String? courseId;
  final List<String>? participantIds;
  final Map<String, dynamic>? metadata;

  const Conversation({
    required this.id,
    required this.participantId,
    required this.participantName,
    this.participantAvatar,
    required this.lastMessage,
    required this.lastMessageTime,
    required this.hasUnreadMessages,
    required this.unreadCount,
    required this.isGroup,
    required this.isPinned,
    required this.participantCount,
    this.type = ConversationType.direct,
    this.courseId,
    this.participantIds,
    this.metadata,
  });

  Conversation copyWith({
    String? id,
    String? participantId,
    String? participantName,
    String? participantAvatar,
    String? lastMessage,
    DateTime? lastMessageTime,
    bool? hasUnreadMessages,
    int? unreadCount,
    bool? isGroup,
    bool? isPinned,
    int? participantCount,
    ConversationType? type,
    String? courseId,
    List<String>? participantIds,
    Map<String, dynamic>? metadata,
  }) {
    return Conversation(
      id: id ?? this.id,
      participantId: participantId ?? this.participantId,
      participantName: participantName ?? this.participantName,
      participantAvatar: participantAvatar ?? this.participantAvatar,
      lastMessage: lastMessage ?? this.lastMessage,
      lastMessageTime: lastMessageTime ?? this.lastMessageTime,
      hasUnreadMessages: hasUnreadMessages ?? this.hasUnreadMessages,
      unreadCount: unreadCount ?? this.unreadCount,
      isGroup: isGroup ?? this.isGroup,
      isPinned: isPinned ?? this.isPinned,
      participantCount: participantCount ?? this.participantCount,
      type: type ?? this.type,
      courseId: courseId ?? this.courseId,
      participantIds: participantIds ?? this.participantIds,
      metadata: metadata ?? this.metadata,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'participantId': participantId,
      'participantName': participantName,
      'participantAvatar': participantAvatar,
      'lastMessage': lastMessage,
      'lastMessageTime': lastMessageTime.toIso8601String(),
      'hasUnreadMessages': hasUnreadMessages,
      'unreadCount': unreadCount,
      'isGroup': isGroup,
      'isPinned': isPinned,
      'participantCount': participantCount,
      'type': type.toString().split('.').last,
      'courseId': courseId,
      'participantIds': participantIds,
      'metadata': metadata,
    };
  }

  factory Conversation.fromJson(Map<String, dynamic> json) {
    return Conversation(
      id: json['id'],
      participantId: json['participantId'],
      participantName: json['participantName'],
      participantAvatar: json['participantAvatar'],
      lastMessage: json['lastMessage'],
      lastMessageTime: DateTime.parse(json['lastMessageTime']),
      hasUnreadMessages: json['hasUnreadMessages'],
      unreadCount: json['unreadCount'],
      isGroup: json['isGroup'],
      isPinned: json['isPinned'],
      participantCount: json['participantCount'],
      type: ConversationType.values.firstWhere(
        (e) => e.toString().split('.').last == (json['type'] ?? 'direct'),
        orElse: () => ConversationType.direct,
      ),
      courseId: json['courseId'],
      participantIds: json['participantIds']?.cast<String>(),
      metadata: json['metadata'],
    );
  }
}

class Announcement {
  final String id;
  final String title;
  final String content;
  final String authorId;
  final String authorName;
  final String? authorAvatar;
  final AnnouncementPriority priority;
  final DateTime createdAt;
  final DateTime? updatedAt;
  final bool isRead;
  final List<AnnouncementAttachment> attachments;
  final String? courseId;
  final List<String>? targetAudience;
  final DateTime? expiresAt;
  final Map<String, dynamic>? metadata;

  const Announcement({
    required this.id,
    required this.title,
    required this.content,
    required this.authorId,
    required this.authorName,
    this.authorAvatar,
    required this.priority,
    required this.createdAt,
    this.updatedAt,
    required this.isRead,
    required this.attachments,
    this.courseId,
    this.targetAudience,
    this.expiresAt,
    this.metadata,
  });

  Announcement copyWith({
    String? id,
    String? title,
    String? content,
    String? authorId,
    String? authorName,
    String? authorAvatar,
    AnnouncementPriority? priority,
    DateTime? createdAt,
    DateTime? updatedAt,
    bool? isRead,
    List<AnnouncementAttachment>? attachments,
    String? courseId,
    List<String>? targetAudience,
    DateTime? expiresAt,
    Map<String, dynamic>? metadata,
  }) {
    return Announcement(
      id: id ?? this.id,
      title: title ?? this.title,
      content: content ?? this.content,
      authorId: authorId ?? this.authorId,
      authorName: authorName ?? this.authorName,
      authorAvatar: authorAvatar ?? this.authorAvatar,
      priority: priority ?? this.priority,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      isRead: isRead ?? this.isRead,
      attachments: attachments ?? this.attachments,
      courseId: courseId ?? this.courseId,
      targetAudience: targetAudience ?? this.targetAudience,
      expiresAt: expiresAt ?? this.expiresAt,
      metadata: metadata ?? this.metadata,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'content': content,
      'authorId': authorId,
      'authorName': authorName,
      'authorAvatar': authorAvatar,
      'priority': priority.toString().split('.').last,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt?.toIso8601String(),
      'isRead': isRead,
      'attachments': attachments.map((a) => a.toJson()).toList(),
      'courseId': courseId,
      'targetAudience': targetAudience,
      'expiresAt': expiresAt?.toIso8601String(),
      'metadata': metadata,
    };
  }

  factory Announcement.fromJson(Map<String, dynamic> json) {
    return Announcement(
      id: json['id'],
      title: json['title'],
      content: json['content'],
      authorId: json['authorId'],
      authorName: json['authorName'],
      authorAvatar: json['authorAvatar'],
      priority: AnnouncementPriority.values.firstWhere(
        (e) => e.toString().split('.').last == json['priority'],
      ),
      createdAt: DateTime.parse(json['createdAt']),
      updatedAt: json['updatedAt'] != null 
          ? DateTime.parse(json['updatedAt']) 
          : null,
      isRead: json['isRead'],
      attachments: (json['attachments'] as List<dynamic>? ?? [])
          .map((a) => AnnouncementAttachment.fromJson(a))
          .toList(),
      courseId: json['courseId'],
      targetAudience: json['targetAudience']?.cast<String>(),
      expiresAt: json['expiresAt'] != null 
          ? DateTime.parse(json['expiresAt']) 
          : null,
      metadata: json['metadata'],
    );
  }
}

class AnnouncementAttachment {
  final String id;
  final String name;
  final AttachmentType type;
  final String url;
  final int size;
  final String? mimeType;
  final String? thumbnailUrl;

  const AnnouncementAttachment({
    required this.id,
    required this.name,
    required this.type,
    required this.url,
    required this.size,
    this.mimeType,
    this.thumbnailUrl,
  });

  AnnouncementAttachment copyWith({
    String? id,
    String? name,
    AttachmentType? type,
    String? url,
    int? size,
    String? mimeType,
    String? thumbnailUrl,
  }) {
    return AnnouncementAttachment(
      id: id ?? this.id,
      name: name ?? this.name,
      type: type ?? this.type,
      url: url ?? this.url,
      size: size ?? this.size,
      mimeType: mimeType ?? this.mimeType,
      thumbnailUrl: thumbnailUrl ?? this.thumbnailUrl,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'type': type.toString().split('.').last,
      'url': url,
      'size': size,
      'mimeType': mimeType,
      'thumbnailUrl': thumbnailUrl,
    };
  }

  factory AnnouncementAttachment.fromJson(Map<String, dynamic> json) {
    return AnnouncementAttachment(
      id: json['id'],
      name: json['name'],
      type: AttachmentType.values.firstWhere(
        (e) => e.toString().split('.').last == json['type'],
      ),
      url: json['url'],
      size: json['size'],
      mimeType: json['mimeType'],
      thumbnailUrl: json['thumbnailUrl'],
    );
  }
}

class ForumTopic {
  final String id;
  final String title;
  final String description;
  final ForumCategory category;
  final String authorId;
  final String authorName;
  final String? authorAvatar;
  final DateTime createdAt;
  final DateTime? updatedAt;
  final int replyCount;
  final int viewCount;
  final DateTime? lastReplyAt;
  final String? lastReplyAuthor;
  final bool isPinned;
  final bool isLocked;
  final String? courseId;
  final List<String>? tags;
  final Map<String, dynamic>? metadata;

  const ForumTopic({
    required this.id,
    required this.title,
    required this.description,
    required this.category,
    required this.authorId,
    required this.authorName,
    this.authorAvatar,
    required this.createdAt,
    this.updatedAt,
    required this.replyCount,
    required this.viewCount,
    this.lastReplyAt,
    this.lastReplyAuthor,
    required this.isPinned,
    required this.isLocked,
    this.courseId,
    this.tags,
    this.metadata,
  });

  ForumTopic copyWith({
    String? id,
    String? title,
    String? description,
    ForumCategory? category,
    String? authorId,
    String? authorName,
    String? authorAvatar,
    DateTime? createdAt,
    DateTime? updatedAt,
    int? replyCount,
    int? viewCount,
    DateTime? lastReplyAt,
    String? lastReplyAuthor,
    bool? isPinned,
    bool? isLocked,
    String? courseId,
    List<String>? tags,
    Map<String, dynamic>? metadata,
  }) {
    return ForumTopic(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      category: category ?? this.category,
      authorId: authorId ?? this.authorId,
      authorName: authorName ?? this.authorName,
      authorAvatar: authorAvatar ?? this.authorAvatar,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      replyCount: replyCount ?? this.replyCount,
      viewCount: viewCount ?? this.viewCount,
      lastReplyAt: lastReplyAt ?? this.lastReplyAt,
      lastReplyAuthor: lastReplyAuthor ?? this.lastReplyAuthor,
      isPinned: isPinned ?? this.isPinned,
      isLocked: isLocked ?? this.isLocked,
      courseId: courseId ?? this.courseId,
      tags: tags ?? this.tags,
      metadata: metadata ?? this.metadata,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'category': category.toString().split('.').last,
      'authorId': authorId,
      'authorName': authorName,
      'authorAvatar': authorAvatar,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt?.toIso8601String(),
      'replyCount': replyCount,
      'viewCount': viewCount,
      'lastReplyAt': lastReplyAt?.toIso8601String(),
      'lastReplyAuthor': lastReplyAuthor,
      'isPinned': isPinned,
      'isLocked': isLocked,
      'courseId': courseId,
      'tags': tags,
      'metadata': metadata,
    };
  }

  factory ForumTopic.fromJson(Map<String, dynamic> json) {
    return ForumTopic(
      id: json['id'],
      title: json['title'],
      description: json['description'],
      category: ForumCategory.values.firstWhere(
        (e) => e.toString().split('.').last == json['category'],
      ),
      authorId: json['authorId'],
      authorName: json['authorName'],
      authorAvatar: json['authorAvatar'],
      createdAt: DateTime.parse(json['createdAt']),
      updatedAt: json['updatedAt'] != null 
          ? DateTime.parse(json['updatedAt']) 
          : null,
      replyCount: json['replyCount'],
      viewCount: json['viewCount'],
      lastReplyAt: json['lastReplyAt'] != null 
          ? DateTime.parse(json['lastReplyAt']) 
          : null,
      lastReplyAuthor: json['lastReplyAuthor'],
      isPinned: json['isPinned'],
      isLocked: json['isLocked'],
      courseId: json['courseId'],
      tags: json['tags']?.cast<String>(),
      metadata: json['metadata'],
    );
  }
}

class ForumReply {
  final String id;
  final String topicId;
  final String? parentReplyId;
  final String content;
  final String authorId;
  final String authorName;
  final String? authorAvatar;
  final DateTime createdAt;
  final DateTime? updatedAt;
  final int likes;
  final bool isLiked;
  final List<AnnouncementAttachment> attachments;
  final bool isDeleted;
  final Map<String, dynamic>? metadata;

  const ForumReply({
    required this.id,
    required this.topicId,
    this.parentReplyId,
    required this.content,
    required this.authorId,
    required this.authorName,
    this.authorAvatar,
    required this.createdAt,
    this.updatedAt,
    required this.likes,
    required this.isLiked,
    required this.attachments,
    required this.isDeleted,
    this.metadata,
  });

  ForumReply copyWith({
    String? id,
    String? topicId,
    String? parentReplyId,
    String? content,
    String? authorId,
    String? authorName,
    String? authorAvatar,
    DateTime? createdAt,
    DateTime? updatedAt,
    int? likes,
    bool? isLiked,
    List<AnnouncementAttachment>? attachments,
    bool? isDeleted,
    Map<String, dynamic>? metadata,
  }) {
    return ForumReply(
      id: id ?? this.id,
      topicId: topicId ?? this.topicId,
      parentReplyId: parentReplyId ?? this.parentReplyId,
      content: content ?? this.content,
      authorId: authorId ?? this.authorId,
      authorName: authorName ?? this.authorName,
      authorAvatar: authorAvatar ?? this.authorAvatar,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      likes: likes ?? this.likes,
      isLiked: isLiked ?? this.isLiked,
      attachments: attachments ?? this.attachments,
      isDeleted: isDeleted ?? this.isDeleted,
      metadata: metadata ?? this.metadata,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'topicId': topicId,
      'parentReplyId': parentReplyId,
      'content': content,
      'authorId': authorId,
      'authorName': authorName,
      'authorAvatar': authorAvatar,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt?.toIso8601String(),
      'likes': likes,
      'isLiked': isLiked,
      'attachments': attachments.map((a) => a.toJson()).toList(),
      'isDeleted': isDeleted,
      'metadata': metadata,
    };
  }

  factory ForumReply.fromJson(Map<String, dynamic> json) {
    return ForumReply(
      id: json['id'],
      topicId: json['topicId'],
      parentReplyId: json['parentReplyId'],
      content: json['content'],
      authorId: json['authorId'],
      authorName: json['authorName'],
      authorAvatar: json['authorAvatar'],
      createdAt: DateTime.parse(json['createdAt']),
      updatedAt: json['updatedAt'] != null 
          ? DateTime.parse(json['updatedAt']) 
          : null,
      likes: json['likes'],
      isLiked: json['isLiked'],
      attachments: (json['attachments'] as List<dynamic>? ?? [])
          .map((a) => AnnouncementAttachment.fromJson(a))
          .toList(),
      isDeleted: json['isDeleted'],
      metadata: json['metadata'],
    );
  }
}

class CommunicationStats {
  final int totalMessages;
  final int unreadMessages;
  final int totalConversations;
  final int activeConversations;
  final int totalAnnouncements;
  final int unreadAnnouncements;
  final int forumTopics;
  final int forumReplies;
  final DateTime lastActivity;
  final Map<String, int>? categoryBreakdown;

  const CommunicationStats({
    required this.totalMessages,
    required this.unreadMessages,
    required this.totalConversations,
    required this.activeConversations,
    required this.totalAnnouncements,
    required this.unreadAnnouncements,
    required this.forumTopics,
    required this.forumReplies,
    required this.lastActivity,
    this.categoryBreakdown,
  });

  CommunicationStats copyWith({
    int? totalMessages,
    int? unreadMessages,
    int? totalConversations,
    int? activeConversations,
    int? totalAnnouncements,
    int? unreadAnnouncements,
    int? forumTopics,
    int? forumReplies,
    DateTime? lastActivity,
    Map<String, int>? categoryBreakdown,
  }) {
    return CommunicationStats(
      totalMessages: totalMessages ?? this.totalMessages,
      unreadMessages: unreadMessages ?? this.unreadMessages,
      totalConversations: totalConversations ?? this.totalConversations,
      activeConversations: activeConversations ?? this.activeConversations,
      totalAnnouncements: totalAnnouncements ?? this.totalAnnouncements,
      unreadAnnouncements: unreadAnnouncements ?? this.unreadAnnouncements,
      forumTopics: forumTopics ?? this.forumTopics,
      forumReplies: forumReplies ?? this.forumReplies,
      lastActivity: lastActivity ?? this.lastActivity,
      categoryBreakdown: categoryBreakdown ?? this.categoryBreakdown,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'totalMessages': totalMessages,
      'unreadMessages': unreadMessages,
      'totalConversations': totalConversations,
      'activeConversations': activeConversations,
      'totalAnnouncements': totalAnnouncements,
      'unreadAnnouncements': unreadAnnouncements,
      'forumTopics': forumTopics,
      'forumReplies': forumReplies,
      'lastActivity': lastActivity.toIso8601String(),
      'categoryBreakdown': categoryBreakdown,
    };
  }

  factory CommunicationStats.fromJson(Map<String, dynamic> json) {
    return CommunicationStats(
      totalMessages: json['totalMessages'],
      unreadMessages: json['unreadMessages'],
      totalConversations: json['totalConversations'],
      activeConversations: json['activeConversations'],
      totalAnnouncements: json['totalAnnouncements'],
      unreadAnnouncements: json['unreadAnnouncements'],
      forumTopics: json['forumTopics'],
      forumReplies: json['forumReplies'],
      lastActivity: DateTime.parse(json['lastActivity']),
      categoryBreakdown: json['categoryBreakdown']?.cast<String, int>(),
    );
  }
}

class CommunicationFilter {
  final ConversationType? conversationType;
  final MessageType? messageType;
  final AnnouncementPriority? announcementPriority;
  final ForumCategory? forumCategory;
  final String? searchQuery;
  final bool? unreadOnly;
  final DateTime? startDate;
  final DateTime? endDate;
  final String? courseId;
  final String? authorId;
  final String? sortBy;
  final bool ascending;

  const CommunicationFilter({
    this.conversationType,
    this.messageType,
    this.announcementPriority,
    this.forumCategory,
    this.searchQuery,
    this.unreadOnly,
    this.startDate,
    this.endDate,
    this.courseId,
    this.authorId,
    this.sortBy,
    this.ascending = true,
  });

  CommunicationFilter copyWith({
    ConversationType? conversationType,
    MessageType? messageType,
    AnnouncementPriority? announcementPriority,
    ForumCategory? forumCategory,
    String? searchQuery,
    bool? unreadOnly,
    DateTime? startDate,
    DateTime? endDate,
    String? courseId,
    String? authorId,
    String? sortBy,
    bool? ascending,
  }) {
    return CommunicationFilter(
      conversationType: conversationType ?? this.conversationType,
      messageType: messageType ?? this.messageType,
      announcementPriority: announcementPriority ?? this.announcementPriority,
      forumCategory: forumCategory ?? this.forumCategory,
      searchQuery: searchQuery ?? this.searchQuery,
      unreadOnly: unreadOnly ?? this.unreadOnly,
      startDate: startDate ?? this.startDate,
      endDate: endDate ?? this.endDate,
      courseId: courseId ?? this.courseId,
      authorId: authorId ?? this.authorId,
      sortBy: sortBy ?? this.sortBy,
      ascending: ascending ?? this.ascending,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'conversationType': conversationType?.toString().split('.').last,
      'messageType': messageType?.toString().split('.').last,
      'announcementPriority': announcementPriority?.toString().split('.').last,
      'forumCategory': forumCategory?.toString().split('.').last,
      'searchQuery': searchQuery,
      'unreadOnly': unreadOnly,
      'startDate': startDate?.toIso8601String(),
      'endDate': endDate?.toIso8601String(),
      'courseId': courseId,
      'authorId': authorId,
      'sortBy': sortBy,
      'ascending': ascending,
    };
  }

  factory CommunicationFilter.fromJson(Map<String, dynamic> json) {
    return CommunicationFilter(
      conversationType: json['conversationType'] != null
          ? ConversationType.values.firstWhere(
              (e) => e.toString().split('.').last == json['conversationType'],
            )
          : null,
      messageType: json['messageType'] != null
          ? MessageType.values.firstWhere(
              (e) => e.toString().split('.').last == json['messageType'],
            )
          : null,
      announcementPriority: json['announcementPriority'] != null
          ? AnnouncementPriority.values.firstWhere(
              (e) => e.toString().split('.').last == json['announcementPriority'],
            )
          : null,
      forumCategory: json['forumCategory'] != null
          ? ForumCategory.values.firstWhere(
              (e) => e.toString().split('.').last == json['forumCategory'],
            )
          : null,
      searchQuery: json['searchQuery'],
      unreadOnly: json['unreadOnly'],
      startDate: json['startDate'] != null 
          ? DateTime.parse(json['startDate']) 
          : null,
      endDate: json['endDate'] != null 
          ? DateTime.parse(json['endDate']) 
          : null,
      courseId: json['courseId'],
      authorId: json['authorId'],
      sortBy: json['sortBy'],
      ascending: json['ascending'] ?? true,
    );
  }
}