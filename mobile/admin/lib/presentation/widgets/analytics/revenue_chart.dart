import 'package:flutter/material.dart';
import 'package:fl_chart/fl_chart.dart';
import 'package:intl/intl.dart';
import '../../../data/models/analytics_model.dart';

class RevenueChart extends StatelessWidget {
  final double totalRevenue;
  final List<TimeSeriesData> revenueByPeriod;

  const RevenueChart({
    Key? key,
    required this.totalRevenue,
    required this.revenueByPeriod,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Revenue Over Time',
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 8),
        Text(
          'Total: \$${totalRevenue.toStringAsFixed(2)}',
          style: TextStyle(fontSize: 14, color: Colors.grey[600]),
        ),
        const SizedBox(height: 16),
        Expanded(
          child: revenueByPeriod.isEmpty
              ? const Center(child: Text('No revenue data available'))
              : LineChart(mainData()),
        ),
      ],
    );
  }

  LineChartData mainData() {
    return LineChartData(
      gridData: FlGridData(
        show: true,
        drawVerticalLine: true,
        horizontalInterval: _calculateYInterval(),
        verticalInterval: 1,
        getDrawingHorizontalLine: (value) {
          return FlLine(
            color: Colors.grey[300],
            strokeWidth: 1,
          );
        },
        getDrawingVerticalLine: (value) {
          return FlLine(
            color: Colors.grey[300],
            strokeWidth: 1,
          );
        },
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
            reservedSize: 30,
            interval: 1,
            getTitlesWidget: bottomTitleWidgets,
          ),
        ),
        leftTitles: AxisTitles(
          sideTitles: SideTitles(
            showTitles: true,
            interval: _calculateYInterval(),
            getTitlesWidget: leftTitleWidgets,
            reservedSize: 42,
          ),
        ),
      ),
      borderData: FlBorderData(
        show: true,
        border: Border.all(color: const Color(0xff37434d), width: 1),
      ),
      minX: 0,
      maxX: revenueByPeriod.length.toDouble() - 1,
      minY: 0,
      maxY: _getMaxY() * 1.2, // Add 20% padding to the top
      lineTouchData: LineTouchData(
        touchTooltipData: LineTouchTooltipData(
          tooltipBgColor: Colors.blueAccent.withOpacity(0.8),
          getTooltipItems: (List<LineBarSpot> touchedSpots) {
            return touchedSpots.map((spot) {
              final index = spot.x.toInt();
              if (index >= 0 && index < revenueByPeriod.length) {
                final data = revenueByPeriod[index];
                return LineTooltipItem(
                  '${DateFormat('MM/dd').format(data.timestamp)}\n\$${spot.y.toStringAsFixed(2)}',
                  const TextStyle(color: Colors.white),
                );
              }
              return null;
            }).toList();
          },
        ),
      ),
      lineBarsData: [
        LineChartBarData(
          spots: _createSpots(),
          isCurved: true,
          gradient: const LinearGradient(
            colors: [Color(0xff23b6e6), Color(0xff02d39a)],
          ),
          barWidth: 3,
          isStrokeCapRound: true,
          dotData: FlDotData(
            show: true,
            getDotPainter: (spot, percent, barData, index) {
              return FlDotCirclePainter(
                radius: 4,
                color: const Color(0xff02d39a),
                strokeWidth: 2,
                strokeColor: Colors.white,
              );
            },
          ),
          belowBarData: BarAreaData(
            show: true,
            gradient: LinearGradient(
              colors: [
                const Color(0xff23b6e6).withOpacity(0.3),
                const Color(0xff02d39a).withOpacity(0.0),
              ],
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
            ),
          ),
        ),
      ],
    );
  }

  Widget bottomTitleWidgets(double value, TitleMeta meta) {
    final int index = value.toInt();
    if (index < 0 || index >= revenueByPeriod.length) {
      return const SizedBox.shrink();
    }

    final style = TextStyle(
      fontWeight: FontWeight.bold,
      fontSize: 12,
      color: Colors.grey[600],
    );

    // Show fewer labels if there are many data points
    if (revenueByPeriod.length > 10) {
      if (index % (revenueByPeriod.length ~/ 5) != 0 && index != revenueByPeriod.length - 1) {
        return const SizedBox.shrink();
      }
    }

    return SideTitleWidget(
      axisSide: meta.axisSide,
      child: Text(DateFormat('MM/dd').format(revenueByPeriod[index].timestamp), style: style),
    );
  }

  Widget leftTitleWidgets(double value, TitleMeta meta) {
    final style = TextStyle(
      fontWeight: FontWeight.bold,
      fontSize: 12,
      color: Colors.grey[600],
    );

    return SideTitleWidget(
      axisSide: meta.axisSide,
      child: Text('\$${value.toInt()}', style: style),
    );
  }

  List<FlSpot> _createSpots() {
    return List.generate(revenueByPeriod.length, (index) {
      return FlSpot(index.toDouble(), revenueByPeriod[index].value);
    });
  }

  double _getMaxY() {
    if (revenueByPeriod.isEmpty) return 1000;
    return revenueByPeriod.map((data) => data.value).reduce((a, b) => a > b ? a : b);
  }

  double _calculateYInterval() {
    final maxY = _getMaxY();
    if (maxY <= 100) return 20;
    if (maxY <= 500) return 100;
    if (maxY <= 1000) return 200;
    if (maxY <= 5000) return 1000;
    if (maxY <= 10000) return 2000;
    return maxY / 5;
  }
}