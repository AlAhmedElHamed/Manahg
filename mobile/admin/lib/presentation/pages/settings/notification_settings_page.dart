import 'package:flutter/material.dart';
import '../../../core/di/service_locator.dart';
import '../../../core/services/firebase_messaging_service.dart';

class NotificationSettingsPage extends StatefulWidget {
  const NotificationSettingsPage({super.key});

  @override
  State<NotificationSettingsPage> createState() => _NotificationSettingsPageState();
}

class _NotificationSettingsPageState extends State<NotificationSettingsPage> {
  final FirebaseMessagingService _messagingService = getIt<FirebaseMessagingService>();
  
  // Notification preferences
  bool _generalNotifications = true;
  bool _courseUpdates = true;
  bool _studentMessages = true;
  bool _paymentAlerts = true;
  bool _systemAlerts = true;
  
  @override
  void initState() {
    super.initState();
    _loadNotificationPreferences();
  }
  
  // Load saved notification preferences (placeholder for now)
  Future<void> _loadNotificationPreferences() async {
    // In a real implementation, these would be loaded from a storage service
    setState(() {
      // Default values for now
      _generalNotifications = true;
      _courseUpdates = true;
      _studentMessages = true;
      _paymentAlerts = true;
      _systemAlerts = true;
    });
  }
  
  // Save notification preferences (placeholder for now)
  Future<void> _saveNotificationPreferences() async {
    // In a real implementation, these would be saved to a storage service
    // and synced with the backend
    
    // Subscribe/unsubscribe to topics based on preferences
    if (_generalNotifications) {
      await _messagingService.subscribeToTopic('general');
    } else {
      await _messagingService.unsubscribeFromTopic('general');
    }
    
    if (_courseUpdates) {
      await _messagingService.subscribeToTopic('course_updates');
    } else {
      await _messagingService.unsubscribeFromTopic('course_updates');
    }
    
    if (_studentMessages) {
      await _messagingService.subscribeToTopic('student_messages');
    } else {
      await _messagingService.unsubscribeFromTopic('student_messages');
    }
    
    if (_paymentAlerts) {
      await _messagingService.subscribeToTopic('payment_alerts');
    } else {
      await _messagingService.unsubscribeFromTopic('payment_alerts');
    }
    
    if (_systemAlerts) {
      await _messagingService.subscribeToTopic('system_alerts');
    } else {
      await _messagingService.unsubscribeFromTopic('system_alerts');
    }
    
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Notification preferences saved')),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Notification Settings'),
      ),
      body: SingleChildScrollView(
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Manage Notifications',
                style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              const Text(
                'Configure which notifications you want to receive',
                style: TextStyle(fontSize: 16, color: Colors.grey),
              ),
              const SizedBox(height: 24),
              
              // General notifications switch
              _buildNotificationSwitch(
                'General Notifications',
                'Receive general notifications about the platform',
                _generalNotifications,
                (value) {
                  setState(() {
                    _generalNotifications = value;
                  });
                },
              ),
              
              const Divider(),
              
              // Course updates switch
              _buildNotificationSwitch(
                'Course Updates',
                'Notifications about course content changes',
                _courseUpdates,
                (value) {
                  setState(() {
                    _courseUpdates = value;
                  });
                },
              ),
              
              const Divider(),
              
              // Student messages switch
              _buildNotificationSwitch(
                'Student Messages',
                'Get notified when students send messages',
                _studentMessages,
                (value) {
                  setState(() {
                    _studentMessages = value;
                  });
                },
              ),
              
              const Divider(),
              
              // Payment alerts switch
              _buildNotificationSwitch(
                'Payment Alerts',
                'Receive notifications about payments and transactions',
                _paymentAlerts,
                (value) {
                  setState(() {
                    _paymentAlerts = value;
                  });
                },
              ),
              
              const Divider(),
              
              // System alerts switch
              _buildNotificationSwitch(
                'System Alerts',
                'Important system notifications and maintenance alerts',
                _systemAlerts,
                (value) {
                  setState(() {
                    _systemAlerts = value;
                  });
                },
              ),
              
              const SizedBox(height: 32),
              
              // Save button
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _saveNotificationPreferences,
                  style: ElevatedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 16),
                  ),
                  child: const Text('Save Preferences'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
  
  Widget _buildNotificationSwitch(
    String title,
    String subtitle,
    bool value,
    ValueChanged<bool> onChanged,
  ) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8.0),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w500),
                ),
                const SizedBox(height: 4),
                Text(
                  subtitle,
                  style: const TextStyle(fontSize: 14, color: Colors.grey),
                ),
              ],
            ),
          ),
          Switch(
            value: value,
            onChanged: onChanged,
          ),
        ],
      ),
    );
  }
}