import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/app_theme.dart';

// Study streak data model
class StudyStreakData {
  final int currentStreak;
  final int longestStreak;
  final DateTime? lastStudyDate;
  final List<DateTime> studyDates;
  final int totalStudyDays;
  final double averageSessionTime;
  final Map<DateTime, double> dailyStudyTime;

  const StudyStreakData({
    required this.currentStreak,
    required this.longestStreak,
    this.lastStudyDate,
    required this.studyDates,
    required this.totalStudyDays,
    required this.averageSessionTime,
    required this.dailyStudyTime,
  });

  bool get isActiveToday {
    if (lastStudyDate == null) return false;
    final today = DateTime.now();
    final lastStudy = lastStudyDate!;
    return lastStudy.year == today.year &&
           lastStudy.month == today.month &&
           lastStudy.day == today.day;
  }

  bool get streakAtRisk {
    if (lastStudyDate == null) return true;
    final yesterday = DateTime.now().subtract(const Duration(days: 1));
    final lastStudy = lastStudyDate!;
    return lastStudy.year == yesterday.year &&
           lastStudy.month == yesterday.month &&
           lastStudy.day == yesterday.day;
  }
}

// Mock study streak provider
final studyStreakProvider = Provider<StudyStreakData>((ref) {
  final now = DateTime.now();
  final studyDates = <DateTime>[];
  final dailyStudyTime = <DateTime, double>{};
  
  // Generate mock study data for the last 30 days
  for (int i = 0; i < 30; i++) {
    final date = now.subtract(Duration(days: i));
    // Simulate 80% study consistency
    if (i < 7 || (i % 5 != 0)) { // Current 7-day streak + some past days
      studyDates.add(date);
      dailyStudyTime[date] = 1.5 + (i % 3) * 0.5; // 1.5-3 hours
    }
  }
  
  return StudyStreakData(
    currentStreak: 7,
    longestStreak: 12,
    lastStudyDate: now,
    studyDates: studyDates,
    totalStudyDays: studyDates.length,
    averageSessionTime: 2.1,
    dailyStudyTime: dailyStudyTime,
  );
});

class StudyStreakWidget extends ConsumerWidget {
  const StudyStreakWidget({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final streakData = ref.watch(studyStreakProvider);
    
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
                Icon(
                  Icons.local_fire_department,
                  color: _getStreakColor(streakData.currentStreak),
                ),
                const SizedBox(width: 8),
                const Text(
                  'Study Streak',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const Spacer(),
                if (streakData.isActiveToday)
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 8,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: Colors.green.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: const Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          Icons.check_circle,
                          color: Colors.green,
                          size: 14,
                        ),
                        SizedBox(width: 4),
                        Text(
                          'Today',
                          style: TextStyle(
                            color: Colors.green,
                            fontWeight: FontWeight.bold,
                            fontSize: 12,
                          ),
                        ),
                      ],
                    ),
                  ),
              ],
            ),
            
            const SizedBox(height: 16),
            
            // Current streak display
            Center(
              child: Column(
                children: [
                  Container(
                    width: 100,
                    height: 100,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      gradient: LinearGradient(
                        colors: [
                          _getStreakColor(streakData.currentStreak),
                          _getStreakColor(streakData.currentStreak).withOpacity(0.7),
                        ],
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                      ),
                      boxShadow: [
                        BoxShadow(
                          color: _getStreakColor(streakData.currentStreak).withOpacity(0.3),
                          blurRadius: 10,
                          offset: const Offset(0, 4),
                        ),
                      ],
                    ),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Text(
                          streakData.currentStreak.toString(),
                          style: const TextStyle(
                            fontSize: 32,
                            fontWeight: FontWeight.bold,
                            color: Colors.white,
                          ),
                        ),
                        const Text(
                          'DAYS',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: Colors.white,
                            letterSpacing: 1,
                          ),
                        ),
                      ],
                    ),
                  ),
                  
                  const SizedBox(height: 12),
                  
                  Text(
                    _getStreakMessage(streakData.currentStreak),
                    style: TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                      color: _getStreakColor(streakData.currentStreak),
                    ),
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
            ),
            
            const SizedBox(height: 20),
            
            // Stats row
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
                      'Longest',
                      '${streakData.longestStreak} days',
                      Icons.emoji_events,
                    ),
                  ),
                  Container(
                    width: 1,
                    height: 30,
                    color: Colors.grey[300],
                  ),
                  Expanded(
                    child: _buildStatItem(
                      'Total Days',
                      streakData.totalStudyDays.toString(),
                      Icons.calendar_today,
                    ),
                  ),
                  Container(
                    width: 1,
                    height: 30,
                    color: Colors.grey[300],
                  ),
                  Expanded(
                    child: _buildStatItem(
                      'Avg Session',
                      '${streakData.averageSessionTime.toStringAsFixed(1)}h',
                      Icons.access_time,
                    ),
                  ),
                ],
              ),
            ),
            
            const SizedBox(height: 16),
            
            // Calendar view
            _buildCalendarView(streakData),
            
            const SizedBox(height: 16),
            
            // Motivation section
            if (!streakData.isActiveToday)
              _buildMotivationSection(streakData),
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
            fontSize: 14,
          ),
        ),
        Text(
          label,
          style: TextStyle(
            fontSize: 11,
            color: Colors.grey[600],
          ),
        ),
      ],
    );
  }

  Widget _buildCalendarView(StudyStreakData streakData) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Last 7 Days',
          style: TextStyle(
            fontWeight: FontWeight.w600,
            fontSize: 14,
          ),
        ),
        const SizedBox(height: 8),
        Row(
          children: List.generate(7, (index) {
            final date = DateTime.now().subtract(Duration(days: 6 - index));
            final hasStudied = streakData.studyDates.any((studyDate) =>
                studyDate.year == date.year &&
                studyDate.month == date.month &&
                studyDate.day == date.day);
            final studyTime = streakData.dailyStudyTime[date] ?? 0.0;
            
            return Expanded(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 2),
                child: Column(
                  children: [
                    Container(
                      width: 40,
                      height: 40,
                      decoration: BoxDecoration(
                        color: hasStudied
                            ? _getStreakColor(streakData.currentStreak)
                            : Colors.grey[200],
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(
                          color: _isToday(date)
                              ? AppTheme.primaryColor
                              : Colors.transparent,
                          width: 2,
                        ),
                      ),
                      child: Center(
                        child: hasStudied
                            ? const Icon(
                                Icons.check,
                                color: Colors.white,
                                size: 20,
                              )
                            : Text(
                                date.day.toString(),
                                style: TextStyle(
                                  color: Colors.grey[600],
                                  fontWeight: FontWeight.w500,
                                ),
                              ),
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      _getDayLabel(date),
                      style: TextStyle(
                        fontSize: 10,
                        color: Colors.grey[600],
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                    if (hasStudied && studyTime > 0)
                      Text(
                        '${studyTime.toStringAsFixed(1)}h',
                        style: TextStyle(
                          fontSize: 9,
                          color: Colors.grey[500],
                        ),
                      ),
                  ],
                ),
              ),
            );
          }),
        ),
      ],
    );
  }

  Widget _buildMotivationSection(StudyStreakData streakData) {
    final isAtRisk = streakData.streakAtRisk;
    
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: isAtRisk
            ? Colors.orange.withOpacity(0.1)
            : AppTheme.primaryColor.withOpacity(0.1),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(
          color: isAtRisk ? Colors.orange : AppTheme.primaryColor,
          width: 1,
        ),
      ),
      child: Row(
        children: [
          Icon(
            isAtRisk ? Icons.warning : Icons.lightbulb,
            color: isAtRisk ? Colors.orange : AppTheme.primaryColor,
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  isAtRisk ? 'Streak at Risk!' : 'Keep it up!',
                  style: TextStyle(
                    fontWeight: FontWeight.bold,
                    color: isAtRisk ? Colors.orange : AppTheme.primaryColor,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  isAtRisk
                      ? 'Study today to maintain your ${streakData.currentStreak}-day streak'
                      : 'You\'re doing great! Study today to extend your streak.',
                  style: TextStyle(
                    fontSize: 12,
                    color: isAtRisk ? Colors.orange[700] : AppTheme.primaryColor,
                  ),
                ),
              ],
            ),
          ),
          ElevatedButton(
            onPressed: () {
              // Navigate to courses or start studying
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: isAtRisk ? Colors.orange : AppTheme.primaryColor,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(
                horizontal: 16,
                vertical: 8,
              ),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(20),
              ),
            ),
            child: const Text(
              'Study Now',
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Color _getStreakColor(int streak) {
    if (streak >= 30) return Colors.purple;
    if (streak >= 14) return Colors.orange;
    if (streak >= 7) return Colors.green;
    if (streak >= 3) return Colors.blue;
    return Colors.grey;
  }

  String _getStreakMessage(int streak) {
    if (streak >= 30) return 'Legendary Learner! 🏆';
    if (streak >= 14) return 'Streak Master! 🔥';
    if (streak >= 7) return 'Week Warrior! ⚡';
    if (streak >= 3) return 'Getting Started! 💪';
    if (streak >= 1) return 'Keep Going! 🌟';
    return 'Start Your Journey! 🚀';
  }

  bool _isToday(DateTime date) {
    final now = DateTime.now();
    return date.year == now.year &&
           date.month == now.month &&
           date.day == now.day;
  }

  String _getDayLabel(DateTime date) {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days[date.weekday - 1];
  }
}

// Streak milestone widget for achievements
class StreakMilestoneWidget extends StatelessWidget {
  final int currentStreak;
  final int nextMilestone;
  
  const StreakMilestoneWidget({
    super.key,
    required this.currentStreak,
    required this.nextMilestone,
  });

  @override
  Widget build(BuildContext context) {
    final progress = currentStreak / nextMilestone;
    final remaining = nextMilestone - currentStreak;
    
    return Card(
      elevation: 1,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(8),
      ),
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(
                  Icons.flag,
                  color: AppTheme.primaryColor,
                  size: 16,
                ),
                const SizedBox(width: 6),
                Text(
                  'Next Milestone: $nextMilestone days',
                  style: const TextStyle(
                    fontWeight: FontWeight.w600,
                    fontSize: 12,
                  ),
                ),
              ],
            ),
            
            const SizedBox(height: 8),
            
            LinearProgressIndicator(
              value: progress.clamp(0.0, 1.0),
              backgroundColor: Colors.grey[200],
              valueColor: const AlwaysStoppedAnimation<Color>(
                AppTheme.primaryColor,
              ),
            ),
            
            const SizedBox(height: 6),
            
            Text(
              remaining > 0
                  ? '$remaining more days to reach milestone'
                  : 'Milestone achieved! 🎉',
              style: TextStyle(
                fontSize: 11,
                color: Colors.grey[600],
              ),
            ),
          ],
        ),
      ),
    );
  }
}