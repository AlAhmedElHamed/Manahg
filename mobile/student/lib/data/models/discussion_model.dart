import 'package:equatable/equatable.dart';

enum UserRole {
  student,
  instructor,
  admin,
}

enum AttachmentType {
  image,
  document,
  video,
  audio,
  link,
}

class DiscussionPost extends Equatable {
  final String id;
  final String courseId;
  final String title;
  final String content;
  final String authorId;
  final String authorName;
  final UserRole authorRole;
  final String category;
  final DateTime createdAt;
  final DateTime? lastReplyAt;
  final int likes;
  final int replyCount;
  final int views;
  final bool isPinned;
  final bool isResolved;
  final bool isLiked;
  final bool isBookmarked;
  final List<PostAttachment> attachments;
  final List<String> tags;

  const DiscussionPost({
    required this.id,
    required this.courseId,
    required this.title,
    required this.content,
    required this.authorId,
    required this.authorName,
    required this.authorRole,
    required this.category,
    required this.createdAt,
    this.lastReplyAt,
    this.likes = 0,
    this.replyCount = 0,
    this.views = 0,
    this.isPinned = false,
    this.isResolved = false,
    this.isLiked = false,
    this.isBookmarked = false,
    this.attachments = const [],
    this.tags = const [],
  });

  DiscussionPost copyWith({
    String? id,
    String? courseId,
    String? title,
    String? content,
    String? authorId,
    String? authorName,
    UserRole? authorRole,
    String? category,
    DateTime? createdAt,
    DateTime? lastReplyAt,
    int? likes,
    int? replyCount,
    int? views,
    bool? isPinned,
    bool? isResolved,
    bool? isLiked,
    bool? isBookmarked,
    List<PostAttachment>? attachments,
    List<String>? tags,
  }) {
    return DiscussionPost(
      id: id ?? this.id,
      courseId: courseId ?? this.courseId,
      title: title ?? this.title,
      content: content ?? this.content,
      authorId: authorId ?? this.authorId,
      authorName: authorName ?? this.authorName,
      authorRole: authorRole ?? this.authorRole,
      category: category ?? this.category,
      createdAt: createdAt ?? this.createdAt,
      lastReplyAt: lastReplyAt ?? this.lastReplyAt,
      likes: likes ?? this.likes,
      replyCount: replyCount ?? this.replyCount,
      views: views ?? this.views,
      isPinned: isPinned ?? this.isPinned,
      isResolved: isResolved ?? this.isResolved,
      isLiked: isLiked ?? this.isLiked,
      isBookmarked: isBookmarked ?? this.isBookmarked,
      attachments: attachments ?? this.attachments,
      tags: tags ?? this.tags,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'courseId': courseId,
      'title': title,
      'content': content,
      'authorId': authorId,
      'authorName': authorName,
      'authorRole': authorRole.name,
      'category': category,
      'createdAt': createdAt.toIso8601String(),
      'lastReplyAt': lastReplyAt?.toIso8601String(),
      'likes': likes,
      'replyCount': replyCount,
      'views': views,
      'isPinned': isPinned,
      'isResolved': isResolved,
      'isLiked': isLiked,
      'isBookmarked': isBookmarked,
      'attachments': attachments.map((a) => a.toJson()).toList(),
      'tags': tags,
    };
  }

  factory DiscussionPost.fromJson(Map<String, dynamic> json) {
    return DiscussionPost(
      id: json['id'],
      courseId: json['courseId'],
      title: json['title'],
      content: json['content'],
      authorId: json['authorId'],
      authorName: json['authorName'],
      authorRole: UserRole.values.firstWhere(
        (role) => role.name == json['authorRole'],
        orElse: () => UserRole.student,
      ),
      category: json['category'],
      createdAt: DateTime.parse(json['createdAt']),
      lastReplyAt: json['lastReplyAt'] != null
          ? DateTime.parse(json['lastReplyAt'])
          : null,
      likes: json['likes'] ?? 0,
      replyCount: json['replyCount'] ?? 0,
      views: json['views'] ?? 0,
      isPinned: json['isPinned'] ?? false,
      isResolved: json['isResolved'] ?? false,
      isLiked: json['isLiked'] ?? false,
      isBookmarked: json['isBookmarked'] ?? false,
      attachments: (json['attachments'] as List<dynamic>? ?? [])
          .map((a) => PostAttachment.fromJson(a))
          .toList(),
      tags: List<String>.from(json['tags'] ?? []),
    );
  }

  @override
  List<Object?> get props => [
        id,
        courseId,
        title,
        content,
        authorId,
        authorName,
        authorRole,
        category,
        createdAt,
        lastReplyAt,
        likes,
        replyCount,
        views,
        isPinned,
        isResolved,
        isLiked,
        isBookmarked,
        attachments,
        tags,
      ];
}

class PostReply extends Equatable {
  final String id;
  final String postId;
  final String? parentReplyId;
  final String content;
  final String authorId;
  final String authorName;
  final UserRole authorRole;
  final DateTime createdAt;
  final DateTime? updatedAt;
  final int likes;
  final bool isLiked;
  final List<PostAttachment> attachments;

  const PostReply({
    required this.id,
    required this.postId,
    this.parentReplyId,
    required this.content,
    required this.authorId,
    required this.authorName,
    required this.authorRole,
    required this.createdAt,
    this.updatedAt,
    this.likes = 0,
    this.isLiked = false,
    this.attachments = const [],
  });

  PostReply copyWith({
    String? id,
    String? postId,
    String? parentReplyId,
    String? content,
    String? authorId,
    String? authorName,
    UserRole? authorRole,
    DateTime? createdAt,
    DateTime? updatedAt,
    int? likes,
    bool? isLiked,
    List<PostAttachment>? attachments,
  }) {
    return PostReply(
      id: id ?? this.id,
      postId: postId ?? this.postId,
      parentReplyId: parentReplyId ?? this.parentReplyId,
      content: content ?? this.content,
      authorId: authorId ?? this.authorId,
      authorName: authorName ?? this.authorName,
      authorRole: authorRole ?? this.authorRole,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      likes: likes ?? this.likes,
      isLiked: isLiked ?? this.isLiked,
      attachments: attachments ?? this.attachments,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'postId': postId,
      'parentReplyId': parentReplyId,
      'content': content,
      'authorId': authorId,
      'authorName': authorName,
      'authorRole': authorRole.name,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt?.toIso8601String(),
      'likes': likes,
      'isLiked': isLiked,
      'attachments': attachments.map((a) => a.toJson()).toList(),
    };
  }

  factory PostReply.fromJson(Map<String, dynamic> json) {
    return PostReply(
      id: json['id'],
      postId: json['postId'],
      parentReplyId: json['parentReplyId'],
      content: json['content'],
      authorId: json['authorId'],
      authorName: json['authorName'],
      authorRole: UserRole.values.firstWhere(
        (role) => role.name == json['authorRole'],
        orElse: () => UserRole.student,
      ),
      createdAt: DateTime.parse(json['createdAt']),
      updatedAt: json['updatedAt'] != null
          ? DateTime.parse(json['updatedAt'])
          : null,
      likes: json['likes'] ?? 0,
      isLiked: json['isLiked'] ?? false,
      attachments: (json['attachments'] as List<dynamic>? ?? [])
          .map((a) => PostAttachment.fromJson(a))
          .toList(),
    );
  }

  @override
  List<Object?> get props => [
        id,
        postId,
        parentReplyId,
        content,
        authorId,
        authorName,
        authorRole,
        createdAt,
        updatedAt,
        likes,
        isLiked,
        attachments,
      ];
}

class PostAttachment extends Equatable {
  final String id;
  final String name;
  final AttachmentType type;
  final String url;
  final int size;
  final String? mimeType;
  final String? thumbnailUrl;

  const PostAttachment({
    required this.id,
    required this.name,
    required this.type,
    required this.url,
    required this.size,
    this.mimeType,
    this.thumbnailUrl,
  });

  PostAttachment copyWith({
    String? id,
    String? name,
    AttachmentType? type,
    String? url,
    int? size,
    String? mimeType,
    String? thumbnailUrl,
  }) {
    return PostAttachment(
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
      'type': type.name,
      'url': url,
      'size': size,
      'mimeType': mimeType,
      'thumbnailUrl': thumbnailUrl,
    };
  }

  factory PostAttachment.fromJson(Map<String, dynamic> json) {
    return PostAttachment(
      id: json['id'],
      name: json['name'],
      type: AttachmentType.values.firstWhere(
        (type) => type.name == json['type'],
        orElse: () => AttachmentType.document,
      ),
      url: json['url'],
      size: json['size'],
      mimeType: json['mimeType'],
      thumbnailUrl: json['thumbnailUrl'],
    );
  }

  @override
  List<Object?> get props => [
        id,
        name,
        type,
        url,
        size,
        mimeType,
        thumbnailUrl,
      ];
}

class DiscussionCategory extends Equatable {
  final String id;
  final String name;
  final String description;
  final String color;
  final IconData icon;
  final int postCount;
  final bool isActive;

  const DiscussionCategory({
    required this.id,
    required this.name,
    required this.description,
    required this.color,
    required this.icon,
    this.postCount = 0,
    this.isActive = true,
  });

  DiscussionCategory copyWith({
    String? id,
    String? name,
    String? description,
    String? color,
    IconData? icon,
    int? postCount,
    bool? isActive,
  }) {
    return DiscussionCategory(
      id: id ?? this.id,
      name: name ?? this.name,
      description: description ?? this.description,
      color: color ?? this.color,
      icon: icon ?? this.icon,
      postCount: postCount ?? this.postCount,
      isActive: isActive ?? this.isActive,
    );
  }

  @override
  List<Object?> get props => [
        id,
        name,
        description,
        color,
        icon,
        postCount,
        isActive,
      ];
}

class DiscussionStats extends Equatable {
  final int totalPosts;
  final int totalReplies;
  final int totalParticipants;
  final int myPosts;
  final int myReplies;
  final int bookmarkedPosts;
  final double averageResponseTime;
  final Map<String, int> categoryBreakdown;

  const DiscussionStats({
    this.totalPosts = 0,
    this.totalReplies = 0,
    this.totalParticipants = 0,
    this.myPosts = 0,
    this.myReplies = 0,
    this.bookmarkedPosts = 0,
    this.averageResponseTime = 0.0,
    this.categoryBreakdown = const {},
  });

  DiscussionStats copyWith({
    int? totalPosts,
    int? totalReplies,
    int? totalParticipants,
    int? myPosts,
    int? myReplies,
    int? bookmarkedPosts,
    double? averageResponseTime,
    Map<String, int>? categoryBreakdown,
  }) {
    return DiscussionStats(
      totalPosts: totalPosts ?? this.totalPosts,
      totalReplies: totalReplies ?? this.totalReplies,
      totalParticipants: totalParticipants ?? this.totalParticipants,
      myPosts: myPosts ?? this.myPosts,
      myReplies: myReplies ?? this.myReplies,
      bookmarkedPosts: bookmarkedPosts ?? this.bookmarkedPosts,
      averageResponseTime: averageResponseTime ?? this.averageResponseTime,
      categoryBreakdown: categoryBreakdown ?? this.categoryBreakdown,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'totalPosts': totalPosts,
      'totalReplies': totalReplies,
      'totalParticipants': totalParticipants,
      'myPosts': myPosts,
      'myReplies': myReplies,
      'bookmarkedPosts': bookmarkedPosts,
      'averageResponseTime': averageResponseTime,
      'categoryBreakdown': categoryBreakdown,
    };
  }

  factory DiscussionStats.fromJson(Map<String, dynamic> json) {
    return DiscussionStats(
      totalPosts: json['totalPosts'] ?? 0,
      totalReplies: json['totalReplies'] ?? 0,
      totalParticipants: json['totalParticipants'] ?? 0,
      myPosts: json['myPosts'] ?? 0,
      myReplies: json['myReplies'] ?? 0,
      bookmarkedPosts: json['bookmarkedPosts'] ?? 0,
      averageResponseTime: (json['averageResponseTime'] ?? 0.0).toDouble(),
      categoryBreakdown: Map<String, int>.from(json['categoryBreakdown'] ?? {}),
    );
  }

  @override
  List<Object?> get props => [
        totalPosts,
        totalReplies,
        totalParticipants,
        myPosts,
        myReplies,
        bookmarkedPosts,
        averageResponseTime,
        categoryBreakdown,
      ];
}

class DiscussionFilter extends Equatable {
  final String? category;
  final String? authorId;
  final bool? isResolved;
  final bool? isPinned;
  final DateTime? startDate;
  final DateTime? endDate;
  final String? searchQuery;
  final String sortBy;
  final bool ascending;

  const DiscussionFilter({
    this.category,
    this.authorId,
    this.isResolved,
    this.isPinned,
    this.startDate,
    this.endDate,
    this.searchQuery,
    this.sortBy = 'createdAt',
    this.ascending = false,
  });

  DiscussionFilter copyWith({
    String? category,
    String? authorId,
    bool? isResolved,
    bool? isPinned,
    DateTime? startDate,
    DateTime? endDate,
    String? searchQuery,
    String? sortBy,
    bool? ascending,
  }) {
    return DiscussionFilter(
      category: category ?? this.category,
      authorId: authorId ?? this.authorId,
      isResolved: isResolved ?? this.isResolved,
      isPinned: isPinned ?? this.isPinned,
      startDate: startDate ?? this.startDate,
      endDate: endDate ?? this.endDate,
      searchQuery: searchQuery ?? this.searchQuery,
      sortBy: sortBy ?? this.sortBy,
      ascending: ascending ?? this.ascending,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'category': category,
      'authorId': authorId,
      'isResolved': isResolved,
      'isPinned': isPinned,
      'startDate': startDate?.toIso8601String(),
      'endDate': endDate?.toIso8601String(),
      'searchQuery': searchQuery,
      'sortBy': sortBy,
      'ascending': ascending,
    };
  }

  factory DiscussionFilter.fromJson(Map<String, dynamic> json) {
    return DiscussionFilter(
      category: json['category'],
      authorId: json['authorId'],
      isResolved: json['isResolved'],
      isPinned: json['isPinned'],
      startDate: json['startDate'] != null
          ? DateTime.parse(json['startDate'])
          : null,
      endDate: json['endDate'] != null
          ? DateTime.parse(json['endDate'])
          : null,
      searchQuery: json['searchQuery'],
      sortBy: json['sortBy'] ?? 'createdAt',
      ascending: json['ascending'] ?? false,
    );
  }

  @override
  List<Object?> get props => [
        category,
        authorId,
        isResolved,
        isPinned,
        startDate,
        endDate,
        searchQuery,
        sortBy,
        ascending,
      ];
}