import 'dart:async';
import 'package:shared_preferences/shared_preferences.dart';

import '../storage/secure_storage_service.dart';
import 'token_refresh_service.dart';
import '../errors/exceptions.dart';

class SessionService {
  final SecureStorageService _secureStorage;
  final TokenRefreshService _tokenRefreshService;
  Timer? _sessionTimer;
  Timer? _inactivityTimer;
  DateTime? _lastActivity;
  Duration _sessionTimeout = const Duration(minutes: 30);
  
  // Session state callbacks
  VoidCallback? onSessionExpired;
  VoidCallback? onSessionWarning;
  
  SessionService(this._secureStorage, this._tokenRefreshService);

  /// Initialize session management
  Future<void> initializeSession() async {
    await _loadSessionSettings();
    await _startSessionMonitoring();
    _updateLastActivity();
  }

  /// Load session settings from preferences
  Future<void> _loadSessionSettings() async {
    final prefs = await SharedPreferences.getInstance();
    final timeoutMinutes = prefs.getInt('session_timeout_minutes') ?? 30;
    _sessionTimeout = Duration(minutes: timeoutMinutes);
  }

  /// Start monitoring session
  Future<void> _startSessionMonitoring() async {
    final isValid = await _tokenRefreshService.isSessionValid();
    if (!isValid) {
      _handleSessionExpired();
      return;
    }
    
    _scheduleSessionCheck();
    _scheduleInactivityCheck();
  }

  /// Schedule periodic session validity checks
  void _scheduleSessionCheck() {
    _sessionTimer?.cancel();
    _sessionTimer = Timer.periodic(const Duration(minutes: 1), (timer) async {
      final isValid = await _tokenRefreshService.isSessionValid();
      if (!isValid) {
        _handleSessionExpired();
      } else {
        // Check if token needs refresh
        final shouldRefresh = await _tokenRefreshService.shouldRefreshToken();
        if (shouldRefresh) {
          await _tokenRefreshService.refreshToken();
        }
      }
    });
  }

  /// Schedule inactivity timeout check
  void _scheduleInactivityCheck() {
    _inactivityTimer?.cancel();
    
    if (_sessionTimeout == Duration.zero) {
      return; // No timeout set
    }
    
    _inactivityTimer = Timer(_sessionTimeout, () {
      _handleInactivityTimeout();
    });
  }

  /// Update last activity timestamp
  void _updateLastActivity() {
    _lastActivity = DateTime.now();
    _scheduleInactivityCheck(); // Reset inactivity timer
  }

  /// Handle session expiration
  void _handleSessionExpired() {
    _sessionTimer?.cancel();
    _inactivityTimer?.cancel();
    onSessionExpired?.call();
  }

  /// Handle inactivity timeout
  void _handleInactivityTimeout() {
    _handleSessionExpired();
  }

  /// Record user activity
  void recordActivity() {
    _updateLastActivity();
  }

  /// Set session timeout
  Future<void> setSessionTimeout(Duration timeout) async {
    _sessionTimeout = timeout;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt('session_timeout_minutes', timeout.inMinutes);
    _scheduleInactivityCheck();
  }

  /// Get current session timeout
  Duration getSessionTimeout() {
    return _sessionTimeout;
  }

  /// Get time until session expires due to inactivity
  Duration? getTimeUntilInactivityExpiry() {
    if (_lastActivity == null || _sessionTimeout == Duration.zero) {
      return null;
    }
    
    final expiryTime = _lastActivity!.add(_sessionTimeout);
    final remaining = expiryTime.difference(DateTime.now());
    
    return remaining.isNegative ? Duration.zero : remaining;
  }

  /// Get time until token expires
  Future<Duration?> getTimeUntilTokenExpiry() async {
    return await _tokenRefreshService.getRemainingSessionTime();
  }

  /// Check if session is active
  Future<bool> isSessionActive() async {
    // Check token validity
    final tokenValid = await _tokenRefreshService.isSessionValid();
    if (!tokenValid) return false;
    
    // Check inactivity timeout
    if (_sessionTimeout != Duration.zero && _lastActivity != null) {
      final timeSinceActivity = DateTime.now().difference(_lastActivity!);
      if (timeSinceActivity >= _sessionTimeout) {
        return false;
      }
    }
    
    return true;
  }

  /// Get session information
  Future<Map<String, dynamic>> getSessionInfo() async {
    final tokenInfo = await _tokenRefreshService.getTokenInfo();
    final timeUntilInactivityExpiry = getTimeUntilInactivityExpiry();
    final timeUntilTokenExpiry = await getTimeUntilTokenExpiry();
    
    return {
      'is_active': await isSessionActive(),
      'last_activity': _lastActivity?.toIso8601String(),
      'session_timeout_minutes': _sessionTimeout.inMinutes,
      'time_until_inactivity_expiry_minutes': timeUntilInactivityExpiry?.inMinutes,
      'time_until_token_expiry_minutes': timeUntilTokenExpiry?.inMinutes,
      'token_info': tokenInfo,
    };
  }

  /// Extend session
  Future<bool> extendSession() async {
    try {
      final refreshed = await _tokenRefreshService.refreshToken();
      if (refreshed) {
        _updateLastActivity();
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  }

  /// End session
  Future<void> endSession() async {
    _sessionTimer?.cancel();
    _inactivityTimer?.cancel();
    _lastActivity = null;
  }

  /// Dispose resources
  void dispose() {
    _sessionTimer?.cancel();
    _inactivityTimer?.cancel();
  }

  /// Set session timeout from string (for UI)
  Future<void> setSessionTimeoutFromString(String timeoutString) async {
    Duration timeout;
    
    switch (timeoutString) {
      case '15 minutes':
        timeout = const Duration(minutes: 15);
        break;
      case '30 minutes':
        timeout = const Duration(minutes: 30);
        break;
      case '1 hour':
        timeout = const Duration(hours: 1);
        break;
      case '2 hours':
        timeout = const Duration(hours: 2);
        break;
      case '4 hours':
        timeout = const Duration(hours: 4);
        break;
      case 'Never':
        timeout = Duration.zero;
        break;
      default:
        timeout = const Duration(minutes: 30);
    }
    
    await setSessionTimeout(timeout);
  }

  /// Get session timeout as string (for UI)
  String getSessionTimeoutAsString() {
    if (_sessionTimeout == Duration.zero) {
      return 'Never';
    } else if (_sessionTimeout.inMinutes == 15) {
      return '15 minutes';
    } else if (_sessionTimeout.inMinutes == 30) {
      return '30 minutes';
    } else if (_sessionTimeout.inHours == 1) {
      return '1 hour';
    } else if (_sessionTimeout.inHours == 2) {
      return '2 hours';
    } else if (_sessionTimeout.inHours == 4) {
      return '4 hours';
    } else {
      return '${_sessionTimeout.inMinutes} minutes';
    }
  }
}