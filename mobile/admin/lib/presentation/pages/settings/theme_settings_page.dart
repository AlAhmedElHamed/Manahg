import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/theme_provider.dart';
import '../../providers/language_provider.dart';

class ThemeSettingsPage extends StatelessWidget {
  const ThemeSettingsPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Consumer2<ThemeProvider, LanguageProvider>(
      builder: (context, themeProvider, languageProvider, _) {
        return Directionality(
          textDirection: languageProvider.textDirection,
          child: Scaffold(
            appBar: AppBar(
              title: const Text('Appearance'),
              leading: IconButton(
                icon: Icon(
                  languageProvider.isRtl
                      ? Icons.arrow_forward
                      : Icons.arrow_back,
                ),
                onPressed: () => Navigator.of(context).pop(),
              ),
            ),
            body: Padding(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Theme',
                    style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'Choose your preferred theme for the app',
                    style: TextStyle(fontSize: 16, color: Colors.grey),
                  ),
                  const SizedBox(height: 24),
                  _buildThemeOption(
                    context,
                    themeProvider,
                    ThemeMode.light,
                    'Light',
                    Icons.light_mode,
                    'Light theme for daytime use',
                  ),
                  const Divider(),
                  _buildThemeOption(
                    context,
                    themeProvider,
                    ThemeMode.dark,
                    'Dark',
                    Icons.dark_mode,
                    'Dark theme for nighttime use',
                  ),
                  const Divider(),
                  _buildThemeOption(
                    context,
                    themeProvider,
                    ThemeMode.system,
                    'System Default',
                    Icons.settings_suggest,
                    'Follow system theme settings',
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildThemeOption(
    BuildContext context,
    ThemeProvider themeProvider,
    ThemeMode mode,
    String themeName,
    IconData icon,
    String description,
  ) {
    final isSelected = themeProvider.themeMode == mode;

    return InkWell(
      onTap: () {
        themeProvider.setThemeMode(mode);
      },
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 12.0),
        child: Row(
          children: [
            Icon(
              icon,
              size: 28,
              color: Theme.of(context).colorScheme.primary,
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    themeName,
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w500),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    description,
                    style: const TextStyle(fontSize: 14, color: Colors.grey),
                  ),
                ],
              ),
            ),
            if (isSelected)
              const Icon(
                Icons.check_circle,
                color: Colors.green,
              ),
          ],
        ),
      ),
    );
  }
}