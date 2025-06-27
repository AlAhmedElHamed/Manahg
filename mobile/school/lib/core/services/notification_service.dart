import 'package:flutter/foundation.dart';
import 'firebase_messaging_service.dart';
import '../storage/local_storage_service.dart';

class NotificationService {
  static final NotificationService _instance = NotificationService._internal();
  factory NotificationService() => _instance;
  NotificationService._internal();

  final FirebaseMessagingService _messagingService = FirebaseMessagingService();
  final LocalStorageService _storageService = LocalStorageService();

  bool _isInitialized = false;
  bool get isInitialized => _isInitialized;

  /// Initialize notification service
  Future<void> initialize() async {
    try {
      // Initialize Firebase Messaging
      await _messagingService.initialize();
      
      // Subscribe to default topics based on user preferences
      await _subscribeToDefaultTopics();
      
      _isInitialized = true;
      
      if (kDebugMode) {
        print('Notification Service initialized successfully');
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error initializing Notification Service: $e');
      }
    }
  }

  /// Subscribe to default notification topics
  Future<void> _subscribeToDefaultTopics() async {
    if (!_storageService.getNotificationsEnabled()) {
      return;
    }

    try {
      // Subscribe to general school notifications
      await _messagingService.subscribeToTopic('school_updates');
      
      // Subscribe to course-related notifications
      await _messagingService.subscribeToTopic('course_updates');
      
      // Subscribe to student-related notifications
      await _messagingService.subscribeToTopic('student_updates');
      
      if (kDebugMode) {
        print('Subscribed to default notification topics');
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error subscribing to default topics: $e');
      }
    }
  }

  /// Update notification preferences
  Future<void> updateNotificationPreferences({
    required bool enabled,
    bool? courseUpdates,
    bool? studentUpdates,
    bool? systemUpdates,
  }) async {
    try {
      // Save preferences to local storage
      await _storageService.setNotificationsEnabled(enabled);
      
      if (enabled) {
        // Subscribe to topics based on preferences
        if (courseUpdates ?? true) {
          await _messagingService.subscribeToTopic('course_updates');
        } else {
          await _messagingService.unsubscribeFromTopic('course_updates');
        }
        
        if (studentUpdates ?? true) {
          await _messagingService.subscribeToTopic('student_updates');
        } else {
          await _messagingService.unsubscribeFromTopic('student_updates');
        }
        
        if (systemUpdates ?? true) {
          await _messagingService.subscribeToTopic('school_updates');
        } else {
          await _messagingService.unsubscribeFromTopic('school_updates');
        }
      } else {
        // Unsubscribe from all topics
        await _unsubscribeFromAllTopics();
      }
      
      if (kDebugMode) {
        print('Notification preferences updated: enabled=$enabled');
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error updating notification preferences: $e');
      }
    }
  }

  /// Unsubscribe from all notification topics
  Future<void> _unsubscribeFromAllTopics() async {
    try {
      await _messagingService.unsubscribeFromTopic('school_updates');
      await _messagingService.unsubscribeFromTopic('course_updates');
      await _messagingService.unsubscribeFromTopic('student_updates');
      
      if (kDebugMode) {
        print('Unsubscribed from all notification topics');
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error unsubscribing from topics: $e');
      }
    }
  }

  /// Subscribe to course-specific notifications
  Future<void> subscribeToCourse(String courseId) async {
    if (!_storageService.getNotificationsEnabled()) {
      return;
    }
    
    try {
      await _messagingService.subscribeToTopic('course_$courseId');
      
      if (kDebugMode) {
        print('Subscribed to course notifications: $courseId');
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error subscribing to course $courseId: $e');
      }
    }
  }

  /// Unsubscribe from course-specific notifications
  Future<void> unsubscribeFromCourse(String courseId) async {
    try {
      await _messagingService.unsubscribeFromTopic('course_$courseId');
      
      if (kDebugMode) {
        print('Unsubscribed from course notifications: $courseId');
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error unsubscribing from course $courseId: $e');
      }
    }
  }

  /// Subscribe to student-specific notifications
  Future<void> subscribeToStudent(String studentId) async {
    if (!_storageService.getNotificationsEnabled()) {
      return;
    }
    
    try {
      await _messagingService.subscribeToTopic('student_$studentId');
      
      if (kDebugMode) {
        print('Subscribed to student notifications: $studentId');
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error subscribing to student $studentId: $e');
      }
    }
  }

  /// Unsubscribe from student-specific notifications
  Future<void> unsubscribeFromStudent(String studentId) async {
    try {
      await _messagingService.unsubscribeFromTopic('student_$studentId');
      
      if (kDebugMode) {
        print('Unsubscribed from student notifications: $studentId');
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error unsubscribing from student $studentId: $e');
      }
    }
  }

  /// Send FCM token to backend for user
  Future<void> registerUserToken(String userId) async {
    try {
      await _messagingService.sendTokenToBackend(userId);
      
      if (kDebugMode) {
        print('User token registered: $userId');
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error registering user token: $e');
      }
    }
  }

  /// Clear all notifications
  Future<void> clearAllNotifications() async {
    await _messagingService.clearAllNotifications();
  }

  /// Clear specific notification
  Future<void> clearNotification(int notificationId) async {
    await _messagingService.clearNotification(notificationId);
  }

  /// Get FCM token
  String? get fcmToken => _messagingService.fcmToken;

  /// Check if notifications are enabled
  bool get notificationsEnabled => _storageService.getNotificationsEnabled();

  /// Get notification types for UI
  Map<String, bool> getNotificationTypes() {
    return {
      'course_updates': true,
      'student_updates': true,
      'system_updates': true,
      'assignment_submissions': true,
      'new_enrollments': true,
    };
  }

  /// Update specific notification type
  Future<void> updateNotificationType(String type, bool enabled) async {
    try {
      if (enabled) {
        await _messagingService.subscribeToTopic(type);
      } else {
        await _messagingService.unsubscribeFromTopic(type);
      }
      
      if (kDebugMode) {
        print('Updated notification type $type: $enabled');
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error updating notification type $type: $e');
      }
    }
  }
}