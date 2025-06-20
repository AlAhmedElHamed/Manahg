import 'package:flutter/material.dart';

class KpiCard extends StatelessWidget {
  final String title;
  final dynamic value;
  final double percentChange;
  final bool isPositive;
  final IconData icon;

  const KpiCard({
    Key? key,
    required this.title,
    required this.value,
    required this.percentChange,
    required this.isPositive,
    required this.icon,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(8),
        boxShadow: [
          BoxShadow(
            color: Colors.grey.withOpacity(0.1),
            spreadRadius: 1,
            blurRadius: 2,
            offset: const Offset(0, 1),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  title,
                  style: TextStyle(
                    fontSize: 14,
                    color: Colors.grey[600],
                    fontWeight: FontWeight.w500,
                  ),
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: _getIconBackgroundColor().withOpacity(0.1),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Icon(
                  icon,
                  color: _getIconBackgroundColor(),
                  size: 20,
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Text(
            _formatValue(),
            style: const TextStyle(
              fontSize: 24,
              fontWeight: FontWeight.bold,
            ),
            overflow: TextOverflow.ellipsis,
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Icon(
                isPositive ? Icons.arrow_upward : Icons.arrow_downward,
                color: isPositive ? Colors.green : Colors.red,
                size: 16,
              ),
              const SizedBox(width: 4),
              Text(
                '${percentChange.toStringAsFixed(1)}%',
                style: TextStyle(
                  fontSize: 14,
                  color: isPositive ? Colors.green : Colors.red,
                  fontWeight: FontWeight.w500,
                ),
              ),
              const SizedBox(width: 4),
              Text(
                'vs. previous period',
                style: TextStyle(
                  fontSize: 12,
                  color: Colors.grey[600],
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  String _formatValue() {
    if (value is double) {
      if (title.toLowerCase().contains('revenue') ||
          title.toLowerCase().contains('sales') ||
          title.toLowerCase().contains('price')) {
        return '\$${(value as double).toStringAsFixed(2)}';
      }
      return (value as double).toStringAsFixed(1);
    } else if (value is int) {
      return value.toString();
    } else if (value is String) {
      return value;
    }
    return value.toString();
  }

  Color _getIconBackgroundColor() {
    final title = this.title.toLowerCase();
    if (title.contains('revenue') || title.contains('sales')) {
      return Colors.green;
    } else if (title.contains('user') || title.contains('student')) {
      return Colors.blue;
    } else if (title.contains('course')) {
      return Colors.purple;
    } else if (title.contains('completion')) {
      return Colors.teal;
    } else if (title.contains('retention')) {
      return Colors.orange;
    } else {
      return Colors.indigo;
    }
  }
}