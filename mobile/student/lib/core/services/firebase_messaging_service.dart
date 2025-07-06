import 'dart:async';
import 'dart:convert';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';

import '../../config/app_config.dart';
import '../utils/logger.dart';
import 'storage_service.dart';
import '../di/injection_container.dart' as di;

/// Firebase Cloud Messaging service for handling push notifications
class FirebaseMessagingService {
  static final FirebaseMessagingService _instance = FirebaseMessagingService._internal();
  factory FirebaseMessagingService() => _instance;
  FirebaseMessagingService._internal();

  final FirebaseMessaging _firebaseMessaging = FirebaseMessaging.instance;
  final FlutterLocalNotificationsPlugin _localNotifications = FlutterLocalNotificationsPlugin();
  final AppLogger _logger = AppLogger();
  
  final StreamController<RemoteMessage> _messageStreamController = StreamController<RemoteMessage>.broadcast();
  final StreamController<String> _tokenStreamController = StreamController<String>.broadcast();
  
  String? _currentToken;
  bool _isInitialized = false;

  /// Stream of incoming messages
  Stream<RemoteMessage> get messageStream => _messageStreamController.stream;
  
  /// Stream of token updates
  Stream<String> get tokenStream => _tokenStreamController.stream;
  
  /// Current FCM token
  String? get currentToken => _currentToken;

  /// Initialize Firebase Messaging service
  Future<void> initialize() async {
    if (_isInitialized) return;
    
    try {
      _logger.info('Initializing Firebase Messaging service');
      
      // Request permission for notifications
      await _requestPermission();
      
      // Initialize local notifications
      await _initializeLocalNotifications();
      
      // Get FCM token
      await _getToken();
      
      // Set up message handlers
      _setupMessageHandlers();
      
      // Subscribe to default topics
      await _subscribeToDefaultTopics();
      
      _isInitialized = true;
      _logger.info('Firebase Messaging service initialized successfully');
    } catch (e) {
      _logger.error('Failed to initialize Firebase Messaging: $e');
      rethrow;
    }
  }

  /// Request notification permissions
  Future<void> _requestPermission() async {
    final settings = await _firebaseMessaging.requestPermission(
      alert: true,
      announcement: false,
      badge: true,
      carPlay: false,
      criticalAlert: false,
      provisional: false,
      sound: true,
    );

    if (settings.authorizationStatus == AuthorizationStatus.authorized) {
      _logger.info('User granted notification permission');
    } else if (settings.authorizationStatus == AuthorizationStatus.provisional) {
      _logger.info('User granted provisional notification permission');
    } else {
      _logger.warning('User declined or has not accepted notification permission');
    }

    // Save permission status
    final storageService = di.sl<StorageService>();
    await storageService.setBool(
      AppConfig.notificationsEnabledKey,
      settings.authorizationStatus == AuthorizationStatus.authorized,
    );
  }

  /// Initialize local notifications
  Future<void> _initializeLocalNotifications() async {
    const androidSettings = AndroidInitializationSettings('@mipmap/ic_launcher');
    const iosSettings = DarwinInitializationSettings(
      requestAlertPermission: false,
      requestBadgePermission: false,
      requestSoundPermission: false,
    );
    
    const initializationSettings = InitializationSettings(
      android: androidSettings,
      iOS: iosSettings,
    );

    await _localNotifications.initialize(
      initializationSettings,
      onDidReceiveNotificationResponse: _onNotificationTapped,
    );

    // Create notification channels for Android
    if (!kIsWeb && defaultTargetPlatform == TargetPlatform.android) {
      await _createNotificationChannels();
    }
  }

  /// Create notification channels for Android
  Future<void> _createNotificationChannels() async {
    const channels = [
      AndroidNotificationChannel(
        'general',
        'General Notifications',
        description: 'General app notifications',
        importance: Importance.defaultImportance,
      ),
      AndroidNotificationChannel(
        'course_updates',
        'Course Updates',
        description: 'Notifications about course updates and new content',
        importance: Importance.high,
      ),
      AndroidNotificationChannel(
        'assignments',
        'Assignments',
        description: 'Assignment deadlines and reminders',
        importance: Importance.high,
      ),
      AndroidNotificationChannel(
        'achievements',
        'Achievements',
        description: 'Achievement and progress notifications',
        importance: Importance.defaultImportance,
      ),
    ];

    for (final channel in channels) {
      await _localNotifications
          .resolvePlatformSpecificImplementation<AndroidFlutterLocalNotificationsPlugin>()
          ?.createNotificationChannel(channel);
    }
  }

  /// Get FCM token
  Future<void> _getToken() async {
    try {
      _currentToken = await _firebaseMessaging.getToken();
      if (_currentToken != null) {
        _logger.info('FCM Token obtained: ${_currentToken!.substring(0, 20)}...');
        _tokenStreamController.add(_currentToken!);
        
        // Save token to storage
        final storageService = di.sl<StorageService>();
        await storageService.setString('fcm_token', _currentToken!);
      }
    } catch (e) {
      _logger.error('Failed to get FCM token: $e');
    }
  }

  /// Set up message handlers
  void _setupMessageHandlers() {
    // Handle foreground messages
    FirebaseMessaging.onMessage.listen(_handleForegroundMessage);
    
    // Handle background messages (when app is in background but not terminated)
    FirebaseMessaging.onMessageOpenedApp.listen(_handleBackgroundMessage);
    
    // Handle token refresh
    _firebaseMessaging.onTokenRefresh.listen((token) {
      _currentToken = token;
      _tokenStreamController.add(token);
      _logger.info('FCM Token refreshed');
      
      // Save new token
      di.sl<StorageService>().setString('fcm_token', token);
    });
  }

  /// Handle foreground messages
  Future<void> _handleForegroundMessage(RemoteMessage message) async {
    _logger.info('Received foreground message: ${message.messageId}');
    
    // Add to message stream
    _messageStreamController.add(message);
    
    // Show local notification
    await _showLocalNotification(message);
  }

  /// Handle background messages
  Future<void> _handleBackgroundMessage(RemoteMessage message) async {
    _logger.info('Received background message: ${message.messageId}');
    
    // Add to message stream
    _messageStreamController.add(message);
    
    // Handle navigation or other actions based on message data
    await _handleMessageAction(message);
  }

  /// Show local notification
  Future<void> _showLocalNotification(RemoteMessage message) async {
    final notification = message.notification;
    if (notification == null) return;

    final channelId = _getChannelId(message.data);
    
    const androidDetails = AndroidNotificationDetails(
      'general',
      'General Notifications',
      channelDescription: 'General app notifications',
      importance: Importance.defaultImportance,
      priority: Priority.defaultPriority,
      showWhen: true,
    );
    
    const iosDetails = DarwinNotificationDetails(
      presentAlert: true,
      presentBadge: true,
      presentSound: true,
    );
    
    const notificationDetails = NotificationDetails(
      android: androidDetails,
      iOS: iosDetails,
    );

    await _localNotifications.show(
      message.hashCode,
      notification.title,
      notification.body,
      notificationDetails,
      payload: jsonEncode(message.data),
    );
  }

  /// Get notification channel ID based on message data
  String _getChannelId(Map<String, dynamic> data) {
    final type = data['type'] as String?;
    switch (type) {
      case 'course_update':
        return 'course_updates';
      case 'assignment':
        return 'assignments';
      case 'achievement':
        return 'achievements';
      default:
        return 'general';
    }
  }

  /// Handle notification tap
  void _onNotificationTapped(NotificationResponse response) {
    if (response.payload != null) {
      try {
        final data = jsonDecode(response.payload!) as Map<String, dynamic>;
        final message = RemoteMessage(
          messageId: data['messageId'],
          data: data,
        );
        _handleMessageAction(message);
      } catch (e) {
        _logger.error('Failed to handle notification tap: $e');
      }
    }
  }

  /// Handle message actions (navigation, etc.)
  Future<void> _handleMessageAction(RemoteMessage message) async {
    final data = message.data;
    final action = data['action'] as String?;
    
    switch (action) {
      case 'open_course':
        final courseId = data['course_id'] as String?;
        if (courseId != null) {
          // Navigate to course details
          _logger.info('Opening course: $courseId');
        }
        break;
      
      case 'open_assignment':
        final assignmentId = data['assignment_id'] as String?;
        if (assignmentId != null) {
          // Navigate to assignment
          _logger.info('Opening assignment: $assignmentId');
        }
        break;
      
      case 'open_achievement':
        final achievementId = data['achievement_id'] as String?;
        if (achievementId != null) {
          // Navigate to achievements
          _logger.info('Opening achievement: $achievementId');
        }
        break;
      
      default:
        _logger.info('No specific action for message: ${message.messageId}');
    }
  }

  /// Subscribe to default topics
  Future<void> _subscribeToDefaultTopics() async {
    try {
      await _firebaseMessaging.subscribeToTopic(AppConfig.generalNotificationsTopic);
      _logger.info('Subscribed to general notifications topic');
    } catch (e) {
      _logger.error('Failed to subscribe to default topics: $e');
    }
  }

  /// Subscribe to a topic
  Future<void> subscribeToTopic(String topic) async {
    try {
      await _firebaseMessaging.subscribeToTopic('${AppConfig.fcmTopicPrefix}$topic');
      _logger.info('Subscribed to topic: $topic');
    } catch (e) {
      _logger.error('Failed to subscribe to topic $topic: $e');
    }
  }

  /// Unsubscribe from a topic
  Future<void> unsubscribeFromTopic(String topic) async {
    try {
      await _firebaseMessaging.unsubscribeFromTopic('${AppConfig.fcmTopicPrefix}$topic');
      _logger.info('Unsubscribed from topic: $topic');
    } catch (e) {
      _logger.error('Failed to unsubscribe from topic $topic: $e');
    }
  }

  /// Subscribe to course-specific notifications
  Future<void> subscribeToCourse(String courseId) async {
    await subscribeToTopic('course_$courseId');
  }

  /// Unsubscribe from course-specific notifications
  Future<void> unsubscribeFromCourse(String courseId) async {
    await unsubscribeFromTopic('course_$courseId');
  }

  /// Enable/disable notifications
  Future<void> setNotificationsEnabled(bool enabled) async {
    final storageService = di.sl<StorageService>();
    await storageService.setBool(AppConfig.notificationsEnabledKey, enabled);
    
    if (enabled) {
      await _subscribeToDefaultTopics();
    } else {
      // Unsubscribe from all topics
      await _firebaseMessaging.unsubscribeFromTopic(AppConfig.generalNotificationsTopic);
      await _firebaseMessaging.unsubscribeFromTopic(AppConfig.courseUpdatesTopic);
      await _firebaseMessaging.unsubscribeFromTopic(AppConfig.assignmentsTopic);
      await _firebaseMessaging.unsubscribeFromTopic(AppConfig.achievementsTopic);
    }
    
    _logger.info('Notifications ${enabled ? 'enabled' : 'disabled'}');
  }

  /// Check if notifications are enabled
  Future<bool> areNotificationsEnabled() async {
    final storageService = di.sl<StorageService>();
    return await storageService.getBool(AppConfig.notificationsEnabledKey) ?? false;
  }

  /// Send token to server
  Future<void> sendTokenToServer(String userId) async {
    if (_currentToken == null) return;
    
    try {
      // This would typically be handled by a repository/service
      _logger.info('Sending FCM token to server for user: $userId');
      // Implementation would depend on your API structure
    } catch (e) {
      _logger.error('Failed to send token to server: $e');
    }
  }

  /// Dispose resources
  void dispose() {
    _messageStreamController.close();
    _tokenStreamController.close();
  }
}