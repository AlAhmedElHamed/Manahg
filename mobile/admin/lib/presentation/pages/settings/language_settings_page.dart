import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/services/localization_service.dart';
import '../../providers/language_provider.dart';
import '../../widgets/common/custom_button.dart';

class LanguageSettingsPage extends StatelessWidget {
  const LanguageSettingsPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Consumer<LanguageProvider>(builder: (context, languageProvider, _) {
      return Directionality(
        textDirection: languageProvider.textDirection,
        child: Scaffold(
          appBar: AppBar(
            title: const Text('Language Settings'),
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
                  'Select Language',
                  style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                const Text(
                  'Choose your preferred language for the app',
                  style: TextStyle(fontSize: 16, color: Colors.grey),
                ),
                const SizedBox(height: 24),
                _buildLanguageOption(
                  context,
                  languageProvider,
                  const Locale('en', 'US'),
                  'English',
                  '🇺🇸',
                  'Left-to-Right',
                ),
                const Divider(),
                _buildLanguageOption(
                  context,
                  languageProvider,
                  const Locale('ar', 'SA'),
                  'العربية',
                  '🇸🇦',
                  'Right-to-Left',
                ),
                const Spacer(),
                SizedBox(
                  width: double.infinity,
                  child: CustomButton(
                    onPressed: () {
                      languageProvider.toggleLanguageDirection();
                    },
                    text: languageProvider.isRtl
                        ? 'Switch to English (LTR)'
                        : 'Switch to Arabic (RTL)',
                  ),
                ),
              ],
            ),
          ),
        ),
      );
    });
  }

  Widget _buildLanguageOption(
    BuildContext context,
    LanguageProvider languageProvider,
    Locale locale,
    String languageName,
    String flag,
    String direction,
  ) {
    final isSelected = languageProvider.currentLocale.languageCode == locale.languageCode;

    return InkWell(
      onTap: () {
        languageProvider.changeLanguage(locale);
      },
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 12.0),
        child: Row(
          children: [
            Text(
              flag,
              style: const TextStyle(fontSize: 24),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    languageName,
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w500),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    direction,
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