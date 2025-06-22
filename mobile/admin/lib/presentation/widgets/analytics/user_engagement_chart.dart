import 'package:flutter/material.dart';
import 'package:fl_chart/fl_chart.dart';
import 'package:intl/intl.dart';
import '../../../data/models/analytics_model.dart';

class UserEngagementChart extends StatelessWidget {
  final int activeUsers;
  final int newUsers;
  final List<TimeSeriesData> usersByPeriod;

  const UserEngagementChart({
    Key? key,
    required this.activeUsers,
    required this.newUsers,
    required this.usersByPeriod,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'User Growth Over Time',
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 8),
        Text(
          'Active Users: $activeUsers | New Users: $newUsers',
          style: TextStyle(fontSize: 14, color: Colors.grey[600]),
        ),
        const SizedBox(height: 16),
        Expanded(
          child: usersByPeriod.isEmpty
              ? const Center(child: Text('No user data available'))
              : BarChart(mainBarData()),
        ),
      ],
    );
  }

  BarChartData mainBarData() {
    return BarChartData(
      alignment: BarChartAlignment.spaceAround,
      barTouchData: BarTouchData(
        touchTooltipData: BarTouchTooltipData(
          tooltipBgColor: Colors.blueAccent.withOpacity(0.8),
          getTooltipItem: (group, groupIndex, rod, rodIndex) {
            final index = group.x.toInt();
            if (index >= 0 && index < usersByPeriod.length) {
              final data = usersByPeriod[index];
              return BarTooltipItem(
                '${DateFormat('MM/dd').format(data.timestamp)}\n${data.value.toInt()} users',
                const TextStyle(color: Colors.white),
              );
            }
            return null;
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
            getTitlesWidget: bottomTitles,
            reservedSize: 30,
          ),
        ),
        leftTitles: AxisTitles(
          sideTitles: SideTitles(
            showTitles: true,
            reservedSize: 42,
            interval: _calculateYInterval(),
            getTitlesWidget: leftTitles,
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
      barGroups: _createBarGroups(),
      maxY: _getMaxY() * 1.2, // Add 20% padding to the top
    );
  }

  Widget bottomTitles(double value, TitleMeta meta) {
    final int index = value.toInt();
    if (index < 0 || index >= usersByPeriod.length) {
      return const SizedBox.shrink();
    }

    final style = TextStyle(
      fontWeight: FontWeight.bold,
      fontSize: 12,
      color: Colors.grey[600],
    );

    // Show fewer labels if there are many data points
    if (usersByPeriod.length > 10) {
      if (index % (usersByPeriod.length ~/ 5) != 0 && index != usersByPeriod.length - 1) {
        return const SizedBox.shrink();
      }
    }

    return SideTitleWidget(
      axisSide: meta.axisSide,
      child: Text(DateFormat('MM/dd').format(usersByPeriod[index].timestamp), style: style),
    );
  }

  Widget leftTitles(double value, TitleMeta meta) {
    if (value == 0) {
      return const SizedBox.shrink();
    }

    final style = TextStyle(
      fontWeight: FontWeight.bold,
      fontSize: 12,
      color: Colors.grey[600],
    );

    return SideTitleWidget(
      axisSide: meta.axisSide,
      child: Text(value.toInt().toString(), style: style),
    );
  }

  List<BarChartGroupData> _createBarGroups() {
    return List.generate(usersByPeriod.length, (index) {
      return BarChartGroupData(
        x: index,
        barRods: [
          BarChartRodData(
            toY: usersByPeriod[index].value,
            gradient: const LinearGradient(
              colors: [Colors.blue, Colors.lightBlueAccent],
              begin: Alignment.bottomCenter,
              end: Alignment.topCenter,
            ),
            borderRadius: const BorderRadius.only(
              topLeft: Radius.circular(4),
              topRight: Radius.circular(4),
            ),
            width: _calculateBarWidth(),
          ),
        ],
      );
    });
  }

  double _getMaxY() {
    if (usersByPeriod.isEmpty) return 100;
    return usersByPeriod.map((data) => data.value).reduce((a, b) => a > b ? a : b);
  }

  double _calculateYInterval() {
    final maxY = _getMaxY();
    if (maxY <= 50) return 10;
    if (maxY <= 100) return 20;
    if (maxY <= 500) return 100;
    if (maxY <= 1000) return 200;
    return maxY / 5;
  }

  double _calculateBarWidth() {
    // Adjust bar width based on number of data points
    if (usersByPeriod.length <= 5) return 30;
    if (usersByPeriod.length <= 10) return 20;
    if (usersByPeriod.length <= 20) return 15;
    return 10;
  }
}