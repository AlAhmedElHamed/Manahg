import 'dart:async';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../config/app_config.dart';
import '../utils/logger.dart';
import 'storage_service.dart';
import '../di/injection_container.dart' as di;

/// Localization service for handling multiple languages
class LocalizationService {
  static final LocalizationService _instance = LocalizationService._internal();
  factory LocalizationService() => _instance;
  LocalizationService._internal();

  final AppLogger _logger = AppLogger();
  final StreamController<Locale> _localeController = StreamController<Locale>.broadcast();
  
  Map<String, String> _localizedStrings = {};
  Locale _currentLocale = const Locale(LanguageConfig.defaultLanguage);
  bool _isInitialized = false;

  /// Stream of locale changes
  Stream<Locale> get localeStream => _localeController.stream;
  
  /// Current locale
  Locale get currentLocale => _currentLocale;
  
  /// Available locales
  List<Locale> get supportedLocales => LanguageConfig.supportedLanguages
      .map((lang) => Locale(lang))
      .toList();

  /// Initialize localization service
  Future<void> initialize() async {
    if (_isInitialized) return;
    
    try {
      _logger.info('Initializing localization service');
      
      // Load saved language preference
      final storageService = di.sl<StorageService>();
      final savedLanguage = await storageService.getString(AppConfig.languageKey);
      
      if (savedLanguage != null && LanguageConfig.supportedLanguages.contains(savedLanguage)) {
        _currentLocale = Locale(savedLanguage);
      }
      
      // Load localized strings for current locale
      await _loadLocalizedStrings(_currentLocale.languageCode);
      
      _isInitialized = true;
      _logger.info('Localization service initialized with locale: ${_currentLocale.languageCode}');
    } catch (e) {
      _logger.error('Failed to initialize localization service: $e');
      // Fallback to default language
      _currentLocale = const Locale(LanguageConfig.defaultLanguage);
      await _loadLocalizedStrings(LanguageConfig.defaultLanguage);
      _isInitialized = true;
    }
  }

  /// Change current language
  Future<void> changeLanguage(String languageCode) async {
    if (!LanguageConfig.supportedLanguages.contains(languageCode)) {
      _logger.warning('Unsupported language code: $languageCode');
      return;
    }
    
    if (_currentLocale.languageCode == languageCode) {
      return; // Already using this language
    }
    
    try {
      _logger.info('Changing language to: $languageCode');
      
      // Load new localized strings
      await _loadLocalizedStrings(languageCode);
      
      // Update current locale
      _currentLocale = Locale(languageCode);
      
      // Save preference
      final storageService = di.sl<StorageService>();
      await storageService.setString(AppConfig.languageKey, languageCode);
      
      // Notify listeners
      _localeController.add(_currentLocale);
      
      _logger.info('Language changed successfully to: $languageCode');
    } catch (e) {
      _logger.error('Failed to change language to $languageCode: $e');
      throw Exception('Failed to change language');
    }
  }

  /// Load localized strings from assets
  Future<void> _loadLocalizedStrings(String languageCode) async {
    try {
      final jsonString = await rootBundle.loadString('assets/lang/$languageCode.json');
      final Map<String, dynamic> jsonMap = json.decode(jsonString);
      
      _localizedStrings = jsonMap.map((key, value) => MapEntry(key, value.toString()));
      
      _logger.debug('Loaded ${_localizedStrings.length} localized strings for $languageCode');
    } catch (e) {
      _logger.error('Failed to load localized strings for $languageCode: $e');
      
      // Fallback to default language if not already trying it
      if (languageCode != LanguageConfig.defaultLanguage) {
        await _loadLocalizedStrings(LanguageConfig.defaultLanguage);
      } else {
        // Use hardcoded fallback strings
        _localizedStrings = _getFallbackStrings();
      }
    }
  }

  /// Get localized string by key
  String getString(String key, {Map<String, String>? params}) {
    String value = _localizedStrings[key] ?? key;
    
    // Replace parameters if provided
    if (params != null) {
      params.forEach((paramKey, paramValue) {
        value = value.replaceAll('{$paramKey}', paramValue);
      });
    }
    
    return value;
  }

  /// Get localized string with plural support
  String getPlural(String key, int count, {Map<String, String>? params}) {
    String pluralKey;
    
    if (count == 0) {
      pluralKey = '${key}_zero';
    } else if (count == 1) {
      pluralKey = '${key}_one';
    } else {
      pluralKey = '${key}_other';
    }
    
    // Fallback to base key if plural key doesn't exist
    if (!_localizedStrings.containsKey(pluralKey)) {
      pluralKey = key;
    }
    
    final updatedParams = {...?params, 'count': count.toString()};
    return getString(pluralKey, params: updatedParams);
  }

  /// Check if a key exists in current localization
  bool hasKey(String key) {
    return _localizedStrings.containsKey(key);
  }

  /// Get language name for display
  String getLanguageName(String languageCode) {
    return LanguageConfig.languageNames[languageCode] ?? languageCode;
  }

  /// Get current language name
  String getCurrentLanguageName() {
    return getLanguageName(_currentLocale.languageCode);
  }

  /// Check if current language is RTL
  bool isRTL() {
    return _currentLocale.languageCode == 'ar' || _currentLocale.languageCode == 'he';
  }

  /// Get text direction for current language
  TextDirection getTextDirection() {
    return isRTL() ? TextDirection.rtl : TextDirection.ltr;
  }

  /// Get fallback strings for critical app functionality
  Map<String, String> _getFallbackStrings() {
    return {
      // Common
      'app_name': 'CourseFunnels Student',
      'ok': 'OK',
      'cancel': 'Cancel',
      'yes': 'Yes',
      'no': 'No',
      'save': 'Save',
      'delete': 'Delete',
      'edit': 'Edit',
      'loading': 'Loading...',
      'error': 'Error',
      'success': 'Success',
      'retry': 'Retry',
      'back': 'Back',
      'next': 'Next',
      'previous': 'Previous',
      'done': 'Done',
      'close': 'Close',
      
      // Authentication
      'login': 'Login',
      'logout': 'Logout',
      'register': 'Register',
      'email': 'Email',
      'password': 'Password',
      'forgot_password': 'Forgot Password?',
      'remember_me': 'Remember Me',
      
      // Navigation
      'home': 'Home',
      'courses': 'Courses',
      'progress': 'Progress',
      'profile': 'Profile',
      'settings': 'Settings',
      
      // Courses
      'my_courses': 'My Courses',
      'course_catalog': 'Course Catalog',
      'enroll': 'Enroll',
      'continue_learning': 'Continue Learning',
      'completed': 'Completed',
      'in_progress': 'In Progress',
      
      // Learning
      'lesson': 'Lesson',
      'quiz': 'Quiz',
      'assignment': 'Assignment',
      'video': 'Video',
      'document': 'Document',
      'download': 'Download',
      'bookmark': 'Bookmark',
      'notes': 'Notes',
      
      // Progress
      'progress_overview': 'Progress Overview',
      'achievements': 'Achievements',
      'certificates': 'Certificates',
      'streak': 'Streak',
      'points': 'Points',
      
      // Settings
      'language': 'Language',
      'theme': 'Theme',
      'notifications': 'Notifications',
      'offline_content': 'Offline Content',
      'account': 'Account',
      'privacy': 'Privacy',
      'about': 'About',
      
      // Errors
      'network_error': 'Please check your internet connection and try again.',
      'server_error': 'Something went wrong. Please try again later.',
      'auth_error': 'Please log in again to continue.',
      'permission_error': 'Permission required to access this feature.',
      'validation_error': 'Please check your input and try again.',
      
      // Empty states
      'no_courses': 'No courses available',
      'no_progress': 'No progress data available',
      'no_notifications': 'No notifications',
      'no_downloads': 'No downloaded content',
      'no_bookmarks': 'No bookmarks saved',
      'no_notes': 'No notes available',
    };
  }

  /// Dispose resources
  void dispose() {
    _localeController.close();
  }
}

/// Extension for easy access to localized strings
extension LocalizationExtension on BuildContext {
  LocalizationService get l10n => LocalizationService();
  
  String tr(String key, {Map<String, String>? params}) {
    return LocalizationService().getString(key, params: params);
  }
  
  String plural(String key, int count, {Map<String, String>? params}) {
    return LocalizationService().getPlural(key, count, params: params);
  }
}