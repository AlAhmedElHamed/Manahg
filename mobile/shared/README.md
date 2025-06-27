# CourseFunnels Mobile - Shared Components

This directory contains shared components, models, services, and utilities that are used across both the Admin and School mobile applications.

## Directory Structure

```
shared/
├── components/          # Reusable UI widgets
│   ├── buttons/         # Custom button components
│   ├── forms/           # Form-related widgets
│   ├── cards/           # Card components
│   ├── dialogs/         # Dialog and modal components
│   └── navigation/      # Navigation components
├── models/              # Shared data models
│   ├── user/            # User-related models
│   ├── course/          # Course-related models
│   ├── auth/            # Authentication models
│   └── common/          # Common/base models
├── services/            # Common API services
│   ├── api/             # API client and base services
│   ├── auth/            # Authentication services
│   ├── storage/         # Local storage services
│   └── notification/    # Push notification services
├── utils/               # Utility functions
│   ├── validators/      # Form validation utilities
│   ├── formatters/      # Data formatting utilities
│   ├── helpers/         # General helper functions
│   └── extensions/      # Dart extensions
├── constants/           # App-wide constants
│   ├── api_endpoints.dart
│   ├── app_colors.dart
│   ├── app_strings.dart
│   └── app_dimensions.dart
└── themes/              # Shared theme configurations
    ├── light_theme.dart
    ├── dark_theme.dart
    └── theme_extensions.dart
```

## Usage Guidelines

### 1. Component Reusability
- All components should be designed to be reusable across both apps
- Use generic parameters and callbacks for customization
- Follow consistent naming conventions

### 2. Model Consistency
- Shared models should represent common data structures
- Use JSON serialization for API communication
- Implement proper equality and toString methods

### 3. Service Architecture
- Services should be stateless and injectable
- Use dependency injection for service management
- Implement proper error handling and logging

### 4. Theming
- Use Material Design 3 principles
- Support both light and dark themes
- Maintain consistent color schemes and typography

## Integration

To use shared components in your app:

1. Add the shared directory to your pubspec.yaml:
```yaml
dependencies:
  coursefunnels_shared:
    path: ../shared
```

2. Import shared components:
```dart
import 'package:coursefunnels_shared/components/buttons/primary_button.dart';
import 'package:coursefunnels_shared/models/user/user_model.dart';
import 'package:coursefunnels_shared/services/api/api_service.dart';
```

## Development Guidelines

- **Testing**: All shared components must have unit tests
- **Documentation**: Document all public APIs with dartdoc comments
- **Versioning**: Use semantic versioning for shared package updates
- **Breaking Changes**: Coordinate breaking changes across both apps

## Contributing

When adding new shared components:
1. Ensure they are truly reusable across both apps
2. Add comprehensive tests
3. Update this README with new components
4. Follow the established code style and patterns