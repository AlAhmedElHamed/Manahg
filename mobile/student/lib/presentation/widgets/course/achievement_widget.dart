import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/app_theme.dart';

// Achievement model
class Achievement {
  final String id;
  final String title;
  final String description;
  final IconData icon;
  final Color color;
  final DateTime? unlockedAt;
  final bool isUnlocked;
  final int progress;
  final int target;
  final String category;
  final int points;

  const Achievement({
    required this.id,
    required this.title,
    required this.description,
    required this.icon,
    required this.color,
    this.unlockedAt,
    required this.isUnlocked,
    required this.progress,
    required this.target,
    required this.category,
    required this.points,
  });

  double get progressPercentage => target > 0 ? (progress / target).clamp(0.0, 1.0) : 0.0;
}

// Achievement categories
enum AchievementCategory {
  learning('Learning'),
  completion('Completion'),
  streak('Streak'),
  social('Social'),
  special('Special');

  const AchievementCategory(this.displayName);
  final String displayName;
}

// Mock achievements data
final achievementsProvider = Provider<List<Achievement>>((ref) {
  return [
    Achievement(
      id: '1',
      title: 'First Steps',
      description: 'Complete your first lesson',
      icon: Icons.play_circle_filled,
      color: Colors.green,
      isUnlocked: true,
      unlockedAt: DateTime.now().subtract(const Duration(days: 5)),
      progress: 1,
      target: 1,
      category: 'Learning',
      points: 10,
    ),
    Achievement(
      id: '2',
      title: 'Course Conqueror',
      description: 'Complete 5 courses',
      icon: Icons.school,
      color: Colors.blue,
      isUnlocked: true,
      unlockedAt: DateTime.now().subtract(const Duration(days: 2)),
      progress: 5,
      target: 5,
      category: 'Completion',
      points: 50,
    ),
    Achievement(
      id: '3',
      title: 'Week Warrior',
      description: 'Study for 7 consecutive days',
      icon: Icons.local_fire_department,
      color: Colors.orange,
      isUnlocked: true,
      unlockedAt: DateTime.now().subtract(const Duration(days: 1)),
      progress: 7,
      target: 7,
      category: 'Streak',
      points: 30,
    ),
    Achievement(
      id: '4',
      title: 'Quiz Master',
      description: 'Score 100% on 10 quizzes',
      icon: Icons.quiz,
      color: Colors.purple,
      isUnlocked: false,
      progress: 7,
      target: 10,
      category: 'Learning',
      points: 40,
    ),
    Achievement(
      id: '5',
      title: 'Speed Learner',
      description: 'Complete a course in under 3 days',
      icon: Icons.speed,
      color: Colors.red,
      isUnlocked: false,
      progress: 0,
      target: 1,
      category: 'Special',
      points: 75,
    ),
    Achievement(
      id: '6',
      title: 'Social Butterfly',
      description: 'Join 3 study groups',
      icon: Icons.group,
      color: Colors.pink,
      isUnlocked: false,
      progress: 1,
      target: 3,
      category: 'Social',
      points: 25,
    ),
    Achievement(
      id: '7',
      title: 'Marathon Learner',
      description: 'Study for 30 consecutive days',
      icon: Icons.emoji_events,
      color: Colors.amber,
      isUnlocked: false,
      progress: 12,
      target: 30,
      category: 'Streak',
      points: 100,
    ),
    Achievement(
      id: '8',
      title: 'Perfect Score',
      description: 'Get 100% on your first quiz',
      icon: Icons.star,
      color: Colors.yellow,
      isUnlocked: true,
      unlockedAt: DateTime.now().subtract(const Duration(days: 3)),
      progress: 1,
      target: 1,
      category: 'Learning',
      points: 20,
    ),
  ];
});

class AchievementWidget extends ConsumerStatefulWidget {
  const AchievementWidget({super.key});

  @override
  ConsumerState<AchievementWidget> createState() => _AchievementWidgetState();
}

class _AchievementWidgetState extends ConsumerState<AchievementWidget> {
  String _selectedCategory = 'All';
  final List<String> _categories = ['All', 'Learning', 'Completion', 'Streak', 'Social', 'Special'];

  @override
  Widget build(BuildContext context) {
    final achievements = ref.watch(achievementsProvider);
    final filteredAchievements = _selectedCategory == 'All'
        ? achievements
        : achievements.where((a) => a.category == _selectedCategory).toList();
    
    final unlockedCount = achievements.where((a) => a.isUnlocked).length;
    final totalPoints = achievements.where((a) => a.isUnlocked).fold(0, (sum, a) => sum + a.points);

    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
      ),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header
            Row(
              children: [
                const Icon(
                  Icons.emoji_events,
                  color: AppTheme.primaryColor,
                ),
                const SizedBox(width: 8),
                const Text(
                  'Achievements',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const Spacer(),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 8,
                    vertical: 4,
                  ),
                  decoration: BoxDecoration(
                    color: AppTheme.primaryColor.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Text(
                    '$totalPoints pts',
                    style: const TextStyle(
                      color: AppTheme.primaryColor,
                      fontWeight: FontWeight.bold,
                      fontSize: 12,
                    ),
                  ),
                ),
              ],
            ),
            
            const SizedBox(height: 16),
            
            // Stats
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.grey[50],
                borderRadius: BorderRadius.circular(8),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: _buildStatItem(
                      'Unlocked',
                      '$unlockedCount/${achievements.length}',
                      Icons.lock_open,
                    ),
                  ),
                  Container(
                    width: 1,
                    height: 30,
                    color: Colors.grey[300],
                  ),
                  Expanded(
                    child: _buildStatItem(
                      'Total Points',
                      totalPoints.toString(),
                      Icons.stars,
                    ),
                  ),
                  Container(
                    width: 1,
                    height: 30,
                    color: Colors.grey[300],
                  ),
                  Expanded(
                    child: _buildStatItem(
                      'Progress',
                      '${((unlockedCount / achievements.length) * 100).round()}%',
                      Icons.trending_up,
                    ),
                  ),
                ],
              ),
            ),
            
            const SizedBox(height: 16),
            
            // Category filter
            SizedBox(
              height: 40,
              child: ListView.builder(
                scrollDirection: Axis.horizontal,
                itemCount: _categories.length,
                itemBuilder: (context, index) {
                  final category = _categories[index];
                  final isSelected = category == _selectedCategory;
                  
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: FilterChip(
                      label: Text(
                        category,
                        style: TextStyle(
                          color: isSelected ? Colors.white : Colors.grey[700],
                          fontWeight: isSelected ? FontWeight.w600 : FontWeight.normal,
                        ),
                      ),
                      selected: isSelected,
                      onSelected: (selected) {
                        setState(() {
                          _selectedCategory = category;
                        });
                      },
                      backgroundColor: Colors.grey[200],
                      selectedColor: AppTheme.primaryColor,
                      checkmarkColor: Colors.white,
                    ),
                  );
                },
              ),
            ),
            
            const SizedBox(height: 16),
            
            // Achievements grid
            GridView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                crossAxisSpacing: 12,
                mainAxisSpacing: 12,
                childAspectRatio: 1.1,
              ),
              itemCount: filteredAchievements.length,
              itemBuilder: (context, index) {
                final achievement = filteredAchievements[index];
                return _buildAchievementCard(achievement);
              },
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStatItem(String label, String value, IconData icon) {
    return Column(
      children: [
        Icon(
          icon,
          size: 20,
          color: AppTheme.primaryColor,
        ),
        const SizedBox(height: 4),
        Text(
          value,
          style: const TextStyle(
            fontWeight: FontWeight.bold,
            fontSize: 16,
          ),
        ),
        Text(
          label,
          style: TextStyle(
            fontSize: 12,
            color: Colors.grey[600],
          ),
        ),
      ],
    );
  }

  Widget _buildAchievementCard(Achievement achievement) {
    return GestureDetector(
      onTap: () => _showAchievementDetails(achievement),
      child: Container(
        decoration: BoxDecoration(
          color: achievement.isUnlocked ? Colors.white : Colors.grey[100],
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: achievement.isUnlocked 
                ? achievement.color.withOpacity(0.3)
                : Colors.grey[300]!,
            width: 2,
          ),
          boxShadow: achievement.isUnlocked
              ? [
                  BoxShadow(
                    color: achievement.color.withOpacity(0.1),
                    blurRadius: 8,
                    offset: const Offset(0, 2),
                  ),
                ]
              : null,
        ),
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              // Icon with progress
              Stack(
                alignment: Alignment.center,
                children: [
                  if (!achievement.isUnlocked && achievement.progress > 0)
                    SizedBox(
                      width: 50,
                      height: 50,
                      child: CircularProgressIndicator(
                        value: achievement.progressPercentage,
                        strokeWidth: 3,
                        backgroundColor: Colors.grey[300],
                        valueColor: AlwaysStoppedAnimation<Color>(
                          achievement.color,
                        ),
                      ),
                    ),
                  Container(
                    width: 40,
                    height: 40,
                    decoration: BoxDecoration(
                      color: achievement.isUnlocked
                          ? achievement.color
                          : Colors.grey[400],
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      achievement.icon,
                      color: Colors.white,
                      size: 24,
                    ),
                  ),
                  if (achievement.isUnlocked)
                    Positioned(
                      top: 0,
                      right: 0,
                      child: Container(
                        width: 16,
                        height: 16,
                        decoration: const BoxDecoration(
                          color: Colors.green,
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(
                          Icons.check,
                          color: Colors.white,
                          size: 12,
                        ),
                      ),
                    ),
                ],
              ),
              
              const SizedBox(height: 8),
              
              // Title
              Text(
                achievement.title,
                style: TextStyle(
                  fontWeight: FontWeight.bold,
                  fontSize: 14,
                  color: achievement.isUnlocked ? Colors.black : Colors.grey[600],
                ),
                textAlign: TextAlign.center,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
              
              const SizedBox(height: 4),
              
              // Progress or points
              if (achievement.isUnlocked)
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 6,
                    vertical: 2,
                  ),
                  decoration: BoxDecoration(
                    color: achievement.color.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    '+${achievement.points} pts',
                    style: TextStyle(
                      color: achievement.color,
                      fontWeight: FontWeight.bold,
                      fontSize: 10,
                    ),
                  ),
                )
              else
                Text(
                  '${achievement.progress}/${achievement.target}',
                  style: TextStyle(
                    fontSize: 12,
                    color: Colors.grey[600],
                    fontWeight: FontWeight.w500,
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }

  void _showAchievementDetails(Achievement achievement) {
    showDialog(
      context: context,
      builder: (context) => Dialog(
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
        ),
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              // Icon
              Container(
                width: 80,
                height: 80,
                decoration: BoxDecoration(
                  color: achievement.isUnlocked
                      ? achievement.color
                      : Colors.grey[400],
                  shape: BoxShape.circle,
                ),
                child: Icon(
                  achievement.icon,
                  color: Colors.white,
                  size: 40,
                ),
              ),
              
              const SizedBox(height: 16),
              
              // Title
              Text(
                achievement.title,
                style: const TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                ),
                textAlign: TextAlign.center,
              ),
              
              const SizedBox(height: 8),
              
              // Description
              Text(
                achievement.description,
                style: TextStyle(
                  fontSize: 14,
                  color: Colors.grey[600],
                ),
                textAlign: TextAlign.center,
              ),
              
              const SizedBox(height: 16),
              
              // Status
              if (achievement.isUnlocked)
                Column(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 8,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.green.withOpacity(0.1),
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(
                            Icons.check_circle,
                            color: Colors.green,
                            size: 16,
                          ),
                          const SizedBox(width: 6),
                          Text(
                            'Unlocked • +${achievement.points} points',
                            style: const TextStyle(
                              color: Colors.green,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ],
                      ),
                    ),
                    if (achievement.unlockedAt != null) ..[
                      const SizedBox(height: 8),
                      Text(
                        'Unlocked ${_formatDate(achievement.unlockedAt!)}',
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.grey[600],
                        ),
                      ),
                    ],
                  ],
                )
              else
                Column(
                  children: [
                    LinearProgressIndicator(
                      value: achievement.progressPercentage,
                      backgroundColor: Colors.grey[300],
                      valueColor: AlwaysStoppedAnimation<Color>(
                        achievement.color,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'Progress: ${achievement.progress}/${achievement.target}',
                      style: TextStyle(
                        fontSize: 14,
                        color: Colors.grey[600],
                      ),
                    ),
                  ],
                ),
              
              const SizedBox(height: 20),
              
              // Close button
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: () => Navigator.of(context).pop(),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppTheme.primaryColor,
                    foregroundColor: Colors.white,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(8),
                    ),
                  ),
                  child: const Text('Close'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  String _formatDate(DateTime date) {
    final now = DateTime.now();
    final difference = now.difference(date).inDays;
    
    if (difference == 0) {
      return 'today';
    } else if (difference == 1) {
      return 'yesterday';
    } else if (difference < 7) {
      return '$difference days ago';
    } else {
      return '${date.day}/${date.month}/${date.year}';
    }
  }
}