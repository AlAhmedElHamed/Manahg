import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:fl_chart/fl_chart.dart';
import 'package:intl/intl.dart';
import '../../../data/models/system_health_model.dart';
import '../../providers/system_health_provider.dart';
import '../../widgets/app_error_widget.dart';
import '../../widgets/app_loading_indicator.dart';
import 'error_logs_page.dart';

class SystemHealthDashboardPage extends StatefulWidget {
  const SystemHealthDashboardPage({Key? key}) : super(key: key);

  @override
  _SystemHealthDashboardPageState createState() => _SystemHealthDashboardPageState();
}

class _SystemHealthDashboardPageState extends State<SystemHealthDashboardPage> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  String _selectedTimeRange = 'day';
  final List<String> _timeRanges = ['hour', 'day', 'week', 'month'];
  
  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    
    // Fetch initial data
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final provider = Provider.of<SystemHealthProvider>(context, listen: false);
      provider.fetchSystemHealth();
      provider.fetchResourceMetricsHistory('cpu', _selectedTimeRange);
    });
  }
  
  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('System Health Monitoring'),
        bottom: TabBar(
          controller: _tabController,
          tabs: const [
            Tab(text: 'Overview'),
            Tab(text: 'Resources'),
            Tab(text: 'Error Logs'),
          ],
          onTap: (index) {
            if (index == 2) {
              // Load error logs when switching to the Error Logs tab
              Provider.of<SystemHealthProvider>(context, listen: false)
                  .fetchErrorLogs(refresh: true);
            }
          },
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: () {
              final provider = Provider.of<SystemHealthProvider>(context, listen: false);
              provider.fetchSystemHealth();
              
              if (_tabController.index == 1) {
                // Refresh resource metrics if on Resources tab
                final resourceType = _getSelectedResourceType();
                provider.fetchResourceMetricsHistory(resourceType, _selectedTimeRange);
              } else if (_tabController.index == 2) {
                // Refresh error logs if on Error Logs tab
                provider.fetchErrorLogs(refresh: true);
              }
            },
          ),
        ],
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          _buildOverviewTab(),
          _buildResourcesTab(),
          ErrorLogsPage(),
        ],
      ),
    );
  }

  Widget _buildOverviewTab() {
    return Consumer<SystemHealthProvider>(
      builder: (context, provider, child) {
        if (provider.isLoading && provider.systemHealth == null) {
          return const AppLoadingIndicator();
        }
        
        if (provider.error != null && provider.systemHealth == null) {
          return AppErrorWidget(
            error: provider.error!,
            onRetry: () => provider.fetchSystemHealth(),
          );
        }
        
        final health = provider.systemHealth;
        if (health == null) {
          return const Center(child: Text('No system health data available'));
        }
        
        return RefreshIndicator(
          onRefresh: () => provider.fetchSystemHealth(),
          child: SingleChildScrollView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildServerStatusCard(health.serverStatus),
                const SizedBox(height: 16),
                _buildResourcesOverviewGrid(health.resources),
                const SizedBox(height: 16),
                _buildRecentErrorsCard(health.errorLogs),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildServerStatusCard(ServerStatus status) {
    final statusColor = status.isOnline ? Colors.green : Colors.red;
    final statusText = status.isOnline ? 'Online' : 'Offline';
    
    return Card(
      elevation: 4,
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Server Status',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                ),
                Chip(
                  label: Text(statusText),
                  backgroundColor: statusColor.withOpacity(0.2),
                  labelStyle: TextStyle(color: statusColor),
                ),
              ],
            ),
            const Divider(),
            _buildStatusRow('Environment', status.environment.toUpperCase()),
            _buildStatusRow('Version', status.version),
            _buildStatusRow('Uptime', '${status.uptime.toStringAsFixed(1)} hours'),
            _buildStatusRow('Active Connections', status.activeConnections.toString()),
          ],
        ),
      ),
    );
  }

  Widget _buildStatusRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4.0),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: TextStyle(color: Colors.grey[600])),
          Text(value, style: const TextStyle(fontWeight: FontWeight.w500)),
        ],
      ),
    );
  }

  Widget _buildResourcesOverviewGrid(List<ResourceMetric> resources) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Resources Overview',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 8),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            crossAxisSpacing: 8,
            mainAxisSpacing: 8,
            childAspectRatio: 1.5,
          ),
          itemCount: resources.length,
          itemBuilder: (context, index) {
            final resource = resources[index];
            return _buildResourceCard(resource);
          },
        ),
      ],
    );
  }

  Widget _buildResourceCard(ResourceMetric resource) {
    final usageColor = _getResourceUsageColor(resource.currentUsage);
    
    return Card(
      elevation: 2,
      child: Padding(
        padding: const EdgeInsets.all(12.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              resource.name,
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            LinearProgressIndicator(
              value: resource.currentUsage / 100,
              backgroundColor: Colors.grey[200],
              valueColor: AlwaysStoppedAnimation<Color>(usageColor),
            ),
            const SizedBox(height: 4),
            Text(
              '${resource.currentUsage.toStringAsFixed(1)}%',
              style: TextStyle(color: usageColor, fontWeight: FontWeight.bold),
            ),
            const Spacer(),
            Text(
              'Avg: ${resource.averageUsage.toStringAsFixed(1)}% | Peak: ${resource.peakUsage.toStringAsFixed(1)}%',
              style: TextStyle(fontSize: 12, color: Colors.grey[600]),
            ),
          ],
        ),
      ),
    );
  }

  Color _getResourceUsageColor(double usage) {
    if (usage < 60) return Colors.green;
    if (usage < 80) return Colors.orange;
    return Colors.red;
  }

  Widget _buildRecentErrorsCard(List<ErrorLog> errors) {
    return Card(
      elevation: 4,
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Recent Errors',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                ),
                TextButton(
                  onPressed: () {
                    _tabController.animateTo(2); // Switch to Error Logs tab
                  },
                  child: const Text('View All'),
                ),
              ],
            ),
            const Divider(),
            errors.isEmpty
                ? const Padding(
                    padding: EdgeInsets.symmetric(vertical: 16.0),
                    child: Center(child: Text('No recent errors')),
                  )
                : ListView.builder(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: errors.length > 3 ? 3 : errors.length,
                    itemBuilder: (context, index) {
                      final error = errors[index];
                      return _buildErrorItem(error);
                    },
                  ),
          ],
        ),
      ),
    );
  }

  Widget _buildErrorItem(ErrorLog error) {
    final Color typeColor = _getErrorTypeColor(error.type);
    final formatter = DateFormat('MMM dd, HH:mm');
    
    return ListTile(
      contentPadding: EdgeInsets.zero,
      leading: CircleAvatar(
        backgroundColor: typeColor.withOpacity(0.2),
        child: Icon(Icons.error_outline, color: typeColor, size: 20),
      ),
      title: Text(
        error.message,
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
      ),
      subtitle: Text(
        '${error.service ?? 'Unknown'} • ${formatter.format(error.timestamp)}',
        style: TextStyle(fontSize: 12),
      ),
      trailing: error.isResolved
          ? Chip(
              label: const Text('Resolved'),
              backgroundColor: Colors.green.withOpacity(0.2),
              labelStyle: const TextStyle(color: Colors.green, fontSize: 12),
              padding: EdgeInsets.zero,
            )
          : null,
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

  Widget _buildResourcesTab() {
    return Consumer<SystemHealthProvider>(
      builder: (context, provider, child) {
        return Column(
          children: [
            Padding(
              padding: const EdgeInsets.all(16.0),
              child: Row(
                children: [
                  Expanded(
                    child: DropdownButtonFormField<String>(
                      decoration: const InputDecoration(
                        labelText: 'Resource Type',
                        border: OutlineInputBorder(),
                      ),
                      value: _getSelectedResourceType(),
                      items: const [
                        DropdownMenuItem(value: 'cpu', child: Text('CPU')),
                        DropdownMenuItem(value: 'memory', child: Text('Memory')),
                        DropdownMenuItem(value: 'disk', child: Text('Disk')),
                        DropdownMenuItem(value: 'network', child: Text('Network')),
                      ],
                      onChanged: (value) {
                        if (value != null) {
                          provider.fetchResourceMetricsHistory(value, _selectedTimeRange);
                        }
                      },
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: DropdownButtonFormField<String>(
                      decoration: const InputDecoration(
                        labelText: 'Time Range',
                        border: OutlineInputBorder(),
                      ),
                      value: _selectedTimeRange,
                      items: _timeRanges.map((range) {
                        return DropdownMenuItem(
                          value: range,
                          child: Text(range.capitalize()),
                        );
                      }).toList(),
                      onChanged: (value) {
                        if (value != null) {
                          setState(() {
                            _selectedTimeRange = value;
                          });
                          provider.fetchResourceMetricsHistory(
                              _getSelectedResourceType(), value);
                        }
                      },
                    ),
                  ),
                ],
              ),
            ),
            Expanded(
              child: provider.isLoadingMetrics
                  ? const AppLoadingIndicator()
                  : provider.metricsError != null
                      ? AppErrorWidget(
                          error: provider.metricsError!,
                          onRetry: () => provider.fetchResourceMetricsHistory(
                              _getSelectedResourceType(), _selectedTimeRange),
                        )
                      : _buildResourceMetricsChart(provider.selectedResourceMetrics),
            ),
          ],
        );
      },
    );
  }

  String _getSelectedResourceType() {
    return 'cpu'; // Default to CPU, can be stored in state if needed
  }

  Widget _buildResourceMetricsChart(List<TimeSeriesData>? metricsData) {
    if (metricsData == null || metricsData.isEmpty) {
      return const Center(child: Text('No metrics data available'));
    }

    // Sort data by timestamp
    final sortedData = List<TimeSeriesData>.from(metricsData)
      ..sort((a, b) => a.timestamp.compareTo(b.timestamp));

    // Prepare line chart data
    final spots = sortedData.asMap().entries.map((entry) {
      final index = entry.key.toDouble();
      final data = entry.value;
      return FlSpot(index, data.value);
    }).toList();

    return Padding(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            '${_getSelectedResourceType().toUpperCase()} Usage - ${_selectedTimeRange.capitalize()}',
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          Expanded(
            child: LineChart(
              LineChartData(
                gridData: FlGridData(show: true),
                titlesData: FlTitlesData(
                  leftTitles: AxisTitles(
                    sideTitles: SideTitles(
                      showTitles: true,
                      reservedSize: 40,
                      getTitlesWidget: (value, meta) {
                        return Text(
                          '${value.toInt()}%',
                          style: const TextStyle(fontSize: 10),
                        );
                      },
                    ),
                  ),
                  bottomTitles: AxisTitles(
                    sideTitles: SideTitles(
                      showTitles: true,
                      reservedSize: 30,
                      getTitlesWidget: (value, meta) {
                        final index = value.toInt();
                        if (index >= 0 && index < sortedData.length && index % (sortedData.length ~/ 5) == 0) {
                          final time = sortedData[index].timestamp;
                          return Padding(
                            padding: const EdgeInsets.only(top: 8.0),
                            child: Text(
                              DateFormat('HH:mm').format(time),
                              style: const TextStyle(fontSize: 10),
                            ),
                          );
                        }
                        return const SizedBox.shrink();
                      },
                    ),
                  ),
                  rightTitles: AxisTitles(sideTitles: SideTitles(showTitles: false)),
                  topTitles: AxisTitles(sideTitles: SideTitles(showTitles: false)),
                ),
                borderData: FlBorderData(show: true),
                minX: 0,
                maxX: spots.length.toDouble() - 1,
                minY: 0,
                maxY: 100,
                lineBarsData: [
                  LineChartBarData(
                    spots: spots,
                    isCurved: true,
                    color: Theme.of(context).primaryColor,
                    barWidth: 3,
                    isStrokeCapRound: true,
                    dotData: FlDotData(show: false),
                    belowBarData: BarAreaData(
                      show: true,
                      color: Theme.of(context).primaryColor.withOpacity(0.2),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

extension StringExtension on String {
  String capitalize() {
    return '${this[0].toUpperCase()}${substring(1)}';
  }
}