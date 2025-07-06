import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/app_theme.dart';

// Mock data model for progress chart
class ProgressData {
  final DateTime date;
  final double studyHours;
  final int lessonsCompleted;
  final int quizzesCompleted;

  const ProgressData({
    required this.date,
    required this.studyHours,
    required this.lessonsCompleted,
    required this.quizzesCompleted,
  });
}

class ProgressChartWidget extends ConsumerStatefulWidget {
  const ProgressChartWidget({super.key});

  @override
  ConsumerState<ProgressChartWidget> createState() => _ProgressChartWidgetState();
}

class _ProgressChartWidgetState extends ConsumerState<ProgressChartWidget> {
  String _selectedPeriod = 'Week';
  final List<String> _periods = ['Week', 'Month', 'Year'];
  
  // Mock data for demonstration
  final List<ProgressData> _weeklyData = [
    ProgressData(
      date: DateTime.now().subtract(const Duration(days: 6)),
      studyHours: 2.5,
      lessonsCompleted: 3,
      quizzesCompleted: 1,
    ),
    ProgressData(
      date: DateTime.now().subtract(const Duration(days: 5)),
      studyHours: 1.8,
      lessonsCompleted: 2,
      quizzesCompleted: 0,
    ),
    ProgressData(
      date: DateTime.now().subtract(const Duration(days: 4)),
      studyHours: 3.2,
      lessonsCompleted: 4,
      quizzesCompleted: 2,
    ),
    ProgressData(
      date: DateTime.now().subtract(const Duration(days: 3)),
      studyHours: 0.0,
      lessonsCompleted: 0,
      quizzesCompleted: 0,
    ),
    ProgressData(
      date: DateTime.now().subtract(const Duration(days: 2)),
      studyHours: 2.1,
      lessonsCompleted: 2,
      quizzesCompleted: 1,
    ),
    ProgressData(
      date: DateTime.now().subtract(const Duration(days: 1)),
      studyHours: 4.0,
      lessonsCompleted: 5,
      quizzesCompleted: 3,
    ),
    ProgressData(
      date: DateTime.now(),
      studyHours: 1.5,
      lessonsCompleted: 2,
      quizzesCompleted: 1,
    ),
  ];

  @override
  Widget build(BuildContext context) {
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
            // Header with period selector
            Row(
              children: [
                const Icon(
                  Icons.trending_up,
                  color: AppTheme.primaryColor,
                ),
                const SizedBox(width: 8),
                const Text(
                  'Learning Progress',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const Spacer(),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12),
                  decoration: BoxDecoration(
                    border: Border.all(color: Colors.grey[300]!),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: DropdownButtonHideUnderline(
                    child: DropdownButton<String>(
                      value: _selectedPeriod,
                      items: _periods.map((period) {
                        return DropdownMenuItem(
                          value: period,
                          child: Text(
                            period,
                            style: const TextStyle(fontSize: 14),
                          ),
                        );
                      }).toList(),
                      onChanged: (value) {
                        setState(() {
                          _selectedPeriod = value!;
                        });
                      },
                    ),
                  ),
                ),
              ],
            ),
            
            const SizedBox(height: 20),
            
            // Chart
            SizedBox(
              height: 200,
              child: _buildChart(),
            ),
            
            const SizedBox(height: 16),
            
            // Legend
            _buildLegend(),
            
            const SizedBox(height: 16),
            
            // Summary Stats
            _buildSummaryStats(),
          ],
        ),
      ),
    );
  }

  Widget _buildChart() {
    final maxHours = _weeklyData.map((e) => e.studyHours).reduce((a, b) => a > b ? a : b);
    final maxLessons = _weeklyData.map((e) => e.lessonsCompleted).reduce((a, b) => a > b ? a : b);
    
    return Row(
      crossAxisAlignment: CrossAxisAlignment.end,
      children: _weeklyData.asMap().entries.map((entry) {
        final index = entry.key;
        final data = entry.value;
        
        return Expanded(
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 2),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.end,
              children: [
                // Study hours bar
                Expanded(
                  child: Container(
                    margin: const EdgeInsets.only(bottom: 4),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.end,
                      children: [
                        // Hours bar
                        Container(
                          width: double.infinity,
                          height: maxHours > 0 ? (data.studyHours / maxHours) * 120 : 0,
                          decoration: BoxDecoration(
                            color: AppTheme.primaryColor,
                            borderRadius: const BorderRadius.vertical(
                              top: Radius.circular(4),
                            ),
                          ),
                        ),
                        const SizedBox(height: 2),
                        // Lessons bar
                        Container(
                          width: double.infinity,
                          height: maxLessons > 0 ? (data.lessonsCompleted / maxLessons) * 40 : 0,
                          decoration: BoxDecoration(
                            color: Colors.orange,
                            borderRadius: const BorderRadius.vertical(
                              top: Radius.circular(4),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                
                const SizedBox(height: 8),
                
                // Day label
                Text(
                  _getDayLabel(data.date),
                  style: TextStyle(
                    fontSize: 12,
                    color: Colors.grey[600],
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),
          ),
        );
      }).toList(),
    );
  }

  Widget _buildLegend() {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        _buildLegendItem('Study Hours', AppTheme.primaryColor),
        const SizedBox(width: 24),
        _buildLegendItem('Lessons', Colors.orange),
        const SizedBox(width: 24),
        _buildLegendItem('Quizzes', Colors.green),
      ],
    );
  }

  Widget _buildLegendItem(String label, Color color) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 12,
          height: 12,
          decoration: BoxDecoration(
            color: color,
            borderRadius: BorderRadius.circular(2),
          ),
        ),
        const SizedBox(width: 6),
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

  Widget _buildSummaryStats() {
    final totalHours = _weeklyData.fold(0.0, (sum, data) => sum + data.studyHours);
    final totalLessons = _weeklyData.fold(0, (sum, data) => sum + data.lessonsCompleted);
    final totalQuizzes = _weeklyData.fold(0, (sum, data) => sum + data.quizzesCompleted);
    final avgHoursPerDay = totalHours / _weeklyData.length;
    
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.grey[50],
        borderRadius: BorderRadius.circular(8),
      ),
      child: Column(
        children: [
          Row(
            children: [
              Expanded(
                child: _buildSummaryItem(
                  'Total Hours',
                  '${totalHours.toStringAsFixed(1)}h',
                  Icons.access_time,
                ),
              ),
              Expanded(
                child: _buildSummaryItem(
                  'Avg/Day',
                  '${avgHoursPerDay.toStringAsFixed(1)}h',
                  Icons.trending_up,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Expanded(
                child: _buildSummaryItem(
                  'Lessons',
                  totalLessons.toString(),
                  Icons.play_circle_outline,
                ),
              ),
              Expanded(
                child: _buildSummaryItem(
                  'Quizzes',
                  totalQuizzes.toString(),
                  Icons.quiz,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildSummaryItem(String label, String value, IconData icon) {
    return Row(
      children: [
        Icon(
          icon,
          size: 16,
          color: Colors.grey[600],
        ),
        const SizedBox(width: 6),
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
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
        ),
      ],
    );
  }

  String _getDayLabel(DateTime date) {
    final now = DateTime.now();
    final difference = now.difference(date).inDays;
    
    if (difference == 0) {
      return 'Today';
    } else if (difference == 1) {
      return 'Yesterday';
    } else {
      // Return day of week
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      return days[date.weekday - 1];
    }
  }
}

// Additional widget for detailed progress analytics
class DetailedProgressWidget extends StatelessWidget {
  const DetailedProgressWidget({super.key});

  @override
  Widget build(BuildContext context) {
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
            const Row(
              children: [
                Icon(
                  Icons.analytics,
                  color: AppTheme.primaryColor,
                ),
                SizedBox(width: 8),
                Text(
                  'Detailed Analytics',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
            
            const SizedBox(height: 16),
            
            // Performance metrics
            _buildMetricRow('Average Session Time', '45 min', Icons.timer),
            _buildMetricRow('Completion Rate', '87%', Icons.check_circle),
            _buildMetricRow('Quiz Average Score', '92%', Icons.quiz),
            _buildMetricRow('Study Consistency', '6/7 days', Icons.calendar_today),
            
            const SizedBox(height: 16),
            
            // Learning velocity
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: AppTheme.primaryColor.withOpacity(0.1),
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Row(
                children: [
                  Icon(
                    Icons.speed,
                    color: AppTheme.primaryColor,
                  ),
                  SizedBox(width: 8),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Learning Velocity',
                          style: TextStyle(
                            fontWeight: FontWeight.w600,
                            color: AppTheme.primaryColor,
                          ),
                        ),
                        SizedBox(height: 4),
                        Text(
                          'You\'re learning 23% faster than average!',
                          style: TextStyle(
                            fontSize: 12,
                            color: AppTheme.primaryColor,
                          ),
                        ),
                      ],
                    ),
                  ),
                  Icon(
                    Icons.trending_up,
                    color: AppTheme.primaryColor,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildMetricRow(String label, String value, IconData icon) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Row(
        children: [
          Icon(
            icon,
            size: 20,
            color: Colors.grey[600],
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              label,
              style: const TextStyle(
                fontWeight: FontWeight.w500,
              ),
            ),
          ),
          Text(
            value,
            style: const TextStyle(
              fontWeight: FontWeight.bold,
              color: AppTheme.primaryColor,
            ),
          ),
        ],
      ),
    );
  }
}