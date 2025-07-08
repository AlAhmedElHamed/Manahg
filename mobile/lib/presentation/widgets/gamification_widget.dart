import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../data/models/gamification_model.dart';

class GamificationWidget extends StatefulWidget {
  final String userId;
  final String? courseId;
  final Function(Achievement)? onAchievementUnlocked;
  final Function(String)? onShareAchievement;

  const GamificationWidget({
    Key? key,
    required this.userId,
    this.courseId,
    this.onAchievementUnlocked,
    this.onShareAchievement,
  }) : super(key: key);

  @override
  State<GamificationWidget> createState() => _GamificationWidgetState();
}

class _GamificationWidgetState extends State<GamificationWidget>
    with TickerProviderStateMixin {
  late TabController _tabController;
  bool _isLoading = true;
  String _selectedPeriod = 'weekly';
  String _selectedCategory = 'all';
  
  // Data
  List<Achievement> _achievements = [];
  List<LeaderboardEntry> _leaderboard = [];
  UserGamificationStats? _userStats;
  List<Badge> _badges = [];
  List<Challenge> _challenges = [];
  
  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 5, vsync: this);
    _loadGamificationData();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _loadGamificationData() async {
    setState(() => _isLoading = true);
    
    try {
      // Simulate API calls
      await Future.delayed(const Duration(seconds: 1));
      
      setState(() {
        _achievements = _generateMockAchievements();
        _leaderboard = _generateMockLeaderboard();
        _userStats = _generateMockUserStats();
        _badges = _generateMockBadges();
        _challenges = _generateMockChallenges();
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
      _showErrorSnackBar('Failed to load gamification data');
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Center(
        child: CircularProgressIndicator(),
      );
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('Gamification'),
        bottom: TabBar(
          controller: _tabController,
          isScrollable: true,
          tabs: const [
            Tab(icon: Icon(Icons.emoji_events), text: 'Overview'),
            Tab(icon: Icon(Icons.military_tech), text: 'Achievements'),
            Tab(icon: Icon(Icons.leaderboard), text: 'Leaderboard'),
            Tab(icon: Icon(Icons.stars), text: 'Badges'),
            Tab(icon: Icon(Icons.flag), text: 'Challenges'),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          _buildOverviewTab(),
          _buildAchievementsTab(),
          _buildLeaderboardTab(),
          _buildBadgesTab(),
          _buildChallengesTab(),
        ],
      ),
    );
  }

  Widget _buildOverviewTab() {
    return RefreshIndicator(
      onRefresh: _loadGamificationData,
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildUserStatsCard(),
            const SizedBox(height: 16),
            _buildRecentAchievements(),
            const SizedBox(height: 16),
            _buildActiveChallenges(),
            const SizedBox(height: 16),
            _buildQuickStats(),
          ],
        ),
      ),
    );
  }

  Widget _buildUserStatsCard() {
    if (_userStats == null) return const SizedBox();
    
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                CircleAvatar(
                  radius: 30,
                  backgroundColor: Theme.of(context).primaryColor,
                  child: Text(
                    _userStats!.level.toString(),
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Level ${_userStats!.level}',
                        style: Theme.of(context).textTheme.headlineSmall,
                      ),
                      Text(
                        '${_userStats!.currentXp} / ${_userStats!.xpToNextLevel} XP',
                        style: Theme.of(context).textTheme.bodyMedium,
                      ),
                      const SizedBox(height: 8),
                      LinearProgressIndicator(
                        value: _userStats!.currentXp / _userStats!.xpToNextLevel,
                        backgroundColor: Colors.grey[300],
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: [
                _buildStatItem('Total XP', _userStats!.totalXp.toString()),
                _buildStatItem('Achievements', _userStats!.achievementsUnlocked.toString()),
                _buildStatItem('Badges', _userStats!.badgesEarned.toString()),
                _buildStatItem('Streak', '${_userStats!.currentStreak} days'),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStatItem(String label, String value) {
    return Column(
      children: [
        Text(
          value,
          style: Theme.of(context).textTheme.headlineSmall?.copyWith(
            fontWeight: FontWeight.bold,
            color: Theme.of(context).primaryColor,
          ),
        ),
        Text(
          label,
          style: Theme.of(context).textTheme.bodySmall,
        ),
      ],
    );
  }

  Widget _buildRecentAchievements() {
    final recentAchievements = _achievements
        .where((a) => a.isUnlocked)
        .take(3)
        .toList();

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Recent Achievements',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                TextButton(
                  onPressed: () => _tabController.animateTo(1),
                  child: const Text('View All'),
                ),
              ],
            ),
            const SizedBox(height: 12),
            if (recentAchievements.isEmpty)
              const Center(
                child: Text('No achievements unlocked yet'),
              )
            else
              ...recentAchievements.map((achievement) => 
                _buildAchievementListItem(achievement)
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildActiveChallenges() {
    final activeChallenges = _challenges
        .where((c) => c.status == ChallengeStatus.active)
        .take(2)
        .toList();

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Active Challenges',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                TextButton(
                  onPressed: () => _tabController.animateTo(4),
                  child: const Text('View All'),
                ),
              ],
            ),
            const SizedBox(height: 12),
            if (activeChallenges.isEmpty)
              const Center(
                child: Text('No active challenges'),
              )
            else
              ...activeChallenges.map((challenge) => 
                _buildChallengeListItem(challenge)
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildQuickStats() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Quick Stats',
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: _buildQuickStatCard(
                    'Study Time',
                    '${_userStats?.studyTimeHours ?? 0}h',
                    Icons.access_time,
                    Colors.blue,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: _buildQuickStatCard(
                    'Courses',
                    '${_userStats?.coursesCompleted ?? 0}',
                    Icons.school,
                    Colors.green,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                Expanded(
                  child: _buildQuickStatCard(
                    'Rank',
                    '#${_userStats?.globalRank ?? 0}',
                    Icons.trending_up,
                    Colors.orange,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: _buildQuickStatCard(
                    'Points',
                    '${_userStats?.totalPoints ?? 0}',
                    Icons.stars,
                    Colors.purple,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildQuickStatCard(String title, String value, IconData icon, Color color) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: color.withOpacity(0.3)),
      ),
      child: Column(
        children: [
          Icon(icon, color: color, size: 24),
          const SizedBox(height: 4),
          Text(
            value,
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: color,
            ),
          ),
          Text(
            title,
            style: TextStyle(
              fontSize: 12,
              color: Colors.grey[600],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAchievementsTab() {
    return Column(
      children: [
        _buildAchievementFilters(),
        Expanded(
          child: RefreshIndicator(
            onRefresh: _loadGamificationData,
            child: ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: _achievements.length,
              itemBuilder: (context, index) {
                final achievement = _achievements[index];
                return _buildAchievementCard(achievement);
              },
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildAchievementFilters() {
    return Container(
      padding: const EdgeInsets.all(16),
      child: Row(
        children: [
          Expanded(
            child: DropdownButtonFormField<String>(
              value: _selectedCategory,
              decoration: const InputDecoration(
                labelText: 'Category',
                border: OutlineInputBorder(),
                contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              ),
              items: const [
                DropdownMenuItem(value: 'all', child: Text('All Categories')),
                DropdownMenuItem(value: 'learning', child: Text('Learning')),
                DropdownMenuItem(value: 'social', child: Text('Social')),
                DropdownMenuItem(value: 'completion', child: Text('Completion')),
                DropdownMenuItem(value: 'streak', child: Text('Streak')),
              ],
              onChanged: (value) {
                setState(() => _selectedCategory = value!);
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAchievementCard(Achievement achievement) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: achievement.isUnlocked 
              ? _getAchievementColor(achievement.category)
              : Colors.grey[300],
          child: Icon(
            _getAchievementIcon(achievement.category),
            color: achievement.isUnlocked ? Colors.white : Colors.grey[600],
          ),
        ),
        title: Text(
          achievement.title,
          style: TextStyle(
            fontWeight: FontWeight.bold,
            color: achievement.isUnlocked ? null : Colors.grey[600],
          ),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(achievement.description),
            const SizedBox(height: 4),
            if (achievement.progress != null)
              LinearProgressIndicator(
                value: achievement.progress! / 100,
                backgroundColor: Colors.grey[300],
                valueColor: AlwaysStoppedAnimation(
                  _getAchievementColor(achievement.category),
                ),
              ),
          ],
        ),
        trailing: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(
              '${achievement.xpReward} XP',
              style: TextStyle(
                fontWeight: FontWeight.bold,
                color: Theme.of(context).primaryColor,
              ),
            ),
            if (achievement.isUnlocked && achievement.unlockedAt != null)
              Text(
                _formatDate(achievement.unlockedAt!),
                style: Theme.of(context).textTheme.bodySmall,
              ),
          ],
        ),
        onTap: () => _showAchievementDetails(achievement),
      ),
    );
  }

  Widget _buildAchievementListItem(Achievement achievement) {
    return ListTile(
      leading: CircleAvatar(
        radius: 20,
        backgroundColor: _getAchievementColor(achievement.category),
        child: Icon(
          _getAchievementIcon(achievement.category),
          color: Colors.white,
          size: 20,
        ),
      ),
      title: Text(
        achievement.title,
        style: const TextStyle(fontWeight: FontWeight.bold),
      ),
      subtitle: Text(achievement.description),
      trailing: Text(
        '${achievement.xpReward} XP',
        style: TextStyle(
          fontWeight: FontWeight.bold,
          color: Theme.of(context).primaryColor,
        ),
      ),
    );
  }

  Widget _buildLeaderboardTab() {
    return Column(
      children: [
        _buildLeaderboardFilters(),
        Expanded(
          child: RefreshIndicator(
            onRefresh: _loadGamificationData,
            child: ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: _leaderboard.length,
              itemBuilder: (context, index) {
                final entry = _leaderboard[index];
                return _buildLeaderboardCard(entry, index + 1);
              },
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildLeaderboardFilters() {
    return Container(
      padding: const EdgeInsets.all(16),
      child: Row(
        children: [
          Expanded(
            child: DropdownButtonFormField<String>(
              value: _selectedPeriod,
              decoration: const InputDecoration(
                labelText: 'Period',
                border: OutlineInputBorder(),
                contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              ),
              items: const [
                DropdownMenuItem(value: 'weekly', child: Text('This Week')),
                DropdownMenuItem(value: 'monthly', child: Text('This Month')),
                DropdownMenuItem(value: 'allTime', child: Text('All Time')),
              ],
              onChanged: (value) {
                setState(() => _selectedPeriod = value!);
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLeaderboardCard(LeaderboardEntry entry, int rank) {
    final isCurrentUser = entry.userId == widget.userId;
    
    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      color: isCurrentUser ? Theme.of(context).primaryColor.withOpacity(0.1) : null,
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: _getRankColor(rank),
          child: Text(
            rank.toString(),
            style: const TextStyle(
              color: Colors.white,
              fontWeight: FontWeight.bold,
            ),
          ),
        ),
        title: Text(
          entry.userName,
          style: TextStyle(
            fontWeight: isCurrentUser ? FontWeight.bold : FontWeight.normal,
          ),
        ),
        subtitle: Text('Level ${entry.level}'),
        trailing: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            Text(
              '${entry.points} pts',
              style: TextStyle(
                fontWeight: FontWeight.bold,
                color: Theme.of(context).primaryColor,
              ),
            ),
            Text(
              '${entry.xp} XP',
              style: Theme.of(context).textTheme.bodySmall,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildBadgesTab() {
    return RefreshIndicator(
      onRefresh: _loadGamificationData,
      child: GridView.builder(
        padding: const EdgeInsets.all(16),
        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 2,
          childAspectRatio: 1.2,
          crossAxisSpacing: 12,
          mainAxisSpacing: 12,
        ),
        itemCount: _badges.length,
        itemBuilder: (context, index) {
          final badge = _badges[index];
          return _buildBadgeCard(badge);
        },
      ),
    );
  }

  Widget _buildBadgeCard(Badge badge) {
    return Card(
      child: InkWell(
        onTap: () => _showBadgeDetails(badge),
        borderRadius: BorderRadius.circular(8),
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              CircleAvatar(
                radius: 30,
                backgroundColor: badge.isEarned 
                    ? _getBadgeColor(badge.category)
                    : Colors.grey[300],
                child: Icon(
                  _getBadgeIcon(badge.category),
                  color: badge.isEarned ? Colors.white : Colors.grey[600],
                  size: 30,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                badge.title,
                style: TextStyle(
                  fontWeight: FontWeight.bold,
                  color: badge.isEarned ? null : Colors.grey[600],
                ),
                textAlign: TextAlign.center,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 4),
              if (badge.progress != null)
                LinearProgressIndicator(
                  value: badge.progress! / 100,
                  backgroundColor: Colors.grey[300],
                  valueColor: AlwaysStoppedAnimation(
                    _getBadgeColor(badge.category),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildChallengesTab() {
    return RefreshIndicator(
      onRefresh: _loadGamificationData,
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: _challenges.length,
        itemBuilder: (context, index) {
          final challenge = _challenges[index];
          return _buildChallengeCard(challenge);
        },
      ),
    );
  }

  Widget _buildChallengeCard(Challenge challenge) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    challenge.title,
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                _buildChallengeStatusChip(challenge.status),
              ],
            ),
            const SizedBox(height: 8),
            Text(challenge.description),
            const SizedBox(height: 12),
            Row(
              children: [
                Icon(Icons.calendar_today, size: 16, color: Colors.grey[600]),
                const SizedBox(width: 4),
                Text(
                  'Ends ${_formatDate(challenge.endDate)}',
                  style: TextStyle(color: Colors.grey[600]),
                ),
                const Spacer(),
                Text(
                  '${challenge.xpReward} XP',
                  style: TextStyle(
                    fontWeight: FontWeight.bold,
                    color: Theme.of(context).primaryColor,
                  ),
                ),
              ],
            ),
            if (challenge.progress != null) ..[
              const SizedBox(height: 12),
              LinearProgressIndicator(
                value: challenge.progress! / 100,
                backgroundColor: Colors.grey[300],
                valueColor: AlwaysStoppedAnimation(
                  _getChallengeColor(challenge.status),
                ),
              ),
              const SizedBox(height: 4),
              Text(
                '${challenge.progress!.toInt()}% Complete',
                style: Theme.of(context).textTheme.bodySmall,
              ),
            ],
            if (challenge.status == ChallengeStatus.active) ..[
              const SizedBox(height: 12),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: () => _joinChallenge(challenge),
                  child: const Text('Join Challenge'),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildChallengeListItem(Challenge challenge) {
    return ListTile(
      leading: CircleAvatar(
        backgroundColor: _getChallengeColor(challenge.status),
        child: Icon(
          Icons.flag,
          color: Colors.white,
        ),
      ),
      title: Text(
        challenge.title,
        style: const TextStyle(fontWeight: FontWeight.bold),
      ),
      subtitle: Text(challenge.description),
      trailing: Text(
        '${challenge.xpReward} XP',
        style: TextStyle(
          fontWeight: FontWeight.bold,
          color: Theme.of(context).primaryColor,
        ),
      ),
    );
  }

  Widget _buildChallengeStatusChip(ChallengeStatus status) {
    Color color;
    String text;
    
    switch (status) {
      case ChallengeStatus.active:
        color = Colors.green;
        text = 'Active';
        break;
      case ChallengeStatus.completed:
        color = Colors.blue;
        text = 'Completed';
        break;
      case ChallengeStatus.expired:
        color = Colors.grey;
        text = 'Expired';
        break;
      case ChallengeStatus.upcoming:
        color = Colors.orange;
        text = 'Upcoming';
        break;
    }
    
    return Chip(
      label: Text(
        text,
        style: const TextStyle(
          color: Colors.white,
          fontSize: 12,
        ),
      ),
      backgroundColor: color,
      materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
    );
  }

  // Helper methods
  Color _getAchievementColor(AchievementCategory category) {
    switch (category) {
      case AchievementCategory.learning:
        return Colors.blue;
      case AchievementCategory.social:
        return Colors.green;
      case AchievementCategory.completion:
        return Colors.orange;
      case AchievementCategory.streak:
        return Colors.purple;
    }
  }

  IconData _getAchievementIcon(AchievementCategory category) {
    switch (category) {
      case AchievementCategory.learning:
        return Icons.school;
      case AchievementCategory.social:
        return Icons.people;
      case AchievementCategory.completion:
        return Icons.check_circle;
      case AchievementCategory.streak:
        return Icons.local_fire_department;
    }
  }

  Color _getBadgeColor(BadgeCategory category) {
    switch (category) {
      case BadgeCategory.beginner:
        return Colors.green;
      case BadgeCategory.intermediate:
        return Colors.orange;
      case BadgeCategory.advanced:
        return Colors.red;
      case BadgeCategory.expert:
        return Colors.purple;
      case BadgeCategory.special:
        return Colors.gold;
    }
  }

  IconData _getBadgeIcon(BadgeCategory category) {
    switch (category) {
      case BadgeCategory.beginner:
        return Icons.star;
      case BadgeCategory.intermediate:
        return Icons.star_half;
      case BadgeCategory.advanced:
        return Icons.stars;
      case BadgeCategory.expert:
        return Icons.military_tech;
      case BadgeCategory.special:
        return Icons.emoji_events;
    }
  }

  Color _getRankColor(int rank) {
    if (rank == 1) return Colors.gold;
    if (rank == 2) return Colors.grey[400]!;
    if (rank == 3) return Colors.brown;
    return Theme.of(context).primaryColor;
  }

  Color _getChallengeColor(ChallengeStatus status) {
    switch (status) {
      case ChallengeStatus.active:
        return Colors.green;
      case ChallengeStatus.completed:
        return Colors.blue;
      case ChallengeStatus.expired:
        return Colors.grey;
      case ChallengeStatus.upcoming:
        return Colors.orange;
    }
  }

  String _formatDate(DateTime date) {
    return '${date.day}/${date.month}/${date.year}';
  }

  // Action methods
  void _showAchievementDetails(Achievement achievement) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(achievement.title),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(achievement.description),
            const SizedBox(height: 16),
            Row(
              children: [
                Icon(
                  _getAchievementIcon(achievement.category),
                  color: _getAchievementColor(achievement.category),
                ),
                const SizedBox(width: 8),
                Text('${achievement.xpReward} XP Reward'),
              ],
            ),
            if (achievement.progress != null) ..[
              const SizedBox(height: 16),
              Text('Progress: ${achievement.progress!.toInt()}%'),
              LinearProgressIndicator(
                value: achievement.progress! / 100,
                backgroundColor: Colors.grey[300],
                valueColor: AlwaysStoppedAnimation(
                  _getAchievementColor(achievement.category),
                ),
              ),
            ],
          ],
        ),
        actions: [
          if (achievement.isUnlocked)
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
                widget.onShareAchievement?.call(achievement.id);
              },
              child: const Text('Share'),
            ),
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Close'),
          ),
        ],
      ),
    );
  }

  void _showBadgeDetails(Badge badge) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(badge.title),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(badge.description),
            const SizedBox(height: 16),
            Row(
              children: [
                Icon(
                  _getBadgeIcon(badge.category),
                  color: _getBadgeColor(badge.category),
                ),
                const SizedBox(width: 8),
                Text(badge.category.toString().split('.').last.toUpperCase()),
              ],
            ),
            if (badge.progress != null) ..[
              const SizedBox(height: 16),
              Text('Progress: ${badge.progress!.toInt()}%'),
              LinearProgressIndicator(
                value: badge.progress! / 100,
                backgroundColor: Colors.grey[300],
                valueColor: AlwaysStoppedAnimation(
                  _getBadgeColor(badge.category),
                ),
              ),
            ],
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Close'),
          ),
        ],
      ),
    );
  }

  void _joinChallenge(Challenge challenge) {
    // Implement challenge joining logic
    _showSuccessSnackBar('Joined challenge: ${challenge.title}');
  }

  void _showErrorSnackBar(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.red,
      ),
    );
  }

  void _showSuccessSnackBar(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.green,
      ),
    );
  }

  // Mock data generation
  List<Achievement> _generateMockAchievements() {
    return [
      Achievement(
        id: '1',
        title: 'First Steps',
        description: 'Complete your first lesson',
        category: AchievementCategory.learning,
        xpReward: 50,
        isUnlocked: true,
        unlockedAt: DateTime.now().subtract(const Duration(days: 5)),
        progress: 100,
      ),
      Achievement(
        id: '2',
        title: 'Social Butterfly',
        description: 'Join your first study group',
        category: AchievementCategory.social,
        xpReward: 75,
        isUnlocked: true,
        unlockedAt: DateTime.now().subtract(const Duration(days: 3)),
        progress: 100,
      ),
      Achievement(
        id: '3',
        title: 'Course Crusher',
        description: 'Complete 5 courses',
        category: AchievementCategory.completion,
        xpReward: 200,
        isUnlocked: false,
        progress: 60,
      ),
      Achievement(
        id: '4',
        title: 'Streak Master',
        description: 'Maintain a 30-day learning streak',
        category: AchievementCategory.streak,
        xpReward: 300,
        isUnlocked: false,
        progress: 40,
      ),
    ];
  }

  List<LeaderboardEntry> _generateMockLeaderboard() {
    return [
      LeaderboardEntry(
        userId: 'user1',
        userName: 'Alex Johnson',
        points: 2450,
        xp: 12250,
        level: 15,
        avatarUrl: null,
      ),
      LeaderboardEntry(
        userId: 'user2',
        userName: 'Sarah Chen',
        points: 2380,
        xp: 11900,
        level: 14,
        avatarUrl: null,
      ),
      LeaderboardEntry(
        userId: widget.userId,
        userName: 'You',
        points: 1850,
        xp: 9250,
        level: 11,
        avatarUrl: null,
      ),
      LeaderboardEntry(
        userId: 'user4',
        userName: 'Mike Wilson',
        points: 1720,
        xp: 8600,
        level: 10,
        avatarUrl: null,
      ),
    ];
  }

  UserGamificationStats _generateMockUserStats() {
    return UserGamificationStats(
      userId: widget.userId,
      level: 11,
      currentXp: 250,
      totalXp: 9250,
      xpToNextLevel: 500,
      achievementsUnlocked: 15,
      badgesEarned: 8,
      currentStreak: 12,
      longestStreak: 25,
      totalPoints: 1850,
      globalRank: 3,
      studyTimeHours: 45,
      coursesCompleted: 3,
      lastActivityDate: DateTime.now(),
    );
  }

  List<Badge> _generateMockBadges() {
    return [
      Badge(
        id: '1',
        title: 'Quick Learner',
        description: 'Complete a lesson in under 10 minutes',
        category: BadgeCategory.beginner,
        isEarned: true,
        earnedAt: DateTime.now().subtract(const Duration(days: 10)),
        progress: 100,
      ),
      Badge(
        id: '2',
        title: 'Discussion Leader',
        description: 'Start 10 forum discussions',
        category: BadgeCategory.intermediate,
        isEarned: false,
        progress: 70,
      ),
      Badge(
        id: '3',
        title: 'Master Student',
        description: 'Complete 20 courses with 90%+ score',
        category: BadgeCategory.advanced,
        isEarned: false,
        progress: 25,
      ),
      Badge(
        id: '4',
        title: 'Mentor',
        description: 'Help 50 students in forums',
        category: BadgeCategory.expert,
        isEarned: false,
        progress: 10,
      ),
    ];
  }

  List<Challenge> _generateMockChallenges() {
    return [
      Challenge(
        id: '1',
        title: 'Weekly Learning Sprint',
        description: 'Complete 5 lessons this week',
        status: ChallengeStatus.active,
        startDate: DateTime.now().subtract(const Duration(days: 2)),
        endDate: DateTime.now().add(const Duration(days: 5)),
        xpReward: 150,
        progress: 60,
        participantCount: 245,
      ),
      Challenge(
        id: '2',
        title: 'Forum Contributor',
        description: 'Make 10 helpful forum posts',
        status: ChallengeStatus.active,
        startDate: DateTime.now().subtract(const Duration(days: 1)),
        endDate: DateTime.now().add(const Duration(days: 13)),
        xpReward: 100,
        progress: 30,
        participantCount: 156,
      ),
      Challenge(
        id: '3',
        title: 'Perfect Score',
        description: 'Get 100% on 3 quizzes',
        status: ChallengeStatus.completed,
        startDate: DateTime.now().subtract(const Duration(days: 20)),
        endDate: DateTime.now().subtract(const Duration(days: 5)),
        xpReward: 200,
        progress: 100,
        participantCount: 89,
      ),
    ];
  }
}