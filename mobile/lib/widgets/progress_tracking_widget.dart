import 'package:flutter/material.dart';
import 'package:fl_chart/fl_chart.dart';

class ProgressTrackingWidget extends StatefulWidget {
  final String courseId;
  final String studentId;

  const ProgressTrackingWidget({
    Key? key,
    required this.courseId,
    required this.studentId,
  }) : super(key: key);

  @override
  State<ProgressTrackingWidget> createState() => _ProgressTrackingWidgetState();
}

class _ProgressTrackingWidgetState extends State<ProgressTrackingWidget>
    with TickerProviderStateMixin {
  late TabController _tabController;
  bool _isLoading = false;
  
  // Mock data
  final CourseProgress _courseProgress = CourseProgress(
    courseId: 'course_1',
    courseName: 'Advanced Flutter Development',
    overallProgress: 0.68,
    completedLessons: 34,
    totalLessons: 50,
    timeSpent: Duration(hours: 45, minutes: 30),
    lastAccessed: DateTime.now().subtract(Duration(hours: 2)),
    currentStreak: 7,
    longestStreak: 15,
    averageSessionTime: Duration(minutes: 45),
    completionRate: 0.85,
  );

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
    _loadProgressData();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _loadProgressData() async {
    setState(() {
      _isLoading = true;
    });
    
    // Simulate API call
    await Future.delayed(Duration(seconds: 1));
    
    setState(() {
      _isLoading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Progress Tracking'),
        backgroundColor: Colors.blue[600],
        foregroundColor: Colors.white,
        bottom: TabBar(
          controller: _tabController,
          labelColor: Colors.white,
          unselectedLabelColor: Colors.white70,
          indicatorColor: Colors.white,
          tabs: [
            Tab(text: 'Overview'),
            Tab(text: 'Analytics'),
            Tab(text: 'Achievements'),
            Tab(text: 'Goals'),
          ],
        ),
      ),
      body: _isLoading
          ? Center(child: CircularProgressIndicator())
          : TabBarView(
              controller: _tabController,
              children: [
                _buildOverviewTab(),
                _buildAnalyticsTab(),
                _buildAchievementsTab(),
                _buildGoalsTab(),
              ],
            ),
    );
  }

  Widget _buildOverviewTab() {
    return SingleChildScrollView(
      padding: EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _buildCourseProgressCard(),
          SizedBox(height: 16),
          _buildQuickStatsRow(),
          SizedBox(height: 16),
          _buildRecentActivityCard(),
          SizedBox(height: 16),
          _buildWeeklyProgressChart(),
        ],
      ),
    );
  }

  Widget _buildCourseProgressCard() {
    return Card(
      elevation: 4,
      child: Padding(
        padding: EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        _courseProgress.courseName,
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      SizedBox(height: 8),
                      Text(
                        '${_courseProgress.completedLessons}/${_courseProgress.totalLessons} lessons completed',
                        style: TextStyle(
                          color: Colors.grey[600],
                          fontSize: 14,
                        ),
                      ),
                    ],
                  ),
                ),
                CircularProgressIndicator(
                  value: _courseProgress.overallProgress,
                  backgroundColor: Colors.grey[300],
                  valueColor: AlwaysStoppedAnimation<Color>(Colors.blue),
                  strokeWidth: 6,
                ),
                SizedBox(width: 8),
                Text(
                  '${(_courseProgress.overallProgress * 100).toInt()}%',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                    color: Colors.blue,
                  ),
                ),
              ],
            ),
            SizedBox(height: 16),
            LinearProgressIndicator(
              value: _courseProgress.overallProgress,
              backgroundColor: Colors.grey[300],
              valueColor: AlwaysStoppedAnimation<Color>(Colors.blue),
            ),
            SizedBox(height: 12),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Last accessed: ${_formatTimeAgo(_courseProgress.lastAccessed)}',
                  style: TextStyle(
                    color: Colors.grey[600],
                    fontSize: 12,
                  ),
                ),
                Text(
                  'Time spent: ${_formatDuration(_courseProgress.timeSpent)}',
                  style: TextStyle(
                    color: Colors.grey[600],
                    fontSize: 12,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildQuickStatsRow() {
    return Row(
      children: [
        Expanded(
          child: _buildStatCard(
            'Current Streak',
            '${_courseProgress.currentStreak} days',
            Icons.local_fire_department,
            Colors.orange,
          ),
        ),
        SizedBox(width: 8),
        Expanded(
          child: _buildStatCard(
            'Completion Rate',
            '${(_courseProgress.completionRate * 100).toInt()}%',
            Icons.check_circle,
            Colors.green,
          ),
        ),
        SizedBox(width: 8),
        Expanded(
          child: _buildStatCard(
            'Avg Session',
            _formatDuration(_courseProgress.averageSessionTime),
            Icons.timer,
            Colors.blue,
          ),
        ),
      ],
    );
  }

  Widget _buildStatCard(String title, String value, IconData icon, Color color) {
    return Card(
      elevation: 2,
      child: Padding(
        padding: EdgeInsets.all(12),
        child: Column(
          children: [
            Icon(icon, color: color, size: 24),
            SizedBox(height: 8),
            Text(
              value,
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.bold,
                color: color,
              ),
            ),
            SizedBox(height: 4),
            Text(
              title,
              style: TextStyle(
                fontSize: 12,
                color: Colors.grey[600],
              ),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildRecentActivityCard() {
    final activities = _generateMockActivities();
    
    return Card(
      elevation: 4,
      child: Padding(
        padding: EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Recent Activity',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            SizedBox(height: 12),
            ...activities.map((activity) => _buildActivityItem(activity)),
          ],
        ),
      ),
    );
  }

  Widget _buildActivityItem(LearningActivity activity) {
    return Padding(
      padding: EdgeInsets.symmetric(vertical: 8),
      child: Row(
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: _getActivityColor(activity.type).withOpacity(0.1),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Icon(
              _getActivityIcon(activity.type),
              color: _getActivityColor(activity.type),
              size: 20,
            ),
          ),
          SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  activity.title,
                  style: TextStyle(
                    fontWeight: FontWeight.w500,
                    fontSize: 14,
                  ),
                ),
                SizedBox(height: 2),
                Text(
                  activity.description,
                  style: TextStyle(
                    color: Colors.grey[600],
                    fontSize: 12,
                  ),
                ),
              ],
            ),
          ),
          Text(
            _formatTimeAgo(activity.timestamp),
            style: TextStyle(
              color: Colors.grey[500],
              fontSize: 11,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildWeeklyProgressChart() {
    return Card(
      elevation: 4,
      child: Padding(
        padding: EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Weekly Progress',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            SizedBox(height: 16),
            Container(
              height: 200,
              child: LineChart(
                LineChartData(
                  gridData: FlGridData(show: true),
                  titlesData: FlTitlesData(
                    leftTitles: AxisTitles(
                      sideTitles: SideTitles(
                        showTitles: true,
                        reservedSize: 40,
                      ),
                    ),
                    bottomTitles: AxisTitles(
                      sideTitles: SideTitles(
                        showTitles: true,
                        getTitlesWidget: (value, meta) {
                          const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
                          if (value.toInt() >= 0 && value.toInt() < days.length) {
                            return Text(days[value.toInt()]);
                          }
                          return Text('');
                        },
                      ),
                    ),
                    topTitles: AxisTitles(sideTitles: SideTitles(showTitles: false)),
                    rightTitles: AxisTitles(sideTitles: SideTitles(showTitles: false)),
                  ),
                  borderData: FlBorderData(show: true),
                  lineBarsData: [
                    LineChartBarData(
                      spots: [
                        FlSpot(0, 2),
                        FlSpot(1, 3),
                        FlSpot(2, 1.5),
                        FlSpot(3, 4),
                        FlSpot(4, 2.5),
                        FlSpot(5, 3.5),
                        FlSpot(6, 2),
                      ],
                      isCurved: true,
                      color: Colors.blue,
                      barWidth: 3,
                      dotData: FlDotData(show: true),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAnalyticsTab() {
    return SingleChildScrollView(
      padding: EdgeInsets.all(16),
      child: Column(
        children: [
          _buildLearningTimeChart(),
          SizedBox(height: 16),
          _buildPerformanceMetrics(),
          SizedBox(height: 16),
          _buildSubjectBreakdown(),
        ],
      ),
    );
  }

  Widget _buildLearningTimeChart() {
    return Card(
      elevation: 4,
      child: Padding(
        padding: EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Learning Time Distribution',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            SizedBox(height: 16),
            Container(
              height: 200,
              child: PieChart(
                PieChartData(
                  sections: [
                    PieChartSectionData(
                      value: 40,
                      title: 'Videos\n40%',
                      color: Colors.blue,
                      radius: 80,
                    ),
                    PieChartSectionData(
                      value: 30,
                      title: 'Reading\n30%',
                      color: Colors.green,
                      radius: 80,
                    ),
                    PieChartSectionData(
                      value: 20,
                      title: 'Quizzes\n20%',
                      color: Colors.orange,
                      radius: 80,
                    ),
                    PieChartSectionData(
                      value: 10,
                      title: 'Other\n10%',
                      color: Colors.purple,
                      radius: 80,
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPerformanceMetrics() {
    return Card(
      elevation: 4,
      child: Padding(
        padding: EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Performance Metrics',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            SizedBox(height: 16),
            _buildMetricRow('Quiz Average', '87%', Colors.green),
            _buildMetricRow('Assignment Score', '92%', Colors.blue),
            _buildMetricRow('Participation', '78%', Colors.orange),
            _buildMetricRow('Attendance', '95%', Colors.purple),
          ],
        ),
      ),
    );
  }

  Widget _buildMetricRow(String label, String value, Color color) {
    return Padding(
      padding: EdgeInsets.symmetric(vertical: 8),
      child: Row(
        children: [
          Expanded(
            child: Text(
              label,
              style: TextStyle(fontSize: 14),
            ),
          ),
          Container(
            width: 100,
            height: 8,
            decoration: BoxDecoration(
              color: Colors.grey[300],
              borderRadius: BorderRadius.circular(4),
            ),
            child: FractionallySizedBox(
              alignment: Alignment.centerLeft,
              widthFactor: double.parse(value.replaceAll('%', '')) / 100,
              child: Container(
                decoration: BoxDecoration(
                  color: color,
                  borderRadius: BorderRadius.circular(4),
                ),
              ),
            ),
          ),
          SizedBox(width: 8),
          Text(
            value,
            style: TextStyle(
              fontWeight: FontWeight.bold,
              color: color,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSubjectBreakdown() {
    final subjects = [
      {'name': 'Flutter Widgets', 'progress': 0.85, 'color': Colors.blue},
      {'name': 'State Management', 'progress': 0.72, 'color': Colors.green},
      {'name': 'Navigation', 'progress': 0.90, 'color': Colors.orange},
      {'name': 'Animations', 'progress': 0.45, 'color': Colors.purple},
    ];

    return Card(
      elevation: 4,
      child: Padding(
        padding: EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Subject Breakdown',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            SizedBox(height: 16),
            ...subjects.map((subject) => _buildSubjectItem(subject)),
          ],
        ),
      ),
    );
  }

  Widget _buildSubjectItem(Map<String, dynamic> subject) {
    return Padding(
      padding: EdgeInsets.symmetric(vertical: 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                subject['name'],
                style: TextStyle(
                  fontWeight: FontWeight.w500,
                  fontSize: 14,
                ),
              ),
              Text(
                '${(subject['progress'] * 100).toInt()}%',
                style: TextStyle(
                  fontWeight: FontWeight.bold,
                  color: subject['color'],
                ),
              ),
            ],
          ),
          SizedBox(height: 4),
          LinearProgressIndicator(
            value: subject['progress'],
            backgroundColor: Colors.grey[300],
            valueColor: AlwaysStoppedAnimation<Color>(subject['color']),
          ),
        ],
      ),
    );
  }

  Widget _buildAchievementsTab() {
    final achievements = _generateMockAchievements();
    
    return SingleChildScrollView(
      padding: EdgeInsets.all(16),
      child: Column(
        children: [
          _buildAchievementStats(),
          SizedBox(height: 16),
          ...achievements.map((achievement) => _buildAchievementCard(achievement)),
        ],
      ),
    );
  }

  Widget _buildAchievementStats() {
    return Card(
      elevation: 4,
      child: Padding(
        padding: EdgeInsets.all(16),
        child: Row(
          children: [
            Expanded(
              child: _buildAchievementStat('Total', '24', Icons.emoji_events, Colors.gold),
            ),
            Expanded(
              child: _buildAchievementStat('This Month', '3', Icons.star, Colors.blue),
            ),
            Expanded(
              child: _buildAchievementStat('Rare', '2', Icons.diamond, Colors.purple),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAchievementStat(String label, String value, IconData icon, Color color) {
    return Column(
      children: [
        Icon(icon, color: color, size: 32),
        SizedBox(height: 8),
        Text(
          value,
          style: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.bold,
            color: color,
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
    return Card(
      elevation: 2,
      margin: EdgeInsets.symmetric(vertical: 4),
      child: ListTile(
        leading: Container(
          width: 50,
          height: 50,
          decoration: BoxDecoration(
            color: achievement.isUnlocked 
                ? Colors.gold.withOpacity(0.1) 
                : Colors.grey.withOpacity(0.1),
            borderRadius: BorderRadius.circular(25),
          ),
          child: Icon(
            achievement.icon,
            color: achievement.isUnlocked ? Colors.gold : Colors.grey,
            size: 24,
          ),
        ),
        title: Text(
          achievement.title,
          style: TextStyle(
            fontWeight: FontWeight.w500,
            color: achievement.isUnlocked ? Colors.black : Colors.grey,
          ),
        ),
        subtitle: Text(
          achievement.description,
          style: TextStyle(
            color: achievement.isUnlocked ? Colors.grey[600] : Colors.grey[400],
          ),
        ),
        trailing: achievement.isUnlocked
            ? Icon(Icons.check_circle, color: Colors.green)
            : Text(
                '${achievement.progress}/${achievement.target}',
                style: TextStyle(color: Colors.grey),
              ),
      ),
    );
  }

  Widget _buildGoalsTab() {
    final goals = _generateMockGoals();
    
    return SingleChildScrollView(
      padding: EdgeInsets.all(16),
      child: Column(
        children: [
          _buildAddGoalButton(),
          SizedBox(height: 16),
          ...goals.map((goal) => _buildGoalCard(goal)),
        ],
      ),
    );
  }

  Widget _buildAddGoalButton() {
    return Card(
      elevation: 4,
      child: InkWell(
        onTap: _showAddGoalDialog,
        child: Padding(
          padding: EdgeInsets.all(16),
          child: Row(
            children: [
              Icon(Icons.add_circle_outline, color: Colors.blue, size: 32),
              SizedBox(width: 16),
              Expanded(
                child: Text(
                  'Set a new learning goal',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w500,
                    color: Colors.blue,
                  ),
                ),
              ),
              Icon(Icons.arrow_forward_ios, color: Colors.blue),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildGoalCard(LearningGoal goal) {
    return Card(
      elevation: 2,
      margin: EdgeInsets.symmetric(vertical: 4),
      child: Padding(
        padding: EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    goal.title,
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                Container(
                  padding: EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: _getGoalStatusColor(goal.status).withOpacity(0.1),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Text(
                    goal.status.toString().split('.').last.toUpperCase(),
                    style: TextStyle(
                      color: _getGoalStatusColor(goal.status),
                      fontSize: 10,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            SizedBox(height: 8),
            Text(
              goal.description,
              style: TextStyle(
                color: Colors.grey[600],
                fontSize: 14,
              ),
            ),
            SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: LinearProgressIndicator(
                    value: goal.progress,
                    backgroundColor: Colors.grey[300],
                    valueColor: AlwaysStoppedAnimation<Color>(
                      _getGoalStatusColor(goal.status),
                    ),
                  ),
                ),
                SizedBox(width: 8),
                Text(
                  '${(goal.progress * 100).toInt()}%',
                  style: TextStyle(
                    fontWeight: FontWeight.bold,
                    color: _getGoalStatusColor(goal.status),
                  ),
                ),
              ],
            ),
            SizedBox(height: 8),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Target: ${goal.targetValue} ${goal.unit}',
                  style: TextStyle(
                    color: Colors.grey[600],
                    fontSize: 12,
                  ),
                ),
                Text(
                  'Due: ${_formatDate(goal.deadline)}',
                  style: TextStyle(
                    color: Colors.grey[600],
                    fontSize: 12,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  void _showAddGoalDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Add Learning Goal'),
        content: Text('Goal creation dialog would be implemented here.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(context),
            child: Text('Create'),
          ),
        ],
      ),
    );
  }

  // Helper methods
  String _formatTimeAgo(DateTime dateTime) {
    final now = DateTime.now();
    final difference = now.difference(dateTime);
    
    if (difference.inDays > 0) {
      return '${difference.inDays}d ago';
    } else if (difference.inHours > 0) {
      return '${difference.inHours}h ago';
    } else {
      return '${difference.inMinutes}m ago';
    }
  }

  String _formatDuration(Duration duration) {
    final hours = duration.inHours;
    final minutes = duration.inMinutes % 60;
    
    if (hours > 0) {
      return '${hours}h ${minutes}m';
    } else {
      return '${minutes}m';
    }
  }

  String _formatDate(DateTime date) {
    return '${date.day}/${date.month}/${date.year}';
  }

  Color _getActivityColor(ActivityType type) {
    switch (type) {
      case ActivityType.lesson:
        return Colors.blue;
      case ActivityType.quiz:
        return Colors.orange;
      case ActivityType.assignment:
        return Colors.green;
      case ActivityType.discussion:
        return Colors.purple;
      default:
        return Colors.grey;
    }
  }

  IconData _getActivityIcon(ActivityType type) {
    switch (type) {
      case ActivityType.lesson:
        return Icons.play_circle;
      case ActivityType.quiz:
        return Icons.quiz;
      case ActivityType.assignment:
        return Icons.assignment;
      case ActivityType.discussion:
        return Icons.forum;
      default:
        return Icons.circle;
    }
  }

  Color _getGoalStatusColor(GoalStatus status) {
    switch (status) {
      case GoalStatus.active:
        return Colors.blue;
      case GoalStatus.completed:
        return Colors.green;
      case GoalStatus.overdue:
        return Colors.red;
      case GoalStatus.paused:
        return Colors.orange;
      default:
        return Colors.grey;
    }
  }

  // Mock data generators
  List<LearningActivity> _generateMockActivities() {
    return [
      LearningActivity(
        id: '1',
        title: 'Completed Flutter Widgets Lesson',
        description: 'Learned about StatefulWidget and StatelessWidget',
        type: ActivityType.lesson,
        timestamp: DateTime.now().subtract(Duration(hours: 2)),
      ),
      LearningActivity(
        id: '2',
        title: 'Submitted State Management Assignment',
        description: 'Provider pattern implementation',
        type: ActivityType.assignment,
        timestamp: DateTime.now().subtract(Duration(hours: 5)),
      ),
      LearningActivity(
        id: '3',
        title: 'Scored 95% on Navigation Quiz',
        description: 'Excellent understanding of routing',
        type: ActivityType.quiz,
        timestamp: DateTime.now().subtract(Duration(days: 1)),
      ),
    ];
  }

  List<Achievement> _generateMockAchievements() {
    return [
      Achievement(
        id: '1',
        title: 'First Steps',
        description: 'Complete your first lesson',
        icon: Icons.baby_changing_station,
        isUnlocked: true,
        progress: 1,
        target: 1,
      ),
      Achievement(
        id: '2',
        title: 'Quiz Master',
        description: 'Score 90% or higher on 5 quizzes',
        icon: Icons.quiz,
        isUnlocked: true,
        progress: 5,
        target: 5,
      ),
      Achievement(
        id: '3',
        title: 'Streak Keeper',
        description: 'Maintain a 7-day learning streak',
        icon: Icons.local_fire_department,
        isUnlocked: false,
        progress: 5,
        target: 7,
      ),
    ];
  }

  List<LearningGoal> _generateMockGoals() {
    return [
      LearningGoal(
        id: '1',
        title: 'Complete Flutter Course',
        description: 'Finish all 50 lessons in the Flutter course',
        targetValue: 50,
        currentValue: 34,
        unit: 'lessons',
        deadline: DateTime.now().add(Duration(days: 30)),
        status: GoalStatus.active,
      ),
      LearningGoal(
        id: '2',
        title: 'Study 10 Hours This Week',
        description: 'Dedicate 10 hours to learning this week',
        targetValue: 10,
        currentValue: 7,
        unit: 'hours',
        deadline: DateTime.now().add(Duration(days: 3)),
        status: GoalStatus.active,
      ),
    ];
  }
}

// Data models
class CourseProgress {
  final String courseId;
  final String courseName;
  final double overallProgress;
  final int completedLessons;
  final int totalLessons;
  final Duration timeSpent;
  final DateTime lastAccessed;
  final int currentStreak;
  final int longestStreak;
  final Duration averageSessionTime;
  final double completionRate;

  CourseProgress({
    required this.courseId,
    required this.courseName,
    required this.overallProgress,
    required this.completedLessons,
    required this.totalLessons,
    required this.timeSpent,
    required this.lastAccessed,
    required this.currentStreak,
    required this.longestStreak,
    required this.averageSessionTime,
    required this.completionRate,
  });
}

enum ActivityType {
  lesson,
  quiz,
  assignment,
  discussion,
}

class LearningActivity {
  final String id;
  final String title;
  final String description;
  final ActivityType type;
  final DateTime timestamp;

  LearningActivity({
    required this.id,
    required this.title,
    required this.description,
    required this.type,
    required this.timestamp,
  });
}

class Achievement {
  final String id;
  final String title;
  final String description;
  final IconData icon;
  final bool isUnlocked;
  final int progress;
  final int target;

  Achievement({
    required this.id,
    required this.title,
    required this.description,
    required this.icon,
    required this.isUnlocked,
    required this.progress,
    required this.target,
  });
}

enum GoalStatus {
  active,
  completed,
  overdue,
  paused,
}

class LearningGoal {
  final String id;
  final String title;
  final String description;
  final int targetValue;
  final int currentValue;
  final String unit;
  final DateTime deadline;
  final GoalStatus status;

  LearningGoal({
    required this.id,
    required this.title,
    required this.description,
    required this.targetValue,
    required this.currentValue,
    required this.unit,
    required this.deadline,
    required this.status,
  });

  double get progress => currentValue / targetValue;
}