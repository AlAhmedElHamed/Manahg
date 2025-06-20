import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import '../../../data/models/system_health_model.dart';
import '../../providers/system_health_provider.dart';
import '../../widgets/app_error_widget.dart';
import '../../widgets/app_loading_indicator.dart';
import 'error_detail_page.dart';

class ErrorLogsPage extends StatefulWidget {
  const ErrorLogsPage({Key? key}) : super(key: key);

  @override
  _ErrorLogsPageState createState() => _ErrorLogsPageState();
}

class _ErrorLogsPageState extends State<ErrorLogsPage> {
  final ScrollController _scrollController = ScrollController();
  String? _selectedType;
  String? _selectedService;
  bool? _selectedResolutionStatus;
  DateTime? _startDate;
  DateTime? _endDate;
  
  @override
  void initState() {
    super.initState();
    _scrollController.addListener(_onScroll);
  }
  
  @override
  void dispose() {
    _scrollController.removeListener(_onScroll);
    _scrollController.dispose();
    super.dispose();
  }
  
  void _onScroll() {
    if (_scrollController.position.pixels >= _scrollController.position.maxScrollExtent - 200) {
      final provider = Provider.of<SystemHealthProvider>(context, listen: false);
      final pagination = provider.errorLogsPagination;
      
      if (pagination != null && 
          !provider.isLoadingLogs && 
          pagination.currentPage < pagination.totalPages) {
        provider.fetchErrorLogs(
          page: pagination.currentPage + 1,
          type: _selectedType,
          service: _selectedService,
          isResolved: _selectedResolutionStatus,
          startDate: _startDate?.toIso8601String(),
          endDate: _endDate?.toIso8601String(),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Column(
        children: [
          _buildFilters(),
          Expanded(
            child: Consumer<SystemHealthProvider>(
              builder: (context, provider, child) {
                if (provider.isLoadingLogs && provider.errorLogs.isEmpty) {
                  return const AppLoadingIndicator();
                }
                
                if (provider.logsError != null && provider.errorLogs.isEmpty) {
                  return AppErrorWidget(
                    error: provider.logsError!,
                    onRetry: () => _applyFilters(provider),
                  );
                }
                
                if (provider.errorLogs.isEmpty) {
                  return const Center(child: Text('No error logs found'));
                }
                
                return RefreshIndicator(
                  onRefresh: () => _refreshLogs(provider),
                  child: ListView.separated(
                    controller: _scrollController,
                    padding: const EdgeInsets.all(16.0),
                    itemCount: provider.errorLogs.length + (provider.isLoadingLogs ? 1 : 0),
                    separatorBuilder: (context, index) => const Divider(),
                    itemBuilder: (context, index) {
                      if (index == provider.errorLogs.length) {
                        return const Center(
                          child: Padding(
                            padding: EdgeInsets.all(8.0),
                            child: CircularProgressIndicator(),
                          ),
                        );
                      }
                      
                      final errorLog = provider.errorLogs[index];
                      return _buildErrorLogItem(errorLog, provider);
                    },
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildFilters() {
    return ExpansionTile(
      title: const Text('Filters'),
      children: [
        Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            children: [
              Row(
                children: [
                  Expanded(
                    child: DropdownButtonFormField<String?>(
                      decoration: const InputDecoration(
                        labelText: 'Error Type',
                        border: OutlineInputBorder(),
                      ),
                      value: _selectedType,
                      items: [
                        const DropdownMenuItem(value: null, child: Text('All Types')),
                        ...['Error', 'Warning', 'Critical'].map((type) {
                          return DropdownMenuItem(value: type, child: Text(type));
                        }).toList(),
                      ],
                      onChanged: (value) {
                        setState(() {
                          _selectedType = value;
                        });
                      },
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: DropdownButtonFormField<String?>(
                      decoration: const InputDecoration(
                        labelText: 'Service',
                        border: OutlineInputBorder(),
                      ),
                      value: _selectedService,
                      items: [
                        const DropdownMenuItem(value: null, child: Text('All Services')),
                        ...['API', 'Database', 'Auth', 'Storage'].map((service) {
                          return DropdownMenuItem(value: service, child: Text(service));
                        }).toList(),
                      ],
                      onChanged: (value) {
                        setState(() {
                          _selectedService = value;
                        });
                      },
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: DropdownButtonFormField<bool?>(
                      decoration: const InputDecoration(
                        labelText: 'Status',
                        border: OutlineInputBorder(),
                      ),
                      value: _selectedResolutionStatus,
                      items: const [
                        DropdownMenuItem(value: null, child: Text('All')),
                        DropdownMenuItem(value: false, child: Text('Unresolved')),
                        DropdownMenuItem(value: true, child: Text('Resolved')),
                      ],
                      onChanged: (value) {
                        setState(() {
                          _selectedResolutionStatus = value;
                        });
                      },
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: TextButton.icon(
                      icon: const Icon(Icons.date_range),
                      label: const Text('Date Range'),
                      onPressed: () => _selectDateRange(context),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  TextButton(
                    onPressed: _clearFilters,
                    child: const Text('Clear'),
                  ),
                  const SizedBox(width: 16),
                  ElevatedButton(
                    onPressed: () {
                      final provider = Provider.of<SystemHealthProvider>(context, listen: false);
                      _applyFilters(provider);
                    },
                    child: const Text('Apply'),
                  ),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }

  Future<void> _selectDateRange(BuildContext context) async {
    final initialDateRange = DateTimeRange(
      start: _startDate ?? DateTime.now().subtract(const Duration(days: 7)),
      end: _endDate ?? DateTime.now(),
    );
    
    final pickedDateRange = await showDateRangePicker(
      context: context,
      initialDateRange: initialDateRange,
      firstDate: DateTime(2020),
      lastDate: DateTime.now(),
    );
    
    if (pickedDateRange != null) {
      setState(() {
        _startDate = pickedDateRange.start;
        _endDate = pickedDateRange.end;
      });
    }
  }

  void _clearFilters() {
    setState(() {
      _selectedType = null;
      _selectedService = null;
      _selectedResolutionStatus = null;
      _startDate = null;
      _endDate = null;
    });
  }

  Future<void> _applyFilters(SystemHealthProvider provider) {
    return provider.fetchErrorLogs(
      refresh: true,
      type: _selectedType,
      service: _selectedService,
      isResolved: _selectedResolutionStatus,
      startDate: _startDate?.toIso8601String(),
      endDate: _endDate?.toIso8601String(),
    );
  }

  Future<void> _refreshLogs(SystemHealthProvider provider) {
    return provider.fetchErrorLogs(
      refresh: true,
      type: _selectedType,
      service: _selectedService,
      isResolved: _selectedResolutionStatus,
      startDate: _startDate?.toIso8601String(),
      endDate: _endDate?.toIso8601String(),
    );
  }

  Widget _buildErrorLogItem(ErrorLog errorLog, SystemHealthProvider provider) {
    final Color typeColor = _getErrorTypeColor(errorLog.type);
    final formatter = DateFormat('MMM dd, yyyy HH:mm');
    
    return ListTile(
      contentPadding: EdgeInsets.zero,
      leading: CircleAvatar(
        backgroundColor: typeColor.withOpacity(0.2),
        child: Icon(Icons.error_outline, color: typeColor, size: 20),
      ),
      title: Text(
        errorLog.message,
        maxLines: 2,
        overflow: TextOverflow.ellipsis,
      ),
      subtitle: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SizedBox(height: 4),
          Text(
            '${errorLog.service ?? 'Unknown Service'} • ${formatter.format(errorLog.timestamp)}',
            style: TextStyle(fontSize: 12, color: Colors.grey[600]),
          ),
        ],
      ),
      trailing: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (!errorLog.isResolved)
            IconButton(
              icon: const Icon(Icons.check_circle_outline, color: Colors.green),
              tooltip: 'Mark as Resolved',
              onPressed: () => provider.resolveErrorLog(errorLog.id),
            ),
          Chip(
            label: Text(
              errorLog.isResolved ? 'Resolved' : 'Unresolved',
              style: TextStyle(
                color: errorLog.isResolved ? Colors.green : Colors.orange,
                fontSize: 12,
              ),
            ),
            backgroundColor: (errorLog.isResolved ? Colors.green : Colors.orange).withOpacity(0.2),
            padding: EdgeInsets.zero,
          ),
        ],
      ),
      onTap: () {
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (context) => ErrorDetailPage(errorLog: errorLog),
          ),
        );
      },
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