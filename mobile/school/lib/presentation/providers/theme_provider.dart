import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/storage/local_storage_service.dart';
import '../../core/di/injection_container.dart';

// Theme mode provider
final themeProvider = StateNotifierProvider<ThemeNotifier, ThemeState>((ref) {
  return ThemeNotifier(sl<LocalStorageService>());
});

// Theme state
class ThemeState {
  final ThemeMode themeMode;
  final bool isLoading;
  final String? error;

  const ThemeState({
    this.themeMode = ThemeMode.system,
    this.isLoading = false,
    this.error,
  });

  ThemeState copyWith({
    ThemeMode? themeMode,
    bool? isLoading,
    String? error,
  }) {
    return ThemeState(
      themeMode: themeMode ?? this.themeMode,
      isLoading: isLoading ?? this.isLoading,
      error: error,
    );
  }
}

// Theme notifier
class ThemeNotifier extends StateNotifier<ThemeState> {
  final LocalStorageService _localStorage;

  ThemeNotifier(this._localStorage) : super(const ThemeState()) {
    _loadTheme();
  }

  Future<void> _loadTheme() async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final themeModeString = _localStorage.getThemeMode();
      final themeMode = _stringToThemeMode(themeModeString);
      state = state.copyWith(
        themeMode: themeMode,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: 'Failed to load theme: ${e.toString()}',
      );
    }
  }

  Future<void> setThemeMode(ThemeMode themeMode) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final themeModeString = _themeModeToString(themeMode);
      await _localStorage.setThemeMode(themeModeString);
      state = state.copyWith(
        themeMode: themeMode,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: 'Failed to save theme: ${e.toString()}',
      );
    }
  }

  Future<void> toggleTheme() async {
    final newTheme = state.themeMode == ThemeMode.light 
        ? ThemeMode.dark 
        : ThemeMode.light;
    await setThemeMode(newTheme);
  }

  void clearError() {
    state = state.copyWith(error: null);
  }

  // Helper methods for theme mode conversion
  ThemeMode _stringToThemeMode(String themeModeString) {
    switch (themeModeString.toLowerCase()) {
      case 'light':
        return ThemeMode.light;
      case 'dark':
        return ThemeMode.dark;
      case 'system':
      default:
        return ThemeMode.system;
    }
  }

  String _themeModeToString(ThemeMode themeMode) {
    switch (themeMode) {
      case ThemeMode.light:
        return 'light';
      case ThemeMode.dark:
        return 'dark';
      case ThemeMode.system:
      default:
        return 'system';
    }
  }
}

// Convenience providers
final currentThemeModeProvider = Provider<ThemeMode>((ref) {
  return ref.watch(themeProvider).themeMode;
});

final isDarkModeProvider = Provider<bool>((ref) {
  final themeMode = ref.watch(currentThemeModeProvider);
  return themeMode == ThemeMode.dark;
});

final isLightModeProvider = Provider<bool>((ref) {
  final themeMode = ref.watch(currentThemeModeProvider);
  return themeMode == ThemeMode.light;
});

final isSystemModeProvider = Provider<bool>((ref) {
  final themeMode = ref.watch(currentThemeModeProvider);
  return themeMode == ThemeMode.system;
});