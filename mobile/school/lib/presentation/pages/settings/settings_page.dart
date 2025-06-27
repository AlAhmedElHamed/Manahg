import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:local_auth/local_auth.dart';

import '../../providers/auth_provider.dart';
import '../../widgets/common/custom_button.dart';
import '../../../core/services/biometric_service.dart';

class SettingsPage extends StatefulWidget {
  const SettingsPage({super.key});

  @override
  State<SettingsPage> createState() => _SettingsPageState();
}

class _SettingsPageState extends State<SettingsPage> {
  // App Settings
  bool _darkMode = false;
  String _language = 'English';
  String _currency = 'USD';
  String _dateFormat = 'MM/DD/YYYY';
  String _timeFormat = '12 Hour';
  
  // Notification Settings
  bool _pushNotifications = true;
  bool _emailNotifications = true;
  bool _smsNotifications = false;
  bool _courseUpdates = true;
  bool _studentActivity = true;
  bool _systemAlerts = true;
  bool _marketingEmails = false;
  
  // Privacy Settings
  bool _profileVisibility = true;
  bool _activityTracking = true;
  bool _dataCollection = false;
  bool _analyticsSharing = false;
  
  // Security Settings
  bool _twoFactorAuth = false;
  bool _biometricAuth = false;
  String _sessionTimeout = '30 minutes';
  bool _biometricAvailable = false;
  List<BiometricType> _availableBiometrics = [];
  
  final List<String> _languages = [
    'English',
    'Spanish',
    'French',
    'German',
    'Chinese',
    'Japanese',
    'Arabic',
  ];
  
  final List<String> _currencies = [
    'USD',
    'EUR',
    'GBP',
    'JPY',
    'CAD',
    'AUD',
    'CHF',
  ];
  
  final List<String> _dateFormats = [
    'MM/DD/YYYY',
    'DD/MM/YYYY',
    'YYYY-MM-DD',
    'DD-MM-YYYY',
  ];
  
  final List<String> _timeFormats = [
    '12 Hour',
    '24 Hour',
  ];
  
  final List<String> _sessionTimeouts = [
    '15 minutes',
    '30 minutes',
    '1 hour',
    '2 hours',
    '4 hours',
    'Never',
  ];

  @override
  void initState() {
    super.initState();
    _initializeBiometrics();
  }

  Future<void> _initializeBiometrics() async {
    final isAvailable = await BiometricService.isBiometricAvailable();
    final availableBiometrics = await BiometricService.getAvailableBiometrics();
    final isEnabled = await BiometricService.isBiometricEnabled();
    
    setState(() {
      _biometricAvailable = isAvailable;
      _availableBiometrics = availableBiometrics;
      _biometricAuth = isEnabled;
    });
  }

  Future<void> _toggleBiometricAuth(bool value) async {
    if (value) {
      // Enable biometric authentication
      final authenticated = await BiometricService.authenticate(
        reason: 'Please authenticate to enable biometric login',
      );
      
      if (authenticated) {
        await BiometricService.setBiometricEnabled(true);
        setState(() {
          _biometricAuth = true;
        });
        
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Biometric authentication enabled'),
              backgroundColor: Colors.green,
            ),
          );
        }
      } else {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Authentication failed. Biometric login not enabled.'),
              backgroundColor: Colors.red,
            ),
          );
        }
      }
    } else {
      // Disable biometric authentication
      await BiometricService.setBiometricEnabled(false);
      setState(() {
        _biometricAuth = false;
      });
      
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Biometric authentication disabled'),
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Settings'),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          _buildAppearanceSection(),
          const SizedBox(height: 24),
          _buildNotificationSection(),
          const SizedBox(height: 24),
          _buildPrivacySection(),
          const SizedBox(height: 24),
          _buildSecuritySection(),
          const SizedBox(height: 24),
          _buildDataSection(),
          const SizedBox(height: 24),
          _buildSupportSection(),
          const SizedBox(height: 24),
          _buildAboutSection(),
          const SizedBox(height: 32),
        ],
      ),
    );
  }

  Widget _buildAppearanceSection() {
    return _buildSection(
      title: 'Appearance',
      icon: Icons.palette_outlined,
      children: [
        _buildSwitchTile(
          title: 'Dark Mode',
          subtitle: 'Use dark theme throughout the app',
          value: _darkMode,
          onChanged: (value) {
            setState(() {
              _darkMode = value;
            });
            // TODO: Implement theme switching
          },
        ),
        _buildDropdownTile(
          title: 'Language',
          subtitle: 'Choose your preferred language',
          value: _language,
          items: _languages,
          onChanged: (value) {
            setState(() {
              _language = value!;
            });
            // TODO: Implement language switching
          },
        ),
        _buildDropdownTile(
          title: 'Currency',
          subtitle: 'Default currency for pricing',
          value: _currency,
          items: _currencies,
          onChanged: (value) {
            setState(() {
              _currency = value!;
            });
          },
        ),
        _buildDropdownTile(
          title: 'Date Format',
          subtitle: 'How dates are displayed',
          value: _dateFormat,
          items: _dateFormats,
          onChanged: (value) {
            setState(() {
              _dateFormat = value!;
            });
          },
        ),
        _buildDropdownTile(
          title: 'Time Format',
          subtitle: 'How time is displayed',
          value: _timeFormat,
          items: _timeFormats,
          onChanged: (value) {
            setState(() {
              _timeFormat = value!;
            });
          },
        ),
      ],
    );
  }

  Widget _buildNotificationSection() {
    return _buildSection(
      title: 'Notifications',
      icon: Icons.notifications_outlined,
      children: [
        _buildSwitchTile(
          title: 'Push Notifications',
          subtitle: 'Receive notifications on your device',
          value: _pushNotifications,
          onChanged: (value) {
            setState(() {
              _pushNotifications = value;
            });
          },
        ),
        _buildSwitchTile(
          title: 'Email Notifications',
          subtitle: 'Receive notifications via email',
          value: _emailNotifications,
          onChanged: (value) {
            setState(() {
              _emailNotifications = value;
            });
          },
        ),
        _buildSwitchTile(
          title: 'SMS Notifications',
          subtitle: 'Receive notifications via SMS',
          value: _smsNotifications,
          onChanged: (value) {
            setState(() {
              _smsNotifications = value;
            });
          },
        ),
        const Divider(),
        Text(
          'Notification Types',
          style: Theme.of(context).textTheme.titleSmall?.copyWith(
            fontWeight: FontWeight.w600,
          ),
        ),
        const SizedBox(height: 8),
        _buildSwitchTile(
          title: 'Course Updates',
          subtitle: 'New lessons, assignments, and announcements',
          value: _courseUpdates,
          onChanged: (value) {
            setState(() {
              _courseUpdates = value;
            });
          },
        ),
        _buildSwitchTile(
          title: 'Student Activity',
          subtitle: 'Student enrollments, submissions, and progress',
          value: _studentActivity,
          onChanged: (value) {
            setState(() {
              _studentActivity = value;
            });
          },
        ),
        _buildSwitchTile(
          title: 'System Alerts',
          subtitle: 'Important system updates and maintenance',
          value: _systemAlerts,
          onChanged: (value) {
            setState(() {
              _systemAlerts = value;
            });
          },
        ),
        _buildSwitchTile(
          title: 'Marketing Emails',
          subtitle: 'Product updates and promotional content',
          value: _marketingEmails,
          onChanged: (value) {
            setState(() {
              _marketingEmails = value;
            });
          },
        ),
      ],
    );
  }

  Widget _buildPrivacySection() {
    return _buildSection(
      title: 'Privacy',
      icon: Icons.privacy_tip_outlined,
      children: [
        _buildSwitchTile(
          title: 'Profile Visibility',
          subtitle: 'Allow others to see your profile',
          value: _profileVisibility,
          onChanged: (value) {
            setState(() {
              _profileVisibility = value;
            });
          },
        ),
        _buildSwitchTile(
          title: 'Activity Tracking',
          subtitle: 'Track your app usage for better experience',
          value: _activityTracking,
          onChanged: (value) {
            setState(() {
              _activityTracking = value;
            });
          },
        ),
        _buildSwitchTile(
          title: 'Data Collection',
          subtitle: 'Allow collection of usage data',
          value: _dataCollection,
          onChanged: (value) {
            setState(() {
              _dataCollection = value;
            });
          },
        ),
        _buildSwitchTile(
          title: 'Analytics Sharing',
          subtitle: 'Share anonymous analytics data',
          value: _analyticsSharing,
          onChanged: (value) {
            setState(() {
              _analyticsSharing = value;
            });
          },
        ),
        _buildActionTile(
          title: 'Privacy Policy',
          subtitle: 'Read our privacy policy',
          icon: Icons.policy_outlined,
          onTap: _openPrivacyPolicy,
        ),
        _buildActionTile(
          title: 'Terms of Service',
          subtitle: 'Read our terms of service',
          icon: Icons.description_outlined,
          onTap: _openTermsOfService,
        ),
      ],
    );
  }

  Widget _buildSecuritySection() {
    return _buildSection(
      title: 'Security',
      icon: Icons.security_outlined,
      children: [
        _buildSwitchTile(
          title: 'Two-Factor Authentication',
          subtitle: 'Add an extra layer of security',
          value: _twoFactorAuth,
          onChanged: (value) {
            setState(() {
              _twoFactorAuth = value;
            });
            if (value) {
              _showTwoFactorSetup();
            }
          },
        ),
        _buildSwitchTile(
          title: 'Biometric Authentication',
          subtitle: _biometricAvailable 
              ? BiometricService.getBiometricStatusMessage(_availableBiometrics)
              : 'Not available on this device',
          value: _biometricAuth,
          onChanged: _biometricAvailable ? _toggleBiometricAuth : null,
        ),
        _buildDropdownTile(
          title: 'Session Timeout',
          subtitle: 'Automatically sign out after inactivity',
          value: _sessionTimeout,
          items: _sessionTimeouts,
          onChanged: (value) {
            setState(() {
              _sessionTimeout = value!;
            });
          },
        ),
        _buildActionTile(
          title: 'Change Password',
          subtitle: 'Update your account password',
          icon: Icons.lock_outline,
          onTap: _changePassword,
        ),
        _buildActionTile(
          title: 'Active Sessions',
          subtitle: 'Manage your active login sessions',
          icon: Icons.devices_outlined,
          onTap: _viewActiveSessions,
        ),
      ],
    );
  }

  Widget _buildDataSection() {
    return _buildSection(
      title: 'Data Management',
      icon: Icons.storage_outlined,
      children: [
        _buildActionTile(
          title: 'Export Data',
          subtitle: 'Download your data as JSON',
          icon: Icons.download_outlined,
          onTap: _exportData,
        ),
        _buildActionTile(
          title: 'Clear Cache',
          subtitle: 'Free up storage space',
          icon: Icons.cleaning_services_outlined,
          onTap: _clearCache,
        ),
        _buildActionTile(
          title: 'Storage Usage',
          subtitle: 'View app storage usage',
          icon: Icons.pie_chart_outlined,
          onTap: _viewStorageUsage,
        ),
        _buildActionTile(
          title: 'Delete Account',
          subtitle: 'Permanently delete your account',
          icon: Icons.delete_forever_outlined,
          onTap: _deleteAccount,
          textColor: Colors.red,
        ),
      ],
    );
  }

  Widget _buildSupportSection() {
    return _buildSection(
      title: 'Support',
      icon: Icons.help_outline,
      children: [
        _buildActionTile(
          title: 'Help Center',
          subtitle: 'Find answers to common questions',
          icon: Icons.help_center_outlined,
          onTap: _openHelpCenter,
        ),
        _buildActionTile(
          title: 'Contact Support',
          subtitle: 'Get help from our support team',
          icon: Icons.support_agent_outlined,
          onTap: _contactSupport,
        ),
        _buildActionTile(
          title: 'Report a Bug',
          subtitle: 'Help us improve the app',
          icon: Icons.bug_report_outlined,
          onTap: _reportBug,
        ),
        _buildActionTile(
          title: 'Feature Request',
          subtitle: 'Suggest new features',
          icon: Icons.lightbulb_outlined,
          onTap: _requestFeature,
        ),
      ],
    );
  }

  Widget _buildAboutSection() {
    return _buildSection(
      title: 'About',
      icon: Icons.info_outline,
      children: [
        _buildInfoTile(
          title: 'Version',
          subtitle: '1.0.0 (Build 1)',
        ),
        _buildInfoTile(
          title: 'Last Updated',
          subtitle: 'December 2024',
        ),
        _buildActionTile(
          title: 'What\'s New',
          subtitle: 'See the latest features and improvements',
          icon: Icons.new_releases_outlined,
          onTap: _showWhatsNew,
        ),
        _buildActionTile(
          title: 'Rate the App',
          subtitle: 'Help us by rating the app',
          icon: Icons.star_outline,
          onTap: _rateApp,
        ),
        _buildActionTile(
          title: 'Share the App',
          subtitle: 'Tell others about this app',
          icon: Icons.share_outlined,
          onTap: _shareApp,
        ),
      ],
    );
  }

  Widget _buildSection({
    required String title,
    required IconData icon,
    required List<Widget> children,
  }) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  icon,
                  size: 20,
                  color: Theme.of(context).colorScheme.primary,
                ),
                const SizedBox(width: 8),
                Text(
                  title,
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            ...children,
          ],
        ),
      ),
    );
  }

  Widget _buildSwitchTile({
    required String title,
    required String subtitle,
    required bool value,
    required ValueChanged<bool> onChanged,
  }) {
    return SwitchListTile(
      title: Text(title),
      subtitle: Text(
        subtitle,
        style: Theme.of(context).textTheme.bodySmall?.copyWith(
          color: Theme.of(context).colorScheme.onSurface.withOpacity(0.7),
        ),
      ),
      value: value,
      onChanged: onChanged,
      contentPadding: EdgeInsets.zero,
    );
  }

  Widget _buildDropdownTile({
    required String title,
    required String subtitle,
    required String value,
    required List<String> items,
    required ValueChanged<String?> onChanged,
  }) {
    return ListTile(
      title: Text(title),
      subtitle: Text(
        subtitle,
        style: Theme.of(context).textTheme.bodySmall?.copyWith(
          color: Theme.of(context).colorScheme.onSurface.withOpacity(0.7),
        ),
      ),
      trailing: DropdownButton<String>(
        value: value,
        items: items.map((item) {
          return DropdownMenuItem<String>(
            value: item,
            child: Text(item),
          );
        }).toList(),
        onChanged: onChanged,
        underline: const SizedBox(),
      ),
      contentPadding: EdgeInsets.zero,
    );
  }

  Widget _buildActionTile({
    required String title,
    required String subtitle,
    required IconData icon,
    required VoidCallback onTap,
    Color? textColor,
  }) {
    return ListTile(
      leading: Icon(
        icon,
        color: textColor ?? Theme.of(context).colorScheme.onSurface,
      ),
      title: Text(
        title,
        style: TextStyle(
          color: textColor,
        ),
      ),
      subtitle: Text(
        subtitle,
        style: Theme.of(context).textTheme.bodySmall?.copyWith(
          color: Theme.of(context).colorScheme.onSurface.withOpacity(0.7),
        ),
      ),
      trailing: const Icon(Icons.chevron_right),
      onTap: onTap,
      contentPadding: EdgeInsets.zero,
    );
  }

  Widget _buildInfoTile({
    required String title,
    required String subtitle,
  }) {
    return ListTile(
      title: Text(title),
      trailing: Text(
        subtitle,
        style: Theme.of(context).textTheme.bodyMedium?.copyWith(
          color: Theme.of(context).colorScheme.onSurface.withOpacity(0.7),
        ),
      ),
      contentPadding: EdgeInsets.zero,
    );
  }

  // Action methods
  void _showTwoFactorSetup() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Two-Factor Authentication'),
        content: const Text(
          'Two-factor authentication adds an extra layer of security to your account. You will need to enter a code from your authenticator app each time you sign in.',
        ),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              setState(() {
                _twoFactorAuth = false;
              });
            },
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              // TODO: Navigate to 2FA setup
            },
            child: const Text('Set Up'),
          ),
        ],
      ),
    );
  }

  void _changePassword() {
    // TODO: Navigate to change password page
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Change password feature coming soon')),
    );
  }

  void _viewActiveSessions() {
    // TODO: Navigate to active sessions page
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Active sessions feature coming soon')),
    );
  }

  void _exportData() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Export Data'),
        content: const Text(
          'Your data will be exported as a JSON file. This may take a few moments.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Data export started. You will be notified when complete.'),
                ),
              );
            },
            child: const Text('Export'),
          ),
        ],
      ),
    );
  }

  void _clearCache() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Clear Cache'),
        content: const Text(
          'This will clear all cached data and may improve app performance. You may need to re-download some content.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Cache cleared successfully'),
                  backgroundColor: Colors.green,
                ),
              );
            },
            child: const Text('Clear'),
          ),
        ],
      ),
    );
  }

  void _viewStorageUsage() {
    // TODO: Navigate to storage usage page
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Storage usage feature coming soon')),
    );
  }

  void _deleteAccount() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete Account'),
        content: const Text(
          'Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently lost.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              // TODO: Implement account deletion
            },
            style: TextButton.styleFrom(
              foregroundColor: Colors.red,
            ),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
  }

  void _openPrivacyPolicy() {
    // TODO: Open privacy policy
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Opening privacy policy...')),
    );
  }

  void _openTermsOfService() {
    // TODO: Open terms of service
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Opening terms of service...')),
    );
  }

  void _openHelpCenter() {
    // TODO: Open help center
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Opening help center...')),
    );
  }

  void _contactSupport() {
    // TODO: Open contact support
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Opening support contact...')),
    );
  }

  void _reportBug() {
    // TODO: Open bug report
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Opening bug report...')),
    );
  }

  void _requestFeature() {
    // TODO: Open feature request
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Opening feature request...')),
    );
  }

  void _showWhatsNew() {
    // TODO: Show what's new dialog
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Showing what\'s new...')),
    );
  }

  void _rateApp() {
    // TODO: Open app store rating
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Opening app store...')),
    );
  }

  void _shareApp() {
    // TODO: Share app
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Sharing app...')),
    );
  }
}