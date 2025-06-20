import 'dart:async';
import 'package:flutter/foundation.dart';
import '../../data/models/system_health_model.dart';
import '../../data/services/system_health_service.dart';

class SystemHealthProvider with ChangeNotifier {
  final SystemHealthService _systemHealthService;
  
  SystemHealthModel? _systemHealth;
  List<TimeSeriesData>? _selectedResourceMetrics;
  List<ErrorLog> _errorLogs = [];
  PaginationMeta? _errorLogsPagination;
  
  bool _isLoading = false;
  bool _isLoadingMetrics = false;
  bool _isLoadingLogs = false;
  String? _error;
  String? _metricsError;
  String? _logsError;
  
  Timer? _refreshTimer;
  final int _refreshIntervalSeconds = 30; // Default refresh interval
  
  SystemHealthProvider(this._systemHealthService) {
    // Start auto-refresh when provider is initialized
    _startAutoRefresh();
  }
  
  // Getters
  SystemHealthModel? get systemHealth => _systemHealth;
  List<TimeSeriesData>? get selectedResourceMetrics => _selectedResourceMetrics;
  List<ErrorLog> get errorLogs => _errorLogs;
  PaginationMeta? get errorLogsPagination => _errorLogsPagination;
  bool get isLoading => _isLoading;
  bool get isLoadingMetrics => _isLoadingMetrics;
  bool get isLoadingLogs => _isLoadingLogs;
  String? get error => _error;
  String? get metricsError => _metricsError;
  String? get logsError => _logsError;
  
  // Fetch current system health
  Future<void> fetchSystemHealth() async {
    _isLoading = true;
    _error = null;
    notifyListeners();
    
    try {
      _systemHealth = await _systemHealthService.getSystemHealth();
      _isLoading = false;
      notifyListeners();
    } catch (e) {
      _isLoading = false;
      _error = e.toString();
      notifyListeners();
    }
  }
  
  // Fetch resource metrics history
  Future<void> fetchResourceMetricsHistory(String resourceType, String timeRange) async {
    _isLoadingMetrics = true;
    _metricsError = null;
    notifyListeners();
    
    try {
      _selectedResourceMetrics = await _systemHealthService.getResourceMetricsHistory(
        resourceType,
        timeRange
      );
      _isLoadingMetrics = false;
      notifyListeners();
    } catch (e) {
      _isLoadingMetrics = false;
      _metricsError = e.toString();
      notifyListeners();
    }
  }
  
  // Fetch error logs with pagination and filtering
  Future<void> fetchErrorLogs({
    int page = 1,
    int limit = 20,
    String? type,
    String? service,
    bool? isResolved,
    String? startDate,
    String? endDate,
    bool refresh = false,
  }) async {
    _isLoadingLogs = true;
    _logsError = null;
    if (refresh) {
      _errorLogs = [];
    }
    notifyListeners();
    
    try {
      final response = await _systemHealthService.getErrorLogs(
        page: page,
        limit: limit,
        type: type,
        service: service,
        isResolved: isResolved,
        startDate: startDate,
        endDate: endDate,
      );
      
      if (refresh || page == 1) {
        _errorLogs = response.logs;
      } else {
        _errorLogs.addAll(response.logs);
      }
      
      _errorLogsPagination = response.meta;
      _isLoadingLogs = false;
      notifyListeners();
    } catch (e) {
      _isLoadingLogs = false;
      _logsError = e.toString();
      notifyListeners();
    }
  }
  
  // Resolve an error log
  Future<void> resolveErrorLog(String errorId) async {
    try {
      await _systemHealthService.resolveErrorLog(errorId);
      
      // Update the local state to mark the error as resolved
      final index = _errorLogs.indexWhere((log) => log.id == errorId);
      if (index != -1) {
        final updatedLog = ErrorLog(
          id: _errorLogs[index].id,
          type: _errorLogs[index].type,
          message: _errorLogs[index].message,
          stackTrace: _errorLogs[index].stackTrace,
          service: _errorLogs[index].service,
          timestamp: _errorLogs[index].timestamp,
          isResolved: true,
        );
        
        _errorLogs[index] = updatedLog;
        notifyListeners();
      }
    } catch (e) {
      // Handle error
      debugPrint('Error resolving log: ${e.toString()}');
    }
  }
  
  // Start auto-refresh timer
  void _startAutoRefresh() {
    _refreshTimer?.cancel();
    _refreshTimer = Timer.periodic(
      Duration(seconds: _refreshIntervalSeconds),
      (_) => fetchSystemHealth(),
    );
  }
  
  // Change refresh interval
  void setRefreshInterval(int seconds) {
    _refreshTimer?.cancel();
    _refreshTimer = Timer.periodic(
      Duration(seconds: seconds),
      (_) => fetchSystemHealth(),
    );
  }
  
  // Stop auto-refresh
  void stopAutoRefresh() {
    _refreshTimer?.cancel();
  }
  
  @override
  void dispose() {
    _refreshTimer?.cancel();
    super.dispose();
  }
}