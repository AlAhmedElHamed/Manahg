import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

class LocalizationService {
  // Supported locales
  static final List<Locale> supportedLocales = [
    const Locale('en', 'US'), // English
    const Locale('ar', 'SA'), // Arabic
  ];

  // Default locale
  static const Locale defaultLocale = Locale('en', 'US');

  // Storage key for language code
  static const String _languageCodeKey = 'language_code';
  static const String _countryCodeKey = 'country_code';

  // Get the current locale from shared preferences
  static Future<Locale> getCurrentLocale() async {
    final prefs = await SharedPreferences.getInstance();
    final String languageCode = prefs.getString(_languageCodeKey) ?? defaultLocale.languageCode;
    final String countryCode = prefs.getString(_countryCodeKey) ?? defaultLocale.countryCode!;
    return Locale(languageCode, countryCode);
  }

  // Save the current locale to shared preferences
  static Future<void> setLocale(Locale locale) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_languageCodeKey, locale.languageCode);
    await prefs.setString(_countryCodeKey, locale.countryCode!);
  }

  // Check if the current locale is RTL
  static bool isRtl(Locale locale) {
    return locale.languageCode == 'ar';
  }

  // Get the text direction based on the locale
  static TextDirection getTextDirection(Locale locale) {
    return isRtl(locale) ? TextDirection.rtl : TextDirection.ltr;
  }

  // Get the locale name based on the locale
  static String getLocaleName(Locale locale) {
    switch (locale.languageCode) {
      case 'en':
        return 'English';
      case 'ar':
        return 'العربية';
      default:
        return 'English';
    }
  }

  // Get the locale flag based on the locale
  static String getLocaleFlag(Locale locale) {
    switch (locale.languageCode) {
      case 'en':
        return '🇺🇸';
      case 'ar':
        return '🇸🇦';
      default:
        return '🇺🇸';
    }
  }
}