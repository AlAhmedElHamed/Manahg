# CourseFunnels School App - Project Structure

This document outlines the project structure and architecture for the School mobile application.

## Directory Structure

```
school/
├── android/                 # Android-specific configuration
├── ios/                     # iOS-specific configuration
├── web/                     # Web-specific configuration
├── lib/                     # Main Dart source code
│   ├── config/              # App configuration
│   │   ├── app_config.dart
│   │   ├── environment.dart
│   │   └── constants.dart
│   ├── core/                # Core utilities and services
│   │   ├── di/              # Dependency injection
│   │   │   └── injection_container.dart
│   │   ├── errors/          # Error handling
│   │   │   ├── exceptions.dart
│   │   │   └── failures.dart
│   │   ├── network/         # Network utilities
│   │   │   ├── api_client.dart
│   │   │   └── network_info.dart
│   │   ├── services/        # Core services
│   │   │   ├── firebase_messaging_service.dart
│   │   │   ├── localization_service.dart
│   │   │   └── storage_service.dart
│   │   └── storage/         # Local storage
│   │       ├── hive_storage.dart
│   │       └── secure_storage.dart
│   ├── data/                # Data layer
│   │   ├── models/          # Data models
│   │   │   ├── course/
│   │   │   ├── student/
│   │   │   ├── instructor/
│   │   │   └── common/
│   │   ├── repositories/    # Repository implementations
│   │   │   ├── course_repository_impl.dart
│   │   │   ├── student_repository_impl.dart
│   │   │   └── auth_repository_impl.dart
│   │   └── services/        # Data services
│   │       ├── api_service.dart
│   │       ├── course_service.dart
│   │       └── student_service.dart
│   ├── domain/              # Business logic layer
│   │   ├── entities/        # Business entities
│   │   ├── repositories/    # Repository interfaces
│   │   └── usecases/        # Use cases
│   ├── presentation/        # UI layer
│   │   ├── app/             # App-level widgets
│   │   │   ├── school_app.dart
│   │   │   └── app_router.dart
│   │   ├── pages/           # Main pages
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── courses/
│   │   │   ├── students/
│   │   │   ├── analytics/
│   │   │   └── profile/
│   │   ├── widgets/         # Reusable widgets
│   │   │   ├── common/
│   │   │   ├── forms/
│   │   │   └── cards/
│   │   └── providers/       # State management
│   │       ├── auth_provider.dart
│   │       ├── course_provider.dart
│   │       └── student_provider.dart
│   ├── firebase_options.dart
│   └── main.dart
├── assets/                  # Static assets
│   ├── images/
│   ├── icons/
│   ├── fonts/
│   ├── lang/
│   ├── videos/
│   └── documents/
├── test/                    # Unit and widget tests
├── integration_test/        # Integration tests
├── pubspec.yaml            # Dependencies and configuration
└── README.md               # Project documentation
```

## Architecture Overview

### Clean Architecture Implementation

The app follows Clean Architecture principles with clear separation of concerns:

#### 1. **Presentation Layer** (`lib/presentation/`)
- **Responsibility**: UI components, state management, user interactions
- **Components**: Pages, Widgets, Providers
- **Dependencies**: Domain layer only

#### 2. **Domain Layer** (`lib/domain/`)
- **Responsibility**: Business logic, entities, use cases
- **Components**: Entities, Repository interfaces, Use cases
- **Dependencies**: None (pure Dart)

#### 3. **Data Layer** (`lib/data/`)
- **Responsibility**: Data sources, API calls, local storage
- **Components**: Models, Repository implementations, Services
- **Dependencies**: Domain layer

#### 4. **Core Layer** (`lib/core/`)
- **Responsibility**: Shared utilities, services, configurations
- **Components**: DI, Network, Storage, Services
- **Dependencies**: None or minimal

## State Management Strategy

### Provider + Riverpod Architecture

```dart
// Example Provider Structure
class CourseProvider extends ChangeNotifier {
  final CourseRepository _repository;
  
  List<Course> _courses = [];
  bool _isLoading = false;
  String? _error;
  
  // Getters
  List<Course> get courses => _courses;
  bool get isLoading => _isLoading;
  String? get error => _error;
  
  // Methods
  Future<void> loadCourses() async {
    _setLoading(true);
    try {
      _courses = await _repository.getCourses();
      _error = null;
    } catch (e) {
      _error = e.toString();
    } finally {
      _setLoading(false);
    }
  }
}
```

### Riverpod Providers

```dart
// Global providers
final courseRepositoryProvider = Provider<CourseRepository>(
  (ref) => CourseRepositoryImpl(ref.read(apiServiceProvider)),
);

final courseProvider = ChangeNotifierProvider<CourseProvider>(
  (ref) => CourseProvider(ref.read(courseRepositoryProvider)),
);
```

## Navigation Strategy

### GoRouter Implementation

```dart
final appRouter = GoRouter(
  initialLocation: '/splash',
  routes: [
    GoRoute(
      path: '/splash',
      builder: (context, state) => const SplashPage(),
    ),
    GoRoute(
      path: '/auth',
      builder: (context, state) => const AuthPage(),
      routes: [
        GoRoute(
          path: '/login',
          builder: (context, state) => const LoginPage(),
        ),
        GoRoute(
          path: '/register',
          builder: (context, state) => const RegisterPage(),
        ),
      ],
    ),
    GoRoute(
      path: '/dashboard',
      builder: (context, state) => const DashboardPage(),
      routes: [
        GoRoute(
          path: '/courses',
          builder: (context, state) => const CoursesPage(),
        ),
        GoRoute(
          path: '/students',
          builder: (context, state) => const StudentsPage(),
        ),
      ],
    ),
  ],
);
```

## Feature Implementation Status

### ✅ **Completed Features**
- [x] Project initialization and setup
- [x] Dependency configuration
- [x] Directory structure creation
- [x] Main app entry point
- [x] Firebase integration setup
- [x] State management architecture

### 🚧 **In Progress Features**
- [ ] Authentication system
  - [ ] Login/Register UI
  - [ ] JWT token management
  - [ ] Biometric authentication
- [ ] Course management
  - [ ] Course CRUD operations
  - [ ] Lesson management
  - [ ] Content upload
- [ ] Student management
  - [ ] Student enrollment
  - [ ] Progress tracking
  - [ ] Communication tools

### 📋 **Planned Features**
- [ ] Analytics dashboard
- [ ] Push notifications
- [ ] Offline support
- [ ] Multi-language support
- [ ] Advanced search and filtering
- [ ] Video streaming integration
- [ ] Assessment tools
- [ ] Reporting system

## Development Guidelines

### Code Organization

1. **Feature-based Structure**: Group related files by feature
2. **Barrel Exports**: Use index files for clean imports
3. **Naming Conventions**: Follow Dart naming conventions
4. **Documentation**: Document all public APIs

### State Management Rules

1. **Single Source of Truth**: Each piece of state has one provider
2. **Immutable State**: Use immutable data structures
3. **Error Handling**: Consistent error state management
4. **Loading States**: Always handle loading states

### Testing Strategy

```
test/
├── unit/                   # Unit tests
│   ├── data/
│   ├── domain/
│   └── presentation/
├── widget/                 # Widget tests
│   └── pages/
└── integration/            # Integration tests
    └── flows/
```

### Performance Considerations

1. **Lazy Loading**: Load data on demand
2. **Image Caching**: Use cached_network_image
3. **List Optimization**: Use ListView.builder for large lists
4. **Memory Management**: Dispose controllers and streams

## API Integration

### Service Architecture

```dart
class CourseService {
  final ApiClient _apiClient;
  
  Future<List<Course>> getCourses() async {
    final response = await _apiClient.get('/courses');
    return (response.data as List)
        .map((json) => Course.fromJson(json))
        .toList();
  }
  
  Future<Course> createCourse(CreateCourseRequest request) async {
    final response = await _apiClient.post(
      '/courses',
      data: request.toJson(),
    );
    return Course.fromJson(response.data);
  }
}
```

### Error Handling

```dart
class ApiException implements Exception {
  final String message;
  final int? statusCode;
  
  const ApiException(this.message, [this.statusCode]);
}

class NetworkException implements Exception {
  final String message;
  const NetworkException(this.message);
}
```

## Security Implementation

### Authentication Flow
1. JWT token storage in secure storage
2. Automatic token refresh
3. Biometric authentication option
4. Session timeout handling

### Data Protection
1. API request/response encryption
2. Sensitive data encryption at rest
3. Certificate pinning
4. Input validation and sanitization

## Build and Deployment

### Environment Configuration

```dart
enum Environment {
  development,
  staging,
  production,
}

class AppConfig {
  static Environment get environment {
    const env = String.fromEnvironment('ENV', defaultValue: 'development');
    return Environment.values.firstWhere(
      (e) => e.name == env,
      orElse: () => Environment.development,
    );
  }
}
```

### Build Commands

```bash
# Development build
flutter build apk --debug --dart-define=ENV=development

# Staging build
flutter build apk --release --dart-define=ENV=staging

# Production build
flutter build apk --release --dart-define=ENV=production
```

## Next Steps

### Immediate Tasks (Week 1-2)
1. Implement authentication UI and logic
2. Set up API service layer
3. Create basic course management screens
4. Implement navigation flow

### Short-term Goals (Month 1)
1. Complete core CRUD operations
2. Implement student management
3. Add basic analytics
4. Set up push notifications

### Long-term Objectives (Quarter 1)
1. Advanced features implementation
2. Performance optimization
3. Comprehensive testing
4. App store deployment

---

**Last Updated**: December 2024  
**Version**: 1.0  
**Status**: Architecture Defined - Implementation Started