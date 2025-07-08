# CourseFunnels Mobile App

A comprehensive mobile learning platform built with Flutter that provides students with access to courses, progress tracking, interactive learning features, and social collaboration tools.

## 🚀 Features

### 📚 Core Learning Features
- **Course Management**: Browse, enroll, and access course content
- **Interactive Learning**: Video lessons, quizzes, assignments, and interactive content
- **Progress Tracking**: Detailed analytics and progress monitoring
- **Offline Support**: Download content for offline learning
- **Multi-format Content**: Support for videos, PDFs, audio, and interactive materials

### 🎯 Enhanced Learning Experience
- **Gamification**: Points, badges, achievements, and leaderboards
- **Social Learning**: Discussion forums, study groups, and peer interactions
- **Communication**: In-app messaging, announcements, and notifications
- **Personalization**: Customized learning paths and recommendations

### 🔐 Authentication & Security
- **JWT Authentication**: Secure login with token-based authentication
- **Social Login**: Google and Apple Sign-In integration
- **Biometric Auth**: Fingerprint and Face ID support
- **Secure Storage**: Encrypted local data storage

### 📱 Mobile-First Design
- **Responsive UI**: Optimized for all screen sizes
- **Dark/Light Theme**: Adaptive theming support
- **Smooth Animations**: Engaging user interface with fluid animations
- **Accessibility**: Full accessibility support

## 🏗️ Architecture

### Project Structure
```
lib/
├── main.dart                 # App entry point
├── models/                   # Data models
│   ├── course_model.dart
│   ├── user_model.dart
│   ├── quiz_model.dart
│   └── ...
├── screens/                  # UI screens
│   ├── auth/                # Authentication screens
│   ├── dashboard/           # Dashboard and home
│   ├── courses/             # Course-related screens
│   ├── progress/            # Progress tracking
│   ├── profile/             # User profile
│   ├── onboarding/          # App onboarding
│   └── main/                # Main navigation
├── widgets/                  # Reusable widgets
│   ├── course/              # Course-specific widgets
│   ├── quiz/                # Quiz and assessment widgets
│   ├── communication/       # Chat and messaging
│   ├── gamification/        # Gamification features
│   └── ...
├── services/                # Business logic and API
│   ├── auth_service.dart
│   ├── course_service.dart
│   ├── api_service.dart
│   └── ...
├── providers/               # State management
├── utils/                   # Utilities and helpers
├── constants/               # App constants
└── l10n/                    # Localization files
```

### Key Technologies
- **Framework**: Flutter 3.x
- **State Management**: Riverpod + Provider
- **Navigation**: GoRouter
- **Local Storage**: Hive + Shared Preferences
- **Networking**: Dio HTTP client
- **Authentication**: Firebase Auth + JWT
- **Media**: Video Player, PDF Viewer, Audio Player
- **Charts**: FL Chart + Syncfusion Charts
- **Animations**: Lottie + Custom animations

## 🛠️ Setup Instructions

### Prerequisites
- Flutter SDK (3.0.0 or higher)
- Dart SDK (3.0.0 or higher)
- Android Studio / VS Code
- iOS development tools (for iOS builds)
- Firebase project setup

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd coursefunnels/mobile
   ```

2. **Install dependencies**
   ```bash
   flutter pub get
   ```

3. **Configure Firebase**
   - Create a Firebase project
   - Add Android/iOS apps to the project
   - Download and place configuration files:
     - `android/app/google-services.json` (Android)
     - `ios/Runner/GoogleService-Info.plist` (iOS)

4. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```env
   API_BASE_URL=https://api.coursefunnels.com
   FIREBASE_PROJECT_ID=your-project-id
   GOOGLE_SIGN_IN_CLIENT_ID=your-client-id
   ```

5. **Generate code (if needed)**
   ```bash
   flutter packages pub run build_runner build
   ```

6. **Run the app**
   ```bash
   flutter run
   ```

### Platform-Specific Setup

#### Android
- Minimum SDK: 21 (Android 5.0)
- Target SDK: 34 (Android 14)
- Enable multidex in `android/app/build.gradle`

#### iOS
- Minimum iOS version: 12.0
- Configure signing in Xcode
- Add required permissions in `Info.plist`

## 🧪 Testing

### Running Tests
```bash
# Unit tests
flutter test

# Integration tests
flutter test integration_test/

# Widget tests
flutter test test/widget_test.dart
```

### Test Coverage
```bash
flutter test --coverage
genhtml coverage/lcov.info -o coverage/html
```

## 📱 Key Screens & Features

### Authentication Flow
- **Splash Screen**: App initialization and routing
- **Onboarding**: Feature introduction for new users
- **Login/Register**: Email/password and social authentication
- **Forgot Password**: Password reset functionality

### Main Application
- **Dashboard**: Overview of courses, progress, and activities
- **Course List**: Browse and search available courses
- **Course Details**: Detailed course information and enrollment
- **Video Player**: Enhanced video learning experience
- **Quiz System**: Interactive assessments and quizzes
- **Progress Tracking**: Detailed analytics and insights
- **Discussion Forums**: Social learning and peer interaction
- **Profile Management**: User settings and preferences

### Advanced Features
- **Offline Content**: Download and sync for offline access
- **Gamification**: Points, badges, and achievement system
- **Study Groups**: Collaborative learning features
- **Communication**: In-app messaging and notifications
- **Assignment Submission**: File upload and submission system

## 🎨 Design System

### Color Palette
- **Primary**: Blue (#1976D2)
- **Secondary**: Purple (#7B1FA2)
- **Success**: Green (#388E3C)
- **Warning**: Orange (#F57C00)
- **Error**: Red (#D32F2F)
- **Background**: Light Grey (#FAFAFA)

### Typography
- **Primary Font**: Inter
- **Secondary Font**: Poppins
- **Font Sizes**: 12px - 32px scale

### Components
- **Cards**: Rounded corners (12px), subtle shadows
- **Buttons**: Rounded (12px), consistent padding
- **Input Fields**: Outlined style with focus states
- **Navigation**: Bottom navigation with floating action button

## 🔧 Configuration

### Environment Variables
```dart
// lib/config/environment.dart
class Environment {
  static const String apiBaseUrl = String.fromEnvironment('API_BASE_URL');
  static const String firebaseProjectId = String.fromEnvironment('FIREBASE_PROJECT_ID');
  // Add other environment variables
}
```

### API Configuration
```dart
// lib/services/api_service.dart
class ApiService {
  static const String baseUrl = Environment.apiBaseUrl;
  static const Duration timeout = Duration(seconds: 30);
  // API configuration
}
```

## 📊 Performance Optimization

### Best Practices Implemented
- **Lazy Loading**: Efficient data loading and pagination
- **Image Caching**: Cached network images for better performance
- **State Management**: Optimized state updates and rebuilds
- **Memory Management**: Proper disposal of controllers and streams
- **Bundle Size**: Optimized app size with tree shaking

### Monitoring
- **Firebase Crashlytics**: Crash reporting and analytics
- **Firebase Analytics**: User behavior tracking
- **Performance Monitoring**: App performance insights

## 🌐 Localization

The app supports multiple languages:
- English (default)
- Spanish
- French
- German
- Arabic

### Adding New Languages
1. Add language code to `l10n.yaml`
2. Create ARB file in `lib/l10n/`
3. Run code generation: `flutter gen-l10n`

## 🚀 Deployment

### Android
```bash
# Build APK
flutter build apk --release

# Build App Bundle
flutter build appbundle --release
```

### iOS
```bash
# Build iOS
flutter build ios --release
```

### CI/CD
The project includes GitHub Actions workflows for:
- Automated testing
- Code quality checks
- Build and deployment
- Release management

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Ensure all tests pass
6. Submit a pull request

### Code Style
- Follow Dart/Flutter style guidelines
- Use meaningful variable and function names
- Add documentation for public APIs
- Maintain consistent formatting

### Commit Messages
Use conventional commit format:
```
feat: add new quiz feature
fix: resolve video player issue
docs: update README
test: add unit tests for auth service
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support and questions:
- **Email**: support@coursefunnels.com
- **Documentation**: [docs.coursefunnels.com](https://docs.coursefunnels.com)
- **Issues**: GitHub Issues

## 🔄 Changelog

See [CHANGELOG.md](CHANGELOG.md) for a detailed list of changes and version history.

---

**Built with ❤️ using Flutter**