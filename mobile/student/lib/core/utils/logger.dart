import 'dart:developer' as developer;
import 'package:flutter/foundation.dart';
import 'package:logger/logger.dart';

import '../../config/app_config.dart';

/// Log levels for the application
enum LogLevel {
  verbose,
  debug,
  info,
  warning,
  error,
  wtf, // What a Terrible Failure
}

/// Custom log output that formats logs for better readability
class CustomLogOutput extends LogOutput {
  @override
  void output(OutputEvent event) {
    for (final line in event.lines) {
      if (kDebugMode) {
        // In debug mode, use developer.log for better IDE integration
        developer.log(
          line,
          name: 'CourseFunnels Student',
          level: _getLogLevel(event.level),
        );
      } else {
        // In release mode, use print (though logging should be minimal)
        print(line);
      }
    }
  }

  int _getLogLevel(Level level) {
    switch (level) {
      case Level.verbose:
        return 500;
      case Level.debug:
        return 700;
      case Level.info:
        return 800;
      case Level.warning:
        return 900;
      case Level.error:
        return 1000;
      case Level.wtf:
        return 1200;
      default:
        return 800;
    }
  }
}

/// Custom log printer that formats logs with timestamp and context
class CustomLogPrinter extends LogPrinter {
  final String? className;
  final bool showTime;
  final bool showEmojis;
  final Map<Level, String> levelEmojis = {
    Level.verbose: '💬',
    Level.debug: '🐛',
    Level.info: 'ℹ️',
    Level.warning: '⚠️',
    Level.error: '❌',
    Level.wtf: '💥',
  };

  CustomLogPrinter({
    this.className,
    this.showTime = true,
    this.showEmojis = true,
  });

  @override
  List<String> log(LogEvent event) {
    final emoji = showEmojis ? (levelEmojis[event.level] ?? '') : '';
    final levelName = event.level.name.toUpperCase().padRight(7);
    final timestamp = showTime ? DateTime.now().toIso8601String() : '';
    final classInfo = className != null ? '[$className] ' : '';
    
    final message = event.message.toString();
    final error = event.error?.toString();
    final stackTrace = event.stackTrace?.toString();

    List<String> lines = [];
    
    // Main log line
    final mainLine = '$emoji $levelName $timestamp $classInfo$message';
    lines.add(mainLine);
    
    // Error line
    if (error != null) {
      final errorLine = '  └─ Error: $error';
      lines.add(errorLine);
    }
    
    // Stack trace (only in debug mode and for errors)
    if (stackTrace != null && kDebugMode && event.level.index >= Level.error.index) {
      final stackLines = stackTrace.split('\n');
      for (int i = 0; i < stackLines.length && i < 10; i++) {
        final stackLine = '  └─ ${stackLines[i]}';
        lines.add(stackLine);
      }
    }
    
    return lines;
  }
}

/// Application logger with context-aware logging
class AppLogger {
  static final Map<String, Logger> _loggers = {};
  static bool _isInitialized = false;
  
  final Logger _logger;
  final String? _className;

  AppLogger([this._className]) : _logger = _getLogger(_className);

  /// Initialize the logging system
  static void initialize() {
    if (_isInitialized) return;
    
    // Logger.level is not available in newer versions
    _isInitialized = true;
  }

  /// Get or create a logger for a specific class
  static Logger _getLogger(String? className) {
    final key = className ?? 'default';
    
    if (!_loggers.containsKey(key)) {
      _loggers[key] = Logger(
        printer: CustomLogPrinter(
          className: className,
          showTime: AppConfig.isDevelopment,
          showEmojis: AppConfig.isDevelopment,
        ),
        output: CustomLogOutput(),
        level: AppConfig.isDevelopment ? Level.debug : Level.info,
      );
    }
    
    return _loggers[key]!;
  }

  /// Create a logger for a specific class
  static AppLogger forClass(Type type) {
    return AppLogger(type.toString());
  }

  /// Create a logger with a custom name
  static AppLogger withName(String name) {
    return AppLogger(name);
  }

  /// Log verbose message
  void verbose(dynamic message, [dynamic error, StackTrace? stackTrace]) {
    if (AppConfig.isDevelopment) {
      _logger.t(message, error: error, stackTrace: stackTrace);
    }
  }

  /// Log debug message
  void debug(dynamic message, [dynamic error, StackTrace? stackTrace]) {
    if (AppConfig.isDevelopment) {
      _logger.d(message, error: error, stackTrace: stackTrace);
    }
  }

  /// Log info message
  void info(dynamic message, [dynamic error, StackTrace? stackTrace]) {
    _logger.i(message, error: error, stackTrace: stackTrace);
  }

  /// Log warning message
  void warning(dynamic message, [dynamic error, StackTrace? stackTrace]) {
    _logger.w(message, error: error, stackTrace: stackTrace);
  }

  /// Log error message
  void error(dynamic message, [dynamic error, StackTrace? stackTrace]) {
    _logger.e(message, error: error, stackTrace: stackTrace);
  }

  /// Log critical error (What a Terrible Failure)
  void wtf(dynamic message, [dynamic error, StackTrace? stackTrace]) {
    _logger.f(message, error: error, stackTrace: stackTrace);
  }

  /// Log API request
  void apiRequest(String method, String url, {Map<String, dynamic>? headers, dynamic body}) {
    if (AppConfig.isDevelopment) {
      debug('API Request: $method $url');
      if (headers != null && headers.isNotEmpty) {
        debug('Headers: $headers');
      }
      if (body != null) {
        debug('Body: $body');
      }
    }
  }

  /// Log API response
  void apiResponse(String method, String url, int statusCode, {dynamic body, int? duration}) {
    if (AppConfig.isDevelopment) {
      final durationText = duration != null ? ' (${duration}ms)' : '';
      debug('API Response: $method $url -> $statusCode$durationText');
      if (body != null) {
        debug('Response Body: $body');
      }
    }
  }

  /// Log API error
  void apiError(String method, String url, dynamic error, {StackTrace? stackTrace}) {
    this.error('API Error: $method $url', error, stackTrace);
  }

  /// Log navigation event
  void navigation(String from, String to, {Map<String, dynamic>? arguments}) {
    if (AppConfig.isDevelopment) {
      debug('Navigation: $from -> $to${arguments != null ? ' with $arguments' : ''}');
    }
  }

  /// Log user action
  void userAction(String action, {Map<String, dynamic>? context}) {
    if (AppConfig.isDevelopment) {
      debug('User Action: $action${context != null ? ' with $context' : ''}');
    }
  }

  /// Log performance metric
  void performance(String operation, int durationMs, {Map<String, dynamic>? context}) {
    if (AppConfig.isDevelopment) {
      final contextText = context != null ? ' with $context' : '';
      info('Performance: $operation took ${durationMs}ms$contextText');
    }
  }

  /// Log cache operation
  void cache(String operation, String key, {bool hit = false, int? size}) {
    if (AppConfig.isDevelopment) {
      final hitText = hit ? 'HIT' : 'MISS';
      final sizeText = size != null ? ' (${size}B)' : '';
      debug('Cache $hitText: $operation $key$sizeText');
    }
  }

  /// Log database operation
  void database(String operation, String table, {Map<String, dynamic>? context}) {
    if (AppConfig.isDevelopment) {
      final contextText = context != null ? ' with $context' : '';
      debug('Database: $operation on $table$contextText');
    }
  }

  /// Log authentication event
  void auth(String event, {String? userId, Map<String, dynamic>? context}) {
    final userText = userId != null ? ' for user $userId' : '';
    final contextText = context != null ? ' with $context' : '';
    info('Auth: $event$userText$contextText');
  }

  /// Log file operation
  void file(String operation, String path, {int? size, bool success = true}) {
    if (AppConfig.isDevelopment) {
      final sizeText = size != null ? ' (${size}B)' : '';
      final statusText = success ? 'SUCCESS' : 'FAILED';
      debug('File $statusText: $operation $path$sizeText');
    }
  }

  /// Log network connectivity change
  void connectivity(String status, {String? type}) {
    final typeText = type != null ? ' ($type)' : '';
    info('Connectivity: $status$typeText');
  }

  /// Log push notification
  void notification(String event, {String? title, String? body, Map<String, dynamic>? data}) {
    info('Notification $event: ${title ?? 'No title'}');
    if (AppConfig.isDevelopment) {
      if (body != null) debug('Body: $body');
      if (data != null && data.isNotEmpty) debug('Data: $data');
    }
  }

  /// Log learning progress
  void learningProgress(String event, {
    String? courseId,
    String? lessonId,
    double? progress,
    Map<String, dynamic>? context,
  }) {
    final courseText = courseId != null ? ' course:$courseId' : '';
    final lessonText = lessonId != null ? ' lesson:$lessonId' : '';
    final progressText = progress != null ? ' progress:${(progress * 100).toStringAsFixed(1)}%' : '';
    final contextText = context != null ? ' $context' : '';
    
    info('Learning: $event$courseText$lessonText$progressText$contextText');
  }

  /// Log security event
  void security(String event, {String? details, bool isWarning = false}) {
    final message = 'Security: $event${details != null ? ' - $details' : ''}';
    if (isWarning) {
      warning(message);
    } else {
      info(message);
    }
  }

  /// Log feature flag usage
  void featureFlag(String flag, bool enabled, {String? context}) {
    if (AppConfig.isDevelopment) {
      final statusText = enabled ? 'ENABLED' : 'DISABLED';
      final contextText = context != null ? ' ($context)' : '';
      debug('Feature Flag: $flag is $statusText$contextText');
    }
  }

  /// Set log level dynamically
  static void setLogLevel(LogLevel level) {
    Level loggerLevel;
    switch (level) {
      case LogLevel.verbose:
        loggerLevel = Level.trace;
        break;
      case LogLevel.debug:
        loggerLevel = Level.debug;
        break;
      case LogLevel.info:
        loggerLevel = Level.info;
        break;
      case LogLevel.warning:
        loggerLevel = Level.warning;
        break;
      case LogLevel.error:
        loggerLevel = Level.error;
        break;
      case LogLevel.wtf:
        loggerLevel = Level.fatal;
        break;
    }
    
    // Logger.level is not available in newer versions
    // Individual logger levels are set during creation
  }

  /// Clear all loggers (useful for testing)
  static void clearLoggers() {
    _loggers.clear();
    _isInitialized = false;
  }
}

/// Extension for easy logging from any class
extension LoggerExtension on Object {
  AppLogger get logger => AppLogger.forClass(runtimeType);
}

/// Mixin for classes that need logging
mixin LoggerMixin {
  late final AppLogger _logger = AppLogger.forClass(runtimeType);
  
  AppLogger get logger => _logger;
}