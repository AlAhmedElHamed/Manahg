enum AchievementCategory {
  learning,
  social,
  completion,
  streak,
}

enum BadgeCategory {
  beginner,
  intermediate,
  advanced,
  expert,
  special,
}

enum ChallengeStatus {
  active,
  completed,
  expired,
  upcoming,
}

class Achievement {
  final String id;
  final String title;
  final String description;
  final AchievementCategory category;
  final int xpReward;
  final bool isUnlocked;
  final DateTime? unlockedAt;
  final double? progress;
  final Map<String, dynamic>? metadata;

  const Achievement({
    required this.id,
    required this.title,
    required this.description,
    required this.category,
    required this.xpReward,
    required this.isUnlocked,
    this.unlockedAt,
    this.progress,
    this.metadata,
  });

  Achievement copyWith({
    String? id,
    String? title,
    String? description,
    AchievementCategory? category,
    int? xpReward,
    bool? isUnlocked,
    DateTime? unlockedAt,
    double? progress,
    Map<String, dynamic>? metadata,
  }) {
    return Achievement(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      category: category ?? this.category,
      xpReward: xpReward ?? this.xpReward,
      isUnlocked: isUnlocked ?? this.isUnlocked,
      unlockedAt: unlockedAt ?? this.unlockedAt,
      progress: progress ?? this.progress,
      metadata: metadata ?? this.metadata,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'category': category.toString().split('.').last,
      'xpReward': xpReward,
      'isUnlocked': isUnlocked,
      'unlockedAt': unlockedAt?.toIso8601String(),
      'progress': progress,
      'metadata': metadata,
    };
  }

  factory Achievement.fromJson(Map<String, dynamic> json) {
    return Achievement(
      id: json['id'],
      title: json['title'],
      description: json['description'],
      category: AchievementCategory.values.firstWhere(
        (e) => e.toString().split('.').last == json['category'],
      ),
      xpReward: json['xpReward'],
      isUnlocked: json['isUnlocked'],
      unlockedAt: json['unlockedAt'] != null 
          ? DateTime.parse(json['unlockedAt']) 
          : null,
      progress: json['progress']?.toDouble(),
      metadata: json['metadata'],
    );
  }
}

class Badge {
  final String id;
  final String title;
  final String description;
  final BadgeCategory category;
  final bool isEarned;
  final DateTime? earnedAt;
  final double? progress;
  final String? iconUrl;
  final Map<String, dynamic>? requirements;

  const Badge({
    required this.id,
    required this.title,
    required this.description,
    required this.category,
    required this.isEarned,
    this.earnedAt,
    this.progress,
    this.iconUrl,
    this.requirements,
  });

  Badge copyWith({
    String? id,
    String? title,
    String? description,
    BadgeCategory? category,
    bool? isEarned,
    DateTime? earnedAt,
    double? progress,
    String? iconUrl,
    Map<String, dynamic>? requirements,
  }) {
    return Badge(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      category: category ?? this.category,
      isEarned: isEarned ?? this.isEarned,
      earnedAt: earnedAt ?? this.earnedAt,
      progress: progress ?? this.progress,
      iconUrl: iconUrl ?? this.iconUrl,
      requirements: requirements ?? this.requirements,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'category': category.toString().split('.').last,
      'isEarned': isEarned,
      'earnedAt': earnedAt?.toIso8601String(),
      'progress': progress,
      'iconUrl': iconUrl,
      'requirements': requirements,
    };
  }

  factory Badge.fromJson(Map<String, dynamic> json) {
    return Badge(
      id: json['id'],
      title: json['title'],
      description: json['description'],
      category: BadgeCategory.values.firstWhere(
        (e) => e.toString().split('.').last == json['category'],
      ),
      isEarned: json['isEarned'],
      earnedAt: json['earnedAt'] != null 
          ? DateTime.parse(json['earnedAt']) 
          : null,
      progress: json['progress']?.toDouble(),
      iconUrl: json['iconUrl'],
      requirements: json['requirements'],
    );
  }
}

class Challenge {
  final String id;
  final String title;
  final String description;
  final ChallengeStatus status;
  final DateTime startDate;
  final DateTime endDate;
  final int xpReward;
  final double? progress;
  final int participantCount;
  final List<String>? requirements;
  final Map<String, dynamic>? metadata;

  const Challenge({
    required this.id,
    required this.title,
    required this.description,
    required this.status,
    required this.startDate,
    required this.endDate,
    required this.xpReward,
    this.progress,
    required this.participantCount,
    this.requirements,
    this.metadata,
  });

  Challenge copyWith({
    String? id,
    String? title,
    String? description,
    ChallengeStatus? status,
    DateTime? startDate,
    DateTime? endDate,
    int? xpReward,
    double? progress,
    int? participantCount,
    List<String>? requirements,
    Map<String, dynamic>? metadata,
  }) {
    return Challenge(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      status: status ?? this.status,
      startDate: startDate ?? this.startDate,
      endDate: endDate ?? this.endDate,
      xpReward: xpReward ?? this.xpReward,
      progress: progress ?? this.progress,
      participantCount: participantCount ?? this.participantCount,
      requirements: requirements ?? this.requirements,
      metadata: metadata ?? this.metadata,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'status': status.toString().split('.').last,
      'startDate': startDate.toIso8601String(),
      'endDate': endDate.toIso8601String(),
      'xpReward': xpReward,
      'progress': progress,
      'participantCount': participantCount,
      'requirements': requirements,
      'metadata': metadata,
    };
  }

  factory Challenge.fromJson(Map<String, dynamic> json) {
    return Challenge(
      id: json['id'],
      title: json['title'],
      description: json['description'],
      status: ChallengeStatus.values.firstWhere(
        (e) => e.toString().split('.').last == json['status'],
      ),
      startDate: DateTime.parse(json['startDate']),
      endDate: DateTime.parse(json['endDate']),
      xpReward: json['xpReward'],
      progress: json['progress']?.toDouble(),
      participantCount: json['participantCount'],
      requirements: json['requirements']?.cast<String>(),
      metadata: json['metadata'],
    );
  }
}

class LeaderboardEntry {
  final String userId;
  final String userName;
  final int points;
  final int xp;
  final int level;
  final String? avatarUrl;
  final int? rank;
  final Map<String, dynamic>? stats;

  const LeaderboardEntry({
    required this.userId,
    required this.userName,
    required this.points,
    required this.xp,
    required this.level,
    this.avatarUrl,
    this.rank,
    this.stats,
  });

  LeaderboardEntry copyWith({
    String? userId,
    String? userName,
    int? points,
    int? xp,
    int? level,
    String? avatarUrl,
    int? rank,
    Map<String, dynamic>? stats,
  }) {
    return LeaderboardEntry(
      userId: userId ?? this.userId,
      userName: userName ?? this.userName,
      points: points ?? this.points,
      xp: xp ?? this.xp,
      level: level ?? this.level,
      avatarUrl: avatarUrl ?? this.avatarUrl,
      rank: rank ?? this.rank,
      stats: stats ?? this.stats,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'userId': userId,
      'userName': userName,
      'points': points,
      'xp': xp,
      'level': level,
      'avatarUrl': avatarUrl,
      'rank': rank,
      'stats': stats,
    };
  }

  factory LeaderboardEntry.fromJson(Map<String, dynamic> json) {
    return LeaderboardEntry(
      userId: json['userId'],
      userName: json['userName'],
      points: json['points'],
      xp: json['xp'],
      level: json['level'],
      avatarUrl: json['avatarUrl'],
      rank: json['rank'],
      stats: json['stats'],
    );
  }
}

class UserGamificationStats {
  final String userId;
  final int level;
  final int currentXp;
  final int totalXp;
  final int xpToNextLevel;
  final int achievementsUnlocked;
  final int badgesEarned;
  final int currentStreak;
  final int longestStreak;
  final int totalPoints;
  final int globalRank;
  final int studyTimeHours;
  final int coursesCompleted;
  final DateTime lastActivityDate;
  final Map<String, dynamic>? additionalStats;

  const UserGamificationStats({
    required this.userId,
    required this.level,
    required this.currentXp,
    required this.totalXp,
    required this.xpToNextLevel,
    required this.achievementsUnlocked,
    required this.badgesEarned,
    required this.currentStreak,
    required this.longestStreak,
    required this.totalPoints,
    required this.globalRank,
    required this.studyTimeHours,
    required this.coursesCompleted,
    required this.lastActivityDate,
    this.additionalStats,
  });

  UserGamificationStats copyWith({
    String? userId,
    int? level,
    int? currentXp,
    int? totalXp,
    int? xpToNextLevel,
    int? achievementsUnlocked,
    int? badgesEarned,
    int? currentStreak,
    int? longestStreak,
    int? totalPoints,
    int? globalRank,
    int? studyTimeHours,
    int? coursesCompleted,
    DateTime? lastActivityDate,
    Map<String, dynamic>? additionalStats,
  }) {
    return UserGamificationStats(
      userId: userId ?? this.userId,
      level: level ?? this.level,
      currentXp: currentXp ?? this.currentXp,
      totalXp: totalXp ?? this.totalXp,
      xpToNextLevel: xpToNextLevel ?? this.xpToNextLevel,
      achievementsUnlocked: achievementsUnlocked ?? this.achievementsUnlocked,
      badgesEarned: badgesEarned ?? this.badgesEarned,
      currentStreak: currentStreak ?? this.currentStreak,
      longestStreak: longestStreak ?? this.longestStreak,
      totalPoints: totalPoints ?? this.totalPoints,
      globalRank: globalRank ?? this.globalRank,
      studyTimeHours: studyTimeHours ?? this.studyTimeHours,
      coursesCompleted: coursesCompleted ?? this.coursesCompleted,
      lastActivityDate: lastActivityDate ?? this.lastActivityDate,
      additionalStats: additionalStats ?? this.additionalStats,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'userId': userId,
      'level': level,
      'currentXp': currentXp,
      'totalXp': totalXp,
      'xpToNextLevel': xpToNextLevel,
      'achievementsUnlocked': achievementsUnlocked,
      'badgesEarned': badgesEarned,
      'currentStreak': currentStreak,
      'longestStreak': longestStreak,
      'totalPoints': totalPoints,
      'globalRank': globalRank,
      'studyTimeHours': studyTimeHours,
      'coursesCompleted': coursesCompleted,
      'lastActivityDate': lastActivityDate.toIso8601String(),
      'additionalStats': additionalStats,
    };
  }

  factory UserGamificationStats.fromJson(Map<String, dynamic> json) {
    return UserGamificationStats(
      userId: json['userId'],
      level: json['level'],
      currentXp: json['currentXp'],
      totalXp: json['totalXp'],
      xpToNextLevel: json['xpToNextLevel'],
      achievementsUnlocked: json['achievementsUnlocked'],
      badgesEarned: json['badgesEarned'],
      currentStreak: json['currentStreak'],
      longestStreak: json['longestStreak'],
      totalPoints: json['totalPoints'],
      globalRank: json['globalRank'],
      studyTimeHours: json['studyTimeHours'],
      coursesCompleted: json['coursesCompleted'],
      lastActivityDate: DateTime.parse(json['lastActivityDate']),
      additionalStats: json['additionalStats'],
    );
  }
}

class GamificationFilter {
  final AchievementCategory? achievementCategory;
  final BadgeCategory? badgeCategory;
  final ChallengeStatus? challengeStatus;
  final String? searchQuery;
  final bool? showUnlockedOnly;
  final bool? showEarnedOnly;
  final String? sortBy;
  final bool ascending;

  const GamificationFilter({
    this.achievementCategory,
    this.badgeCategory,
    this.challengeStatus,
    this.searchQuery,
    this.showUnlockedOnly,
    this.showEarnedOnly,
    this.sortBy,
    this.ascending = true,
  });

  GamificationFilter copyWith({
    AchievementCategory? achievementCategory,
    BadgeCategory? badgeCategory,
    ChallengeStatus? challengeStatus,
    String? searchQuery,
    bool? showUnlockedOnly,
    bool? showEarnedOnly,
    String? sortBy,
    bool? ascending,
  }) {
    return GamificationFilter(
      achievementCategory: achievementCategory ?? this.achievementCategory,
      badgeCategory: badgeCategory ?? this.badgeCategory,
      challengeStatus: challengeStatus ?? this.challengeStatus,
      searchQuery: searchQuery ?? this.searchQuery,
      showUnlockedOnly: showUnlockedOnly ?? this.showUnlockedOnly,
      showEarnedOnly: showEarnedOnly ?? this.showEarnedOnly,
      sortBy: sortBy ?? this.sortBy,
      ascending: ascending ?? this.ascending,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'achievementCategory': achievementCategory?.toString().split('.').last,
      'badgeCategory': badgeCategory?.toString().split('.').last,
      'challengeStatus': challengeStatus?.toString().split('.').last,
      'searchQuery': searchQuery,
      'showUnlockedOnly': showUnlockedOnly,
      'showEarnedOnly': showEarnedOnly,
      'sortBy': sortBy,
      'ascending': ascending,
    };
  }

  factory GamificationFilter.fromJson(Map<String, dynamic> json) {
    return GamificationFilter(
      achievementCategory: json['achievementCategory'] != null
          ? AchievementCategory.values.firstWhere(
              (e) => e.toString().split('.').last == json['achievementCategory'],
            )
          : null,
      badgeCategory: json['badgeCategory'] != null
          ? BadgeCategory.values.firstWhere(
              (e) => e.toString().split('.').last == json['badgeCategory'],
            )
          : null,
      challengeStatus: json['challengeStatus'] != null
          ? ChallengeStatus.values.firstWhere(
              (e) => e.toString().split('.').last == json['challengeStatus'],
            )
          : null,
      searchQuery: json['searchQuery'],
      showUnlockedOnly: json['showUnlockedOnly'],
      showEarnedOnly: json['showEarnedOnly'],
      sortBy: json['sortBy'],
      ascending: json['ascending'] ?? true,
    );
  }
}

class XpTransaction {
  final String id;
  final String userId;
  final int amount;
  final String source;
  final String? sourceId;
  final String description;
  final DateTime createdAt;
  final Map<String, dynamic>? metadata;

  const XpTransaction({
    required this.id,
    required this.userId,
    required this.amount,
    required this.source,
    this.sourceId,
    required this.description,
    required this.createdAt,
    this.metadata,
  });

  XpTransaction copyWith({
    String? id,
    String? userId,
    int? amount,
    String? source,
    String? sourceId,
    String? description,
    DateTime? createdAt,
    Map<String, dynamic>? metadata,
  }) {
    return XpTransaction(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      amount: amount ?? this.amount,
      source: source ?? this.source,
      sourceId: sourceId ?? this.sourceId,
      description: description ?? this.description,
      createdAt: createdAt ?? this.createdAt,
      metadata: metadata ?? this.metadata,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'userId': userId,
      'amount': amount,
      'source': source,
      'sourceId': sourceId,
      'description': description,
      'createdAt': createdAt.toIso8601String(),
      'metadata': metadata,
    };
  }

  factory XpTransaction.fromJson(Map<String, dynamic> json) {
    return XpTransaction(
      id: json['id'],
      userId: json['userId'],
      amount: json['amount'],
      source: json['source'],
      sourceId: json['sourceId'],
      description: json['description'],
      createdAt: DateTime.parse(json['createdAt']),
      metadata: json['metadata'],
    );
  }
}

class LevelInfo {
  final int level;
  final int xpRequired;
  final String title;
  final String description;
  final List<String> benefits;
  final String? iconUrl;

  const LevelInfo({
    required this.level,
    required this.xpRequired,
    required this.title,
    required this.description,
    required this.benefits,
    this.iconUrl,
  });

  LevelInfo copyWith({
    int? level,
    int? xpRequired,
    String? title,
    String? description,
    List<String>? benefits,
    String? iconUrl,
  }) {
    return LevelInfo(
      level: level ?? this.level,
      xpRequired: xpRequired ?? this.xpRequired,
      title: title ?? this.title,
      description: description ?? this.description,
      benefits: benefits ?? this.benefits,
      iconUrl: iconUrl ?? this.iconUrl,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'level': level,
      'xpRequired': xpRequired,
      'title': title,
      'description': description,
      'benefits': benefits,
      'iconUrl': iconUrl,
    };
  }

  factory LevelInfo.fromJson(Map<String, dynamic> json) {
    return LevelInfo(
      level: json['level'],
      xpRequired: json['xpRequired'],
      title: json['title'],
      description: json['description'],
      benefits: json['benefits']?.cast<String>() ?? [],
      iconUrl: json['iconUrl'],
    );
  }
}