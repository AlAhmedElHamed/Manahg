import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import '../../../data/models/system_health_model.dart';
import '../../providers/system_health_provider.dart';

class ErrorDetailPage extends StatelessWidget {
  final ErrorLog errorLog;

  const ErrorDetailPage({Key? key, required this.errorLog}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final dateFormatter = DateFormat('MMM dd, yyyy HH:mm:ss');
    
    return Scaffold(
      appBar: AppBar(
        title: const Text('Error Details'),
        actions: [
          if (!errorLog.isResolved)
            IconButton(
              icon: const Icon(Icons.check_circle_outline),
              tooltip: 'Mark as Resolved',
              onPressed: () {
                Provider.of<SystemHealthProvider>(context, listen: false)
                    .resolveErrorLog(errorLog.id);
                Navigator.pop(context);
              },
            ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildStatusCard(context),
            const SizedBox(height: 16),
            _buildDetailCard(
              title: 'Error Message',
              content: errorLog.message,
              icon: Icons.error_outline,
              iconColor: _getErrorTypeColor(errorLog.type),
            ),
            if (errorLog.stackTrace != null) ...[  
              const SizedBox(height: 16),
              _buildStackTraceCard(context),
            ],
            const SizedBox(height: 16),
            _buildDetailCard(
              title: 'Additional Information',
              content: 'Service: ${errorLog.service ?? 'Unknown'}\n'
                  'Time: ${dateFormatter.format(errorLog.timestamp)}\n'
                  'Error ID: ${errorLog.id}',
              icon: Icons.info_outline,
              iconColor: Colors.blue,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStatusCard(BuildContext context) {
    final statusColor = errorLog.isResolved ? Colors.green : Colors.orange;
    final statusText = errorLog.isResolved ? 'Resolved' : 'Unresolved';
    
    return Card(
      elevation: 4,
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Row(
          children: [
            CircleAvatar(
              backgroundColor: _getErrorTypeColor(errorLog.type).withOpacity(0.2),
              child: Icon(
                Icons.error_outline,
                color: _getErrorTypeColor(errorLog.type),
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    errorLog.type,
                    style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Status: $statusText',
                    style: TextStyle(color: statusColor, fontWeight: FontWeight.w500),
                  ),
                ],
              ),
            ),
            Chip(
              label: Text(statusText),
              backgroundColor: statusColor.withOpacity(0.2),
              labelStyle: TextStyle(color: statusColor),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDetailCard({
    required String title,
    required String content,
    required IconData icon,
    required Color iconColor,
  }) {
    return Card(
      elevation: 2,
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(icon, color: iconColor),
                const SizedBox(width: 8),
                Text(
                  title,
                  style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                ),
              ],
            ),
            const Divider(),
            const SizedBox(height: 8),
            Text(
              content,
              style: const TextStyle(fontSize: 14),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStackTraceCard(BuildContext context) {
    return Card(
      elevation: 2,
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: const [
                    Icon(Icons.code, color: Colors.purple),
                    SizedBox(width: 8),
                    Text(
                      'Stack Trace',
                      style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                    ),
                  ],
                ),
                IconButton(
                  icon: const Icon(Icons.copy),
                  tooltip: 'Copy to clipboard',
                  onPressed: () {
                    Clipboard.setData(ClipboardData(text: errorLog.stackTrace ?? ''));
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('Stack trace copied to clipboard')),
                    );
                  },
                ),
              ],
            ),
            const Divider(),
            const SizedBox(height: 8),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.grey[100],
                borderRadius: BorderRadius.circular(4),
              ),
              child: SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Text(
                  errorLog.stackTrace ?? '',
                  style: TextStyle(
                    fontFamily: 'monospace',
                    fontSize: 12,
                    color: Colors.grey[800],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Color _getErrorTypeColor(String type) {
    switch (type.toLowerCase()) {
      case 'error':
        return Colors.orange;
      case 'critical':
        return Colors.red;
      case 'warning':
        return Colors.amber;
      default:
        return Colors.blue;
    }
  }
}