import 'package:flutter/material.dart';
import '../../core/services/localization_service.dart';

class LanguageProvider extends ChangeNotifier {
  Locale _currentLocale = LocalizationService.defaultLocale;
  bool _isLoading = true;

  Locale get currentLocale => _currentLocale;
  bool get isLoading => _isLoading;
  bool get isRtl => LocalizationService.isRtl(_currentLocale);
  TextDirection get textDirection => LocalizationService.getTextDirection(_currentLocale);

  LanguageProvider() {
    loadSavedLanguage();
  }

  // Load the saved language from shared preferences
  Future<void> loadSavedLanguage() async {
    _isLoading = true;
    notifyListeners();

    try {
      _currentLocale = await LocalizationService.getCurrentLocale();
    } catch (e) {
      _currentLocale = LocalizationService.defaultLocale;
    }

    _isLoading = false;
    notifyListeners();
  }

  // Change the app language
  Future<void> changeLanguage(Locale locale) async {
    if (_currentLocale == locale) return;

    _isLoading = true;
    notifyListeners();

    try {
      await LocalizationService.setLocale(locale);
      _currentLocale = locale;
    } catch (e) {
      // Handle error
    }

    _isLoading = false;
    notifyListeners();
  }

  // Toggle between RTL and LTR languages
  Future<void> toggleLanguageDirection() async {
    if (isRtl) {
      await changeLanguage(const Locale('en', 'US'));
    } else {
      await changeLanguage(const Locale('ar', 'SA'));
    }
  }
}