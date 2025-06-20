import 'package:flutter/material.dart';
import 'package:fl_chart/fl_chart.dart';
import '../../../data/models/analytics_model.dart';

class CoursePerformanceChart extends StatelessWidget {
  final List<CoursePerformance> topCourses;

  const CoursePerformanceChart({
    Key? key,
    required this.topCourses,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Top Performing Courses',
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 16),
        Expanded(
          child: topCourses.isEmpty
              ? const Center(child: Text('No course data available'))
              : _buildChart(),
        ),
      ],
    );
  }

  Widget _buildChart() {
    // Sort courses by revenue for better visualization
    final sortedCourses = List<CoursePerformance>.from(topCourses)
      ..sort((a, b) => b.revenue.compareTo(a.revenue));

    // Limit to top 5 courses for better readability
    final displayCourses = sortedCourses.length > 5 
        ? sortedCourses.sublist(0, 5) 
        : sortedCourses;

    return Row(
      children: [
        // Left side - Bar chart
        Expanded(
          flex: 3,
          child: BarChart(
            BarChartData(
              alignment: BarChartAlignment.spaceAround,
              barTouchData: BarTouchData(
                touchTooltipData: BarTouchTooltipData(
                  tooltipBgColor: Colors.blueAccent.withOpacity(0.8),
                  getTooltipItem: (group, groupIndex, rod, rodIndex) {
                    final course = displayCourses[group.x.toInt()];
                    return BarTooltipItem(
                      '${course.title}\n\$${course.revenue.toStringAsFixed(2)}',
                      const TextStyle(color: Colors.white),
                    );
                  },
                ),
              ),
              titlesData: FlTitlesData(
                show: true,
                rightTitles: AxisTitles(
                  sideTitles: SideTitles(showTitles: false),
                ),
                topTitles: AxisTitles(
                  sideTitles: SideTitles(showTitles: false),
                ),
                bottomTitles: AxisTitles(
                  sideTitles: SideTitles(
                    showTitles: true,
                    getTitlesWidget: (value, meta) {
                      if (value.toInt() >= displayCourses.length) {
                        return const SizedBox.shrink();
                      }
                      
                      final style = TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 12,
                        color: Colors.grey[600],
                      );
                      
                      // Abbreviate course title if too long
                      final title = displayCourses[value.toInt()].title;
                      final displayTitle = title.length > 10 
                          ? '${title.substring(0, 8)}...' 
                          : title;
                      
                      return SideTitleWidget(
                        axisSide: meta.axisSide,
                        child: Text(displayTitle, style: style),
                      );
                    },
                    reservedSize: 30,
                  ),
                ),
                leftTitles: AxisTitles(
                  sideTitles: SideTitles(
                    showTitles: true,
                    reservedSize: 50,
                    getTitlesWidget: (value, meta) {
                      final style = TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 12,
                        color: Colors.grey[600],
                      );
                      
                      return SideTitleWidget(
                        axisSide: meta.axisSide,
                        child: Text('\$${value.toInt()}', style: style),
                      );
                    },
                  ),
                ),
              ),
              borderData: FlBorderData(
                show: true,
                border: Border.all(color: const Color(0xff37434d), width: 1),
              ),
              gridData: FlGridData(
                show: true,
                horizontalInterval: _calculateYInterval(),
                getDrawingHorizontalLine: (value) {
                  return FlLine(
                    color: Colors.grey[300],
                    strokeWidth: 1,
                  );
                },
              ),
              barGroups: List.generate(displayCourses.length, (index) {
                return BarChartGroupData(
                  x: index,
                  barRods: [
                    BarChartRodData(
                      toY: displayCourses[index].revenue,
                      gradient: LinearGradient(
                        colors: [
                          _getColorForIndex(index),
                          _getColorForIndex(index).withOpacity(0.6),
                        ],
                        begin: Alignment.bottomCenter,
                        end: Alignment.topCenter,
                      ),
                      borderRadius: const BorderRadius.only(
                        topLeft: Radius.circular(4),
                        topRight: Radius.circular(4),
                      ),
                      width: 20,
                    ),
                  ],
                );
              }),
              maxY: _getMaxRevenue() * 1.2, // Add 20% padding to the top
            ),
          ),
        ),
        
        // Right side - Legend and stats
        Expanded(
          flex: 2,
          child: Padding(
            padding: const EdgeInsets.only(left: 16.0),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                ...List.generate(displayCourses.length, (index) {
                  final course = displayCourses[index];
                  return Padding(
                    padding: const EdgeInsets.only(bottom: 12.0),
                    child: Row(
                      children: [
                        Container(
                          width: 12,
                          height: 12,
                          decoration: BoxDecoration(
                            color: _getColorForIndex(index),
                            shape: BoxShape.circle,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                course.title,
                                style: const TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.bold,
                                ),
                                overflow: TextOverflow.ellipsis,
                              ),
                              const SizedBox(height: 2),
                              Text(
                                'Enrollments: ${course.enrollments}',
                                style: TextStyle(
                                  fontSize: 11,
                                  color: Colors.grey[600],
                                ),
                              ),
                              Text(
                                'Rating: ${course.rating.toStringAsFixed(1)}',
                                style: TextStyle(
                                  fontSize: 11,
                                  color: Colors.grey[600],
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  );
                }),
              ],
            ),
          ),
        ),
      ],
    );
  }

  double _getMaxRevenue() {
    if (topCourses.isEmpty) return 1000;
    return topCourses.map((course) => course.revenue).reduce((a, b) => a > b ? a : b);
  }

  double _calculateYInterval() {
    final maxY = _getMaxRevenue();
    if (maxY <= 100) return 20;
    if (maxY <= 500) return 100;
    if (maxY <= 1000) return 200;
    if (maxY <= 5000) return 1000;
    return maxY / 5;
  }

  Color _getColorForIndex(int index) {
    final colors = [
      Colors.purple,
      Colors.blue,
      Colors.teal,
      Colors.amber,
      Colors.redAccent,
      Colors.green,
      Colors.orange,
    ];
    return colors[index % colors.length];
  }
}