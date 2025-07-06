import 'dart:async';
import 'dart:io';
import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:dio/dio.dart';

import '../utils/logger.dart';
import '../../config/app_config.dart';

/// Network connection types
enum NetworkType {
  wifi,
  mobile,
  ethernet,
  bluetooth,
  vpn,
  other,
  none,
}

/// Network quality levels
enum NetworkQuality {
  excellent,
  good,
  fair,
  poor,
  offline,
}

/// Network information and connectivity status
class NetworkInfo {
  final Connectivity _connectivity = Connectivity();
  final AppLogger _logger = AppLogger.withName('NetworkInfo');
  
  StreamSubscription<List<ConnectivityResult>>? _connectivitySubscription;
  final StreamController<NetworkType> _networkTypeController = StreamController<NetworkType>.broadcast();
  final StreamController<bool> _connectionController = StreamController<bool>.broadcast();
  
  NetworkType _currentNetworkType = NetworkType.none;
  bool _isConnected = false;
  DateTime? _lastConnectivityCheck;
  NetworkQuality _networkQuality = NetworkQuality.offline;

  /// Stream of network type changes
  Stream<NetworkType> get networkTypeStream => _networkTypeController.stream;
  
  /// Stream of connection status changes
  Stream<bool> get connectionStream => _connectionController.stream;
  
  /// Current network type
  NetworkType get currentNetworkType => _currentNetworkType;
  
  /// Current connection status
  bool get isConnected => _isConnected;
  
  /// Current network quality
  NetworkQuality get networkQuality => _networkQuality;
  
  /// Check if connected to WiFi
  bool get isWiFi => _currentNetworkType == NetworkType.wifi;
  
  /// Check if connected to mobile data
  bool get isMobile => _currentNetworkType == NetworkType.mobile;
  
  /// Check if connection is metered (mobile data)
  bool get isMetered => _currentNetworkType == NetworkType.mobile;
  
  /// Check if connection is suitable for large downloads
  bool get isSuitableForDownloads => 
      _currentNetworkType == NetworkType.wifi || 
      _currentNetworkType == NetworkType.ethernet;
  
  /// Check if connection is suitable for video streaming
  bool get isSuitableForStreaming => 
      _isConnected && 
      (_networkQuality == NetworkQuality.excellent || 
       _networkQuality == NetworkQuality.good);

  /// Initialize network monitoring
  Future<void> initialize() async {
    try {
      _logger.info('Initializing network monitoring');
      
      // Check initial connectivity
      await _checkConnectivity();
      
      // Listen for connectivity changes
      _connectivitySubscription = _connectivity.onConnectivityChanged.listen(
        _onConnectivityChanged,
        onError: (error) {
          _logger.error('Connectivity stream error: $error');
        },
      );
      
      _logger.info('Network monitoring initialized');
    } catch (e) {
      _logger.error('Failed to initialize network monitoring: $e');
    }
  }

  /// Dispose resources
  void dispose() {
    _connectivitySubscription?.cancel();
    _networkTypeController.close();
    _connectionController.close();
    _logger.info('Network monitoring disposed');
  }

  /// Handle connectivity changes
  void _onConnectivityChanged(List<ConnectivityResult> results) {
    _logger.debug('Connectivity changed: $results');
    _updateNetworkStatus(results);
  }

  /// Check current connectivity status
  Future<bool> _checkConnectivity() async {
    try {
      final results = await _connectivity.checkConnectivity();
      _updateNetworkStatus(results);
      return _isConnected;
    } catch (e) {
      _logger.error('Failed to check connectivity: $e');
      _updateNetworkStatus([ConnectivityResult.none]);
      return false;
    }
  }

  /// Update network status based on connectivity results
  void _updateNetworkStatus(List<ConnectivityResult> results) {
    final previousType = _currentNetworkType;
    final previousConnection = _isConnected;
    
    // Determine network type from results
    _currentNetworkType = _getNetworkTypeFromResults(results);
    _isConnected = _currentNetworkType != NetworkType.none;
    
    // Update last check time
    _lastConnectivityCheck = DateTime.now();
    
    // Log changes
    if (previousType != _currentNetworkType || previousConnection != _isConnected) {
      _logger.connectivity(
        _isConnected ? 'Connected' : 'Disconnected',
        type: _currentNetworkType.name,
      );
      
      // Notify listeners
      _networkTypeController.add(_currentNetworkType);
      _connectionController.add(_isConnected);
      
      // Update network quality when connection changes
      if (_isConnected) {
        _measureNetworkQuality();
      } else {
        _networkQuality = NetworkQuality.offline;
      }
    }
  }

  /// Convert connectivity results to network type
  NetworkType _getNetworkTypeFromResults(List<ConnectivityResult> results) {
    if (results.isEmpty || results.contains(ConnectivityResult.none)) {
      return NetworkType.none;
    }
    
    // Priority order: WiFi > Ethernet > Mobile > Others
    if (results.contains(ConnectivityResult.wifi)) {
      return NetworkType.wifi;
    }
    if (results.contains(ConnectivityResult.ethernet)) {
      return NetworkType.ethernet;
    }
    if (results.contains(ConnectivityResult.mobile)) {
      return NetworkType.mobile;
    }
    if (results.contains(ConnectivityResult.bluetooth)) {
      return NetworkType.bluetooth;
    }
    if (results.contains(ConnectivityResult.vpn)) {
      return NetworkType.vpn;
    }
    
    return NetworkType.other;
  }

  /// Measure network quality by testing connection speed
  Future<void> _measureNetworkQuality() async {
    if (!_isConnected) {
      _networkQuality = NetworkQuality.offline;
      return;
    }
    
    try {
      final stopwatch = Stopwatch()..start();
      
      // Test connection with a small request
      final dio = Dio();
      dio.options.connectTimeout = const Duration(seconds: 5);
      dio.options.receiveTimeout = const Duration(seconds: 5);
      
      await dio.head(AppConfig.baseUrl);
      
      stopwatch.stop();
      final responseTime = stopwatch.elapsedMilliseconds;
      
      // Determine quality based on response time and network type
      _networkQuality = _calculateNetworkQuality(responseTime, _currentNetworkType);
      
      _logger.debug('Network quality: ${_networkQuality.name} (${responseTime}ms)');
    } catch (e) {
      _logger.warning('Failed to measure network quality: $e');
      _networkQuality = NetworkQuality.poor;
    }
  }

  /// Calculate network quality based on response time and type
  NetworkQuality _calculateNetworkQuality(int responseTimeMs, NetworkType networkType) {
    // Adjust thresholds based on network type
    int excellentThreshold, goodThreshold, fairThreshold;
    
    switch (networkType) {
      case NetworkType.wifi:
      case NetworkType.ethernet:
        excellentThreshold = 100;
        goodThreshold = 300;
        fairThreshold = 1000;
        break;
      case NetworkType.mobile:
        excellentThreshold = 200;
        goodThreshold = 500;
        fairThreshold = 1500;
        break;
      default:
        excellentThreshold = 300;
        goodThreshold = 800;
        fairThreshold = 2000;
        break;
    }
    
    if (responseTimeMs <= excellentThreshold) {
      return NetworkQuality.excellent;
    } else if (responseTimeMs <= goodThreshold) {
      return NetworkQuality.good;
    } else if (responseTimeMs <= fairThreshold) {
      return NetworkQuality.fair;
    } else {
      return NetworkQuality.poor;
    }
  }

  /// Check if device has internet connectivity
  Future<bool> hasInternetConnection() async {
    try {
      // First check connectivity status
      if (!await _checkConnectivity()) {
        return false;
      }
      
      // Then test actual internet connectivity
      final result = await InternetAddress.lookup('google.com');
      return result.isNotEmpty && result[0].rawAddress.isNotEmpty;
    } catch (e) {
      _logger.warning('Internet connectivity check failed: $e');
      return false;
    }
  }

  /// Test connection to a specific host
  Future<bool> canReachHost(String host, {int port = 80, Duration? timeout}) async {
    try {
      final socket = await Socket.connect(
        host,
        port,
        timeout: timeout ?? const Duration(seconds: 5),
      );
      socket.destroy();
      return true;
    } catch (e) {
      _logger.debug('Cannot reach host $host:$port - $e');
      return false;
    }
  }

  /// Test API connectivity
  Future<bool> canReachAPI() async {
    try {
      final dio = Dio();
      dio.options.connectTimeout = const Duration(seconds: 10);
      dio.options.receiveTimeout = const Duration(seconds: 10);
      
      final response = await dio.head(AppConfig.baseUrl);
      return response.statusCode != null && response.statusCode! < 400;
    } catch (e) {
      _logger.warning('API connectivity check failed: $e');
      return false;
    }
  }

  /// Get network information summary
  Map<String, dynamic> getNetworkInfo() {
    return {
      'isConnected': _isConnected,
      'networkType': _currentNetworkType.name,
      'networkQuality': _networkQuality.name,
      'isWiFi': isWiFi,
      'isMobile': isMobile,
      'isMetered': isMetered,
      'isSuitableForDownloads': isSuitableForDownloads,
      'isSuitableForStreaming': isSuitableForStreaming,
      'lastCheck': _lastConnectivityCheck?.toIso8601String(),
    };
  }

  /// Wait for internet connection
  Future<bool> waitForConnection({Duration? timeout}) async {
    if (_isConnected) return true;
    
    final completer = Completer<bool>();
    late StreamSubscription subscription;
    Timer? timeoutTimer;
    
    subscription = connectionStream.listen((isConnected) {
      if (isConnected) {
        timeoutTimer?.cancel();
        subscription.cancel();
        completer.complete(true);
      }
    });
    
    if (timeout != null) {
      timeoutTimer = Timer(timeout, () {
        subscription.cancel();
        if (!completer.isCompleted) {
          completer.complete(false);
        }
      });
    }
    
    return completer.future;
  }

  /// Force refresh network status
  Future<void> refresh() async {
    _logger.debug('Refreshing network status');
    await _checkConnectivity();
    if (_isConnected) {
      await _measureNetworkQuality();
    }
  }

  /// Get recommended video quality based on network
  String getRecommendedVideoQuality() {
    if (!_isConnected) return '240p';
    
    switch (_networkQuality) {
      case NetworkQuality.excellent:
        return isWiFi ? '1080p' : '720p';
      case NetworkQuality.good:
        return isWiFi ? '720p' : '480p';
      case NetworkQuality.fair:
        return '480p';
      case NetworkQuality.poor:
        return '360p';
      case NetworkQuality.offline:
        return '240p';
    }
  }

  /// Check if downloads should be allowed
  bool shouldAllowDownloads() {
    if (!_isConnected) return false;
    
    // Allow downloads on WiFi or if user explicitly allows mobile downloads
    return isWiFi || !isMetered;
  }

  /// Check if auto-sync should be enabled
  bool shouldAutoSync() {
    if (!_isConnected) return false;
    
    // Auto-sync on WiFi or good mobile connection
    return isWiFi || (_networkQuality == NetworkQuality.excellent && isMobile);
  }

  /// Get connection strength as percentage
  int getConnectionStrength() {
    if (!_isConnected) return 0;
    
    switch (_networkQuality) {
      case NetworkQuality.excellent:
        return 100;
      case NetworkQuality.good:
        return 75;
      case NetworkQuality.fair:
        return 50;
      case NetworkQuality.poor:
        return 25;
      case NetworkQuality.offline:
        return 0;
    }
  }
}